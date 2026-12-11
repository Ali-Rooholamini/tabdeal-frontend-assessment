import type { LocationQuery } from "vue-router";

export function readCharacterListQuery(query: LocationQuery) {
    const search = typeof query.q === "string" ? query.q.trim() : "";
    const rawPage = query.page;
    const parsedPage = typeof rawPage === "string" && /^\d+$/.test(rawPage) ? Number(rawPage) : 1;
    const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

    return { search, page };
}

export function characterListQuery(search: string, page: number) {
    return {
        q: search || undefined,
        page: page > 1 ? String(page) : undefined,
    };
}
