export default defineNuxtRouteMiddleware(() => {
    const { removeItem: removeCacheItem, getItem: getCacheItem } = useCache();
    const { requestController, clearRequests } = useController();

    if (requestController.value.size) {
        requestController.value.forEach((item, key) => {
            if (key === "user/current_{}")
                return;
            item.abort();
            getCacheItem(key)?.catch(() => {
                removeCacheItem(key);
            });
        });
        clearRequests();
    }
});
