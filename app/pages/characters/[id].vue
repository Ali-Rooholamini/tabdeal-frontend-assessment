<script setup lang="ts">
import type { Location } from "~/types/api/location";
import CharacterDetailsHeader from "~/components/pages/CharacterDetails/CharacterDetailsHeader/CharacterDetailsHeader.vue";
import CharacterDetailsSection from "~/components/pages/CharacterDetails/CharacterDetailsSection/CharacterDetailsSection.vue";
import CharacterDetailsSkeleton from "~/components/pages/CharacterDetails/CharacterDetailsSkeleton/CharacterDetailsSkeleton.vue";
import { getCharacter, getEpisodes, getLocation } from "~/services/rick-and-morty";
import { characterListQuery, readCharacterListQuery } from "~/utils/character-list-query";

definePageMeta({
    key: route => route.path,
    validate: (route) => {
        const id = route.params.id;
        return typeof id === "string" && /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id));
    },
});

const route = useRoute();
const characterId = Number(route.params.id);
const backToList = computed(() => {
    const { search, page } = readCharacterListQuery(route.query);
    return { path: "/", query: characterListQuery(search, page) };
});

function readRelatedResourceId(reference: string, resource: "episode" | "location"): number | null {
    const resourcePrefix = `https://rickandmortyapi.com/api/${resource}/`;
    if (!reference.startsWith(resourcePrefix))
        return null;

    const rawId = reference.slice(resourcePrefix.length);
    if (!/^\d+$/.test(rawId))
        return null;

    const resourceId = Number(rawId);
    return Number.isSafeInteger(resourceId) && resourceId > 0 ? resourceId : null;
}

const { data: character, error: characterRequestError, status: characterRequestStatus, refresh: retryCharacter } = await useLazyAsyncData(
    `character-header:${characterId}`,
    (_, { signal }) => getCharacter(characterId, signal)
        .then(({ name, image, status, species, gender, type, episode, location }) => ({
            name, image, status, species, gender, type,
            episodeReferences: episode,
            locationName: location.name,
            locationReference: location.url,
        })),
);

const { data: characterEpisodes, status: episodeRequestStatus, execute: loadCharacterEpisodes } = useAsyncData(
    `character-episodes:${characterId}`,
    (_, { signal }) => {
        const episodeIds = (character.value?.episodeReferences ?? []).map(reference => readRelatedResourceId(reference, "episode"));
        if (!episodeIds.every(id => id !== null))
            return Promise.reject(new Error("Invalid episode reference"));

        return getEpisodes(episodeIds, signal)
            .then(episodes => episodes.map(({ id, name, episode, air_date: airDate }) => ({ id, name, episode, airDate })));
    },
    { server: false, immediate: false },
);

const { data: characterLocation, status: locationRequestStatus, execute: loadCharacterLocation } = useAsyncData<{
    location: Pick<Location, "name" | "type" | "dimension"> | null;
}>(
    `character-location:${characterId}`,
    (_, { signal }) => {
        const locationReference = character.value?.locationReference;
        if (!locationReference)
            return Promise.resolve({ location: null });

        const locationId = readRelatedResourceId(locationReference, "location");
        if (locationId === null)
            return Promise.reject(new Error("Invalid location reference"));

        return getLocation(locationId, signal)
            .then(({ name, type, dimension }) => ({ location: { name, type, dimension } }));
    },
    { server: false, immediate: false },
);

const characterNotFound = () => createError({ statusCode: 404, statusMessage: "Character not found", fatal: true });

if (import.meta.server && characterRequestError.value?.statusCode === 404)
    throw characterNotFound();

onMounted(() => {
    watch(characterRequestError, (requestError) => {
        if (requestError?.statusCode === 404)
            showError(characterNotFound());
    }, { immediate: true });

    watch(character, (loadedCharacter) => {
        if (!loadedCharacter)
            return;

        if (episodeRequestStatus.value === "idle")
            void loadCharacterEpisodes();
        if (loadedCharacter.locationReference && locationRequestStatus.value === "idle")
            void loadCharacterLocation();
    }, { immediate: true });
});

