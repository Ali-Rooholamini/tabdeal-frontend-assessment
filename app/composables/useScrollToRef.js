/**
 * get a list of elements bt ref directive and scroll to it
 *
 * @returns {Function} - return value of this composable is (setRefs) and (scrollToRef)
 */

export function useScrollToRef() {
    const refs = ref(new Map());

    const setRefs = (key, el) => {
        if (el) {
            refs.value.set(key, el);
        }
        else {
            refs.value.delete(key);
        }
    };

    const scrollToRef = (
        key,
        options = { behavior: "smooth", block: "center", inline: "center" },
    ) => {
        const targetElement = refs.value.get(key);

        if (targetElement) {
            targetElement.scrollIntoView(options);
        }
        else {
            console.error(`not Ref found with key: ${key}`);
        }
    };

    return {
        setRefs,
        scrollToRef,
    };
}
