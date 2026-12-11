export function usePagination(initialPage = 1, initialPerPage = 15) {
    const page = ref(initialPage);
    const perPage = ref(initialPerPage);
    const totalPages = ref(0);
    const totalItems = ref(0);

    const resetPage = () => {
        page.value = initialPage;
        perPage.value = initialPerPage;
    };

    const setPaginationOnResponse = (response) => {
        totalPages.value = response.last_page;
        totalItems.value = response.total;
    };

    const isLastPage = computed(() => page.value === totalPages.value);
    const isFirstPage = computed(() => page.value === 1);

    return {
        page,
        perPage,
        resetPage,
        totalPages,
        setPaginationOnResponse,
        totalItems,
        isLastPage,
        isFirstPage,

    };
}
