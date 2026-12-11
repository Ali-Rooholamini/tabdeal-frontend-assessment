import type { Character, CharacterListQuery } from "~/types/api/character";
import type { Episode } from "~/types/api/episode";
import type { Location } from "~/types/api/location";
import type { PaginatedResponse } from "~/types/api/pagination";

const baseURL = "https://rickandmortyapi.com/api";

interface CharacterListOptions extends CharacterListQuery {
    signal?: AbortSignal;
}

export function listCharacters(
    { search, page = 1, signal }: CharacterListOptions = {},
): Promise<PaginatedResponse<Character>> {
    return $fetch<PaginatedResponse<Character>>("/character", {
        baseURL,
        query: { name: search, page },
        signal,
    });
}

export function getCharacter(id: number, signal?: AbortSignal): Promise<Character> {
    return $fetch<Character>(`/character/${id}`, { baseURL, signal });
}

export function getEpisodes(ids: readonly number[], signal?: AbortSignal): Promise<Episode[]> {
    if (ids.length === 0)
        return Promise.resolve([]);

    return $fetch<Episode | Episode[]>(`/episode/${ids.join(",")}`, { baseURL, signal })
        .then(episodes => Array.isArray(episodes) ? episodes : [episodes]);
}

export function getLocation(id: number, signal?: AbortSignal): Promise<Location> {
    return $fetch<Location>(`/location/${id}`, { baseURL, signal });
}