const isCharacterLoading = computed(() => characterRequestStatus.value === "pending" || characterRequestStatus.value === "idle");
const areEpisodesLoading = computed(() => episodeRequestStatus.value === "pending" || episodeRequestStatus.value === "idle");
const isLocationLoading = computed(() => isCharacterLoading.value || (Boolean(character.value?.locationReference)
    && (locationRequestStatus.value === "pending" || locationRequestStatus.value === "idle")));
const locationTitle = computed(() => {
    const name = character.value?.locationName.trim() || characterLocation.value?.location?.name;
    return name === "unknown" ? "Unknown" : name || (character.value?.locationReference ? "Current location" : "");
});

useHead({ title: () => character.value ? `${character.value.name} | Rick and Morty` : "Character | Rick and Morty" });
</script>

<template>
    <PageContainer as="main" fluid>
        <CharacterDetailsHeader :character="character" :back-to="backToList" :is-loading="isCharacterLoading" />
        <template v-if="characterRequestStatus !== 'error'">
            <div class="details-width space-y-8 py-8 md:space-y-16 md:py-16">
                <CharacterDetailsSection title="Episodes" icon="episode" :aria-busy="areEpisodesLoading">
                    <CharacterDetailsSkeleton v-if="areEpisodesLoading" :card-count="4" class="detail-grid" />
                    <div v-else-if="episodeRequestStatus === 'error'" class="space-y-3">
                        <p class="text-muted">
                            Could not load episodes.
                        </p>
                        <BaseButton @click="loadCharacterEpisodes()">
                            Try again
                        </BaseButton>
                    </div>
                    <ul v-else-if="characterEpisodes?.length" class="detail-grid">
                        <li v-for="episode in characterEpisodes" :key="episode.id">
                            <BoxContent :title="episode.name" class="h-full min-h-[124px] md:min-h-[126px]">
                                <p class="mt-2 font-medium text-info">
                                    {{ episode.episode }}
                                </p>
                                <p class="text-muted">
                                    {{ episode.airDate }}
                                </p>
                            </BoxContent>
                        </li>
                    </ul>
                    <p v-else class="text-muted">
                        No episodes found.
                    </p>
                </CharacterDetailsSection>

                <CharacterDetailsSection title="Locations" icon="location-pin" :aria-busy="isLocationLoading">
                    <CharacterDetailsSkeleton v-if="!locationTitle && isLocationLoading" :card-count="1" class="detail-grid" />
                    <div v-else-if="locationTitle" class="detail-grid">
                        <BoxContent :title="locationTitle" class="min-h-[124px] md:min-h-[126px]">
                            <div v-if="isLocationLoading" class="space-y-2 motion-safe:animate-pulse" aria-hidden="true">
                                <div class="flex h-6 items-center">
                                    <div class="h-4 w-1/3 rounded bg-media" />
                                </div>
                                <div class="flex h-6 items-center">
                                    <div class="h-4 w-2/5 rounded bg-media" />
                                </div>
                            </div>
                            <div v-else-if="locationRequestStatus === 'error'" class="space-y-3">
                                <p class="text-muted">
                                    Could not load additional location details.
                                </p>
                                <BaseButton @click="loadCharacterLocation()">
                                    Try again
                                </BaseButton>
                            </div>
                            <template v-else-if="characterLocation?.location">
                                <p class="font-medium text-info">
                                    {{ characterLocation.location.type }}
                                </p>
                                <p class="text-muted">
                                    {{ characterLocation.location.dimension }}
                                </p>
                            </template>
                            <p v-else class="text-muted">
                                Location details unavailable.
                            </p>
                        </BoxContent>
                    </div>
                    <p v-else class="text-muted">
                        Current location unknown.
                    </p>
                </CharacterDetailsSection>
            </div>
        </template>
        <div v-else class="details-width py-8">
            <NotFound title="Could not load this character" caption="Please try again.">
                <BaseButton @click="retryCharacter()">
                    Try again
                </BaseButton>
            </NotFound>
        </div>
    </PageContainer>
</template>

<style scoped>
.details-width {
    width: min(100% - 32px, 1608px);
    margin-inline: auto;
}

.detail-grid {
    @apply grid gap-4 sm:grid-cols-2 md:grid-cols-3 md:gap-6 xl:grid-cols-4;
}
</style>
