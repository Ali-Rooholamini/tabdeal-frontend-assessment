const caches = new WeakMap();

export function useCache() {
    const app = useNuxtApp();
    if (!caches.has(app)) {
        caches.set(app, new Map());
    }

    const cache = caches.get(app);
    return {
        setItem(key, { value, ttl = 5 * 60 * 1000 }) {
            cache.set(key, { value, expiresAt: Date.now() + ttl });
        },
        getItem(key) {
            const item = cache.get(key);
            if (item && Date.now() < item.expiresAt) {
                return item.value;
            }
            cache.delete(key);
        },
        removeItem: key => cache.delete(key),
    };
}
