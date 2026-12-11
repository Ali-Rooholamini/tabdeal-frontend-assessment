export default defineNuxtRouteMiddleware((to) => {
    if (to.path.includes("_")) {
        const normalizedPath = to.path.replace(/_/g, "-");
        return navigateTo(normalizedPath);
    }
});
