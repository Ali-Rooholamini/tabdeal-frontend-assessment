const controllers = new WeakMap();

export function useController() {
    const app = useNuxtApp();
    if (!controllers.has(app)) {
        controllers.set(app, ref(new Map()));
    }

    const requestController = controllers.get(app);
    const controller = new AbortController();
    const signal = controller.signal;

    const setController = (key) => {
        requestController.value.set(key, controller);
    };

    const removeController = (key) => {
        requestController.value.delete(key);
    };

    const getRequest = (key) => {
        return requestController.value.get(key);
    };

    const hasRequest = (key) => {
        return !!requestController.value.get(key);
    };

    const clearRequests = () => {
        requestController.value.clear();
    };

    return {
        signal,
        controller,
        requestController,
        setController,
        removeController,
        getRequest,
        hasRequest,
        clearRequests,
    };
}
