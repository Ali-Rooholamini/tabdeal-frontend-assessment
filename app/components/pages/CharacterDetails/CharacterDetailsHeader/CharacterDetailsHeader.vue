<script setup lang="ts">
import type { Character } from "~/types/api/character";
import type { RouteLocationRaw } from "vue-router";

const props = defineProps<{
    character: Pick<Character, "name" | "image" | "status" | "species" | "gender" | "type"> | undefined;
    backTo: RouteLocationRaw;
    isLoading?: boolean;
}>();

const additionalCharacterDetails = computed(() => [
    props.character?.gender === "unknown" ? "" : props.character?.gender,
    props.character?.type,
].filter(Boolean).join(" · "));
const portraitStatus = ref<"pending" | "loaded" | "error">("pending");
</script>

<template>
    <header class="details-header relative isolate overflow-hidden">
        <div class="details-width relative">
            <div class="flex min-h-[60px] items-center justify-between gap-3 py-1.5">
                <NuxtLink to="/" class="shrink-0 rounded" aria-label="Rick and Morty characters, page 1">
                    <img src="/logo.webp" alt="Rick and Morty" width="116" height="36" class="h-9 w-[116px] object-contain">
                </NuxtLink>
                <PageBackButton :to="backTo" class="text-sm sm:text-base" />
            </div>
            <div v-if="character" class="portrait-layout">
                <div class="relative size-[180px] shrink-0 overflow-hidden rounded-lg bg-info/30 md:size-60">
                    <div v-if="portraitStatus === 'pending'" class="absolute inset-0 bg-info/20 motion-safe:animate-pulse" aria-hidden="true" />
                    <NuxtImg
                        v-if="portraitStatus !== 'error'"
                        :src="character.image"
                        alt=""
                        format="webp"
                        width="240"
                        height="240"
                        loading="eager"
                        fetchpriority="high"
                        class="relative size-full object-cover"
                        @load="portraitStatus = 'loaded'"
                        @error="portraitStatus = 'error'"
                    />
                </div>
                <div class="min-w-0">
                    <h1 class="break-words text-2xl font-medium leading-7 md:text-[32px] md:leading-[38px]">
                        {{ character.name }}
                    </h1>
                    <p class="mt-4 flex items-start gap-2 leading-[19px]">
                        <span
                            aria-hidden="true"
                            class="mt-1 size-3 shrink-0 rounded-full"
                            :class="{ 'bg-positive': character.status === 'Alive', 'bg-negative': character.status === 'Dead', 'bg-muted': character.status === 'unknown' }"
                        />
                        <span>
                            {{ character.status === 'unknown' ? 'Unknown' : character.status }}-{{ character.species }}
                            <span v-if="additionalCharacterDetails" class="text-sm leading-none text-muted"> · {{ additionalCharacterDetails }}</span>
                        </span>
                    </p>
                </div>
            </div>
            <div v-else-if="isLoading" class="portrait-layout" aria-busy="true">
                <h1 class="sr-only">
                    Character details
                </h1>
                <div class="size-[180px] shrink-0 rounded-lg bg-media motion-safe:animate-pulse md:size-60" aria-hidden="true" />
                <div class="space-y-4 motion-safe:animate-pulse" aria-hidden="true">
                    <div class="h-7 w-44 rounded bg-media md:h-[38px] md:w-60" />
                    <div class="h-[19px] w-32 rounded bg-media" />
                </div>
            </div>
            <h1 v-else class="sr-only">
                Character details
            </h1>
        </div>
    </header>
</template>

<style scoped>
.details-width {
    width: min(100% - 32px, 1608px);
    margin-inline: auto;
}

.portrait-layout {
    @apply flex flex-col gap-4 pb-8 pt-9 md:flex-row md:items-center md:gap-12 md:pb-16 md:pt-[68px];
}

.details-header {
    background: linear-gradient(105deg, rgb(var(--color-canvas)), rgb(var(--color-hero)) 65%);
}

.details-header::before {
    position: absolute;
    inset-block-start: 156px;
    inset-inline-start: calc(max(16px, 50% - 804px) - 28px);
    width: 200px;
    height: 152px;
    border-radius: 50%;
    background: rgb(var(--color-accent));
    filter: blur(80px);
    content: "";
}

@screen md {
    .details-header::before {
        inset-block-start: 102px;
        inset-inline-start: calc(max(16px, 50% - 804px) + 144px);
    }
}
</style>
