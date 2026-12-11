import { defineStore } from "pinia";
import { AUTH_COOKIE_NAME, useSecureCookie } from "~/composables/useSecureCookie.js";

export const useAuthStore = defineStore("auth", () => {
    const token = useSecureCookie(AUTH_COOKIE_NAME).get();

    function clearSession() {
        token.value = null;
    }

    return { getToken: () => token.value, clearSession };
});
