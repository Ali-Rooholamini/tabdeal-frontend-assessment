export const AUTH_COOKIE_NAME = "auth_token";

export function useSecureCookie(name) {
    return {
        get: () => useCookie(name, {
            path: "/",
            sameSite: "lax",
            secure: import.meta.prod,
        }),
    };
}
