<script setup lang="ts">
import CharacterGrid from "~/components/pages/CharacterList/CharacterGrid/CharacterGrid.vue";
import CharacterPagination from "~/components/pages/CharacterList/CharacterPagination/CharacterPagination.vue";
import CharacterSearch from "~/components/pages/CharacterList/CharacterSearch/CharacterSearch.vue";
import { listCharacters } from "~/services/rick-and-morty";
import { characterListQuery, readCharacterListQuery } from "~/utils/character-list-query";

useHead({ title: "Rick and Morty Characters" });

const route = useRoute();
const list = computed(() => readCharacterListQuery(route.query));
const draft = ref(list.value.search);

watch(() => route.fullPath, () => {
    draft.value = list.value.search;
});

const listQuery = computed(() => characterListQuery(list.value.search, list.value.page));
const key = computed(() => `characters:${list.value.page}:${list.value.search}`);

const { data, status, refresh } = await useAsyncData(key, (_, { signal }) => {
    const { search, page } = list.value;

    return listCharacters({ search: search || undefined, page, signal })
        .then(response => ({ kind: "results" as const, response }))
        .catch((error: unknown) => {
            if (typeof error === "object" && error !== null && "statusCode" in error && error.statusCode === 404)
                return { kind: page === 1 ? "empty" as const : "out-of-range" as const };
            throw error;
        });
}, { lazy: true });

const results = computed(() => data.value?.kind === "results" ? data.value.response : undefined);
const loading = computed(() => status.value === "idle" || status.value === "pending");
const announcement = computed(() => {
    if (loading.value)
        return "Loading characters.";
    if (status.value === "error")
        return "Could not load characters.";
    if (data.value?.kind === "out-of-range")
        return "That page is unavailable.";
    if (!results.value?.results.length)
        return "No characters found.";
    return `${results.value.info.count} characters found. Page ${list.value.page} of ${results.value.info.pages}.`;
});

function pageLink(page: number) {
    return { path: "/", query: characterListQuery(list.value.search, page) };
}

function submitSearch(search: string) {
    const normalized = search.trim();
    draft.value = normalized;
    return navigateTo({ path: "/", query: characterListQuery(normalized, 1) });
}
</script>

<template>
    <PageContainer as="main" fluid>
        <header class="list-header relative isolate overflow-hidden">
            <div class="list-content relative pb-6">
                <h1 class="pb-6 pt-3 md:pb-10">
                    <img src="/logo.webp" alt="Rick and Morty" width="116" height="36" class="h-9 w-[116px] object-contain">
                    <span class="sr-only"> Characters</span>
                </h1>
                <CharacterSearch v-model="draft" @submit="submitSearch" />
            </div>
        </header>
        <p role="status" class="sr-only">
            {{ announcement }}
        </p>
        <div class="list-content space-y-6 py-8 md:py-16">
            <div v-if="loading" class="py-16 text-center text-muted" aria-hidden="true">
                Loading characters…
            </div>
            <NotFound v-else-if="status === 'error'" title="Could not load characters" caption="Please try again.">
                <BaseButton @click="refresh()">
                    Try again
                </BaseButton>
            </NotFound>
            <NotFound v-else-if="data?.kind === 'out-of-range'" title="That page is unavailable">
                <NuxtLink :to="pageLink(1)" class="inline-block rounded text-accent underline">
                    Go to page 1
                </NuxtLink>
            </NotFound>
            <template v-else-if="results?.results.length">
                <CharacterGrid :characters="results.results" :list-query="listQuery" />
                <CharacterPagination :page="list.page" :total-pages="results.info.pages" :page-link="pageLink" />
            </template>
            <NotFound v-else title="No characters found" caption="Try a different name." />
        </div>
    </PageContainer>
</template>

<style scoped>
.list-content {
    width: min(100% - 32px, 1608px);
    margin-inline: auto;
}

.list-header {
    background: linear-gradient(105deg, rgb(var(--color-canvas)), rgb(var(--color-hero)) 65%);
}

@screen md {
    .list-header::before {
        position: absolute;
        inset-block-start: 56px;
        inset-inline-start: calc(max(16px, 50% - 804px) + 144px);
        width: 200px;
        height: 152px;
        border-radius: 50%;
        background: rgb(var(--color-accent));
        filter: blur(80px);
        content: "";
    }
}
</style>
