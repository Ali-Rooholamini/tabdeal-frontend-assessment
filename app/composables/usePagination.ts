import type { MaybeRefOrGetter } from "vue";

export function usePagination(page: MaybeRefOrGetter<number>, totalPages: MaybeRefOrGetter<number>) {
    const previous = computed(() => toValue(page) > 1 ? toValue(page) - 1 : null);
    const next = computed(() => toValue(page) < toValue(totalPages) ? toValue(page) + 1 : null);
    const entries = computed(() => {
        const total = toValue(totalPages);
        const count = Math.min(5, total);
        const start = Math.max(1, Math.min(toValue(page) - 2, total - count + 1));
        const pages = Array.from({ length: count }, (_, index) => start + index);

        if (start + count - 1 < total)
            return [...pages, "after" as const];
        if (start > 1)
            return ["before" as const, ...pages];
        return pages;
    });

    return { entries, previous, next };
}
