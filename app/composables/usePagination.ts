import type { MaybeRefOrGetter } from "vue";

export function usePagination(currentPage: MaybeRefOrGetter<number>, totalPages: MaybeRefOrGetter<number>) {
    const previousPage = computed(() => toValue(currentPage) > 1 ? toValue(currentPage) - 1 : null);
    const nextPage = computed(() => toValue(currentPage) < toValue(totalPages) ? toValue(currentPage) + 1 : null);
    const pageEntries = computed(() => {
        const totalPageCount = toValue(totalPages);
        const visiblePageCount = Math.min(5, totalPageCount);
        const firstVisiblePage = Math.max(1, Math.min(toValue(currentPage) - 2, totalPageCount - visiblePageCount + 1));
        const visiblePages = Array.from({ length: visiblePageCount }, (_, index) => firstVisiblePage + index);

        if (firstVisiblePage + visiblePageCount - 1 < totalPageCount)
            return [...visiblePages, "after" as const];
        if (firstVisiblePage > 1)
            return ["before" as const, ...visiblePages];
        return visiblePages;
    });

    return { pageEntries, previousPage, nextPage };
}
