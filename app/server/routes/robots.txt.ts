export default defineEventHandler((event) => {
    const { environment } = useRuntimeConfig().public;

    setHeader(event, "Content-Type", "text/plain");

    return environment === "production"
        ? "User-Agent: *\nAllow: /login\nDisallow: /\n"
        : "User-Agent: *\nDisallow: /\n";
});
