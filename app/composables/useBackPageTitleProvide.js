import { createInjectionState } from "@vueuse/core";

const [useBackPageTitleProvide, backPageTitleInject] = createInjectionState(() => {
    const title = ref("");
    const setTitle = newTitle => title.value = newTitle;
    return {
        title,
        setTitle,
    };
}, {
    injectionKey: "backPageTitle",
});

function useBackPageTitleInject() {
    const backPageTitleInjection = backPageTitleInject();

    if (!backPageTitleInjection)
        throw new Error("Please call `useBackPageTitleProvide` on the appropriate parent component");

    onBeforeRouteLeave(() => {
        backPageTitleInjection.setTitle("");
    });
    return backPageTitleInjection;
}

export {
    useBackPageTitleInject,
    useBackPageTitleProvide,
};
