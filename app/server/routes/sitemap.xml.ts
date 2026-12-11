export default defineEventHandler((event) => {
    const { environment, siteUrl } = useRuntimeConfig().public;

    setHeader(event, "Content-Type", "application/xml");

    if (environment !== "production" || !siteUrl) {
        return "<?xml version=\"1.0\" encoding=\"UTF-8\"?><urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\"></urlset>";
    }

    const loginUrl = `${siteUrl.replace(/\/$/, "")}/login`;

    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    <url><loc>${loginUrl}</loc></url>
</urlset>`;
});
