import { useAuthStore } from "~/stores/auth.js";

export default defineNuxtPlugin(() => {
    const { shopBasePath } = useRuntimeConfig().public;
    const auth = useAuthStore();

    const shopApi = $fetch.create({
        baseURL: shopBasePath,
        headers: { Accept: "application/json" },
        onRequest({ request, options }) {
            const token = auth.getToken();
            const usesShopBase = shopBasePath && options.baseURL === shopBasePath;
            const isRelative = typeof request === "string" && !/^(?:[\w+.-]+:|[/\\]{2})/.test(request.trim());
            if (usesShopBase && isRelative && token) {
                options.headers.set("Authorization", `Bearer ${token}`);
            }
        },
        onResponseError({ options, response }) {
            const token = auth.getToken();
            if (response.status === 401 && token && options.headers.get("Authorization") === `Bearer ${token}`) {
                auth.clearSession();
            }
        },
    });

    return { provide: { shopApi } };
});
