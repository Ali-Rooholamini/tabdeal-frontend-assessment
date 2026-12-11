<script setup lang="ts">
import CharacterGrid from "~/components/pages/CharacterList/CharacterGrid/CharacterGrid.vue";
import CharacterPagination from "~/components/pages/CharacterList/CharacterPagination/CharacterPagination.vue";
import CharacterSearch from "~/components/pages/CharacterList/CharacterSearch/CharacterSearch.vue";
import { listCharacters } from "~/services/rick-and-morty";
import { characterListQuery, readCharacterListQuery } from "~/utils/character-list-query";

useHead({ title: "Rick and Morty Characters" });

const route = useRoute();
const submittedListQuery = computed(() => readCharacterListQuery(route.query));
const searchInput = ref(submittedListQuery.value.search);

watch(() => route.fullPath, () => {
    searchInput.value = submittedListQuery.value.search;
});

if (import.meta.client) {
    watch(() => submittedListQuery.value.page, () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

const listLinkQuery = computed(() => characterListQuery(submittedListQuery.value.search, submittedListQuery.value.page));
const characterListRequestKey = computed(() => `characters:${submittedListQuery.value.page}:${submittedListQuery.value.search}`);

const { data: characterListResult, status: characterListStatus, refresh: retryCharacterList } = await useAsyncData(characterListRequestKey, (_, { signal }) => {
    const { search, page } = submittedListQuery.value;

    return listCharacters({ search: search || undefined, page, signal })
        .then(characterPage => ({ kind: "results" as const, characterPage }))
        .catch((error: unknown) => {
            if (typeof error === "object" && error !== null && "statusCode" in error && error.statusCode === 404)
                return { kind: page === 1 ? "empty" as const : "out-of-range" as const };
            throw error;
        });
}, { lazy: true });

const characterPage = computed(() => characterListResult.value?.kind === "results" ? characterListResult.value.characterPage : undefined);
const isCharacterListLoading = computed(() => characterListStatus.value === "idle" || characterListStatus.value === "pending");
const resultsAnnouncement = computed(() => {
    if (isCharacterListLoading.value)
        return "Loading characters.";
    if (characterListStatus.value === "error")
        return "Could not load characters.";
    if (characterListResult.value?.kind === "out-of-range")
        return "That page is unavailable.";
    if (!characterPage.value?.results.length)
        return "No characters found.";
    return `${characterPage.value.info.count} characters found. Page ${submittedListQuery.value.page} of ${characterPage.value.info.pages}.`;
});

function buildCharacterPageLink(page: number) {
    return { path: "/", query: characterListQuery(submittedListQuery.value.search, page) };
}

function submitSearch(search: string) {
    const submittedSearch = search.trim();
    searchInput.value = submittedSearch;
    return navigateTo({ path: "/", query: characterListQuery(submittedSearch, 1) });
}
</script>

<template>
    <PageContainer as="main" fluid>
        <header class="list-header relative isolate overflow-hidden">
            <div class="list-content relative pb-6">
                <h1 class="pb-6 pt-3 md:pb-10">
                    <NuxtLink to="/" class="inline-block rounded" aria-label="Rick and Morty characters, page 1">
                        <img src="/logo.webp" alt="Rick and Morty" width="116" height="36" class="h-9 w-[116px] object-contain">
                    </NuxtLink>
                    <span class="sr-only"> Characters</span>
                </h1>
                <CharacterSearch v-model="searchInput" @submit="submitSearch" />
            </div>
        </header>
        <div class="list-content space-y-6 py-8 md:py-16">
            <p role="status" class="sr-only">
                {{ resultsAnnouncement }}
            </p>
            <div v-if="isCharacterListLoading" class="py-16 text-center text-muted" aria-hidden="true">
                Loading characters…
            </div>
            <NotFound v-else-if="characterListStatus === 'error'" title="Could not load characters" caption="Please try again.">
                <BaseButton @click="retryCharacterList()">
                    Try again
                </BaseButton>
            </NotFound>
            <NotFound v-else-if="characterListResult?.kind === 'out-of-range'" title="That page is unavailable">
                <NuxtLink :to="buildCharacterPageLink(1)" class="inline-block rounded text-accent underline">
                    Go to page 1
                </NuxtLink>
            </NotFound>
            <template v-else-if="characterPage?.results.length">
                <CharacterGrid :characters="characterPage.results" :list-query="listLinkQuery" />
                <CharacterPagination :page="submittedListQuery.page" :total-pages="characterPage.info.pages" :page-link="buildCharacterPageLink" />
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
