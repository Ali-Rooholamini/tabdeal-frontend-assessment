export function useCurrentDevice() {
    const isDesktop = useMediaQuery("(min-width: 1024px)");
    const isMobile = computed(() => !isDesktop.value);

    return { isMobile };
}
