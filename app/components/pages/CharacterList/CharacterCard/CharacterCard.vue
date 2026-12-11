<script setup lang="ts">
import type { RouteLocationRaw } from "vue-router";
import type { Character } from "~/types/api/character";

defineProps<{
    character: Character;
    to: RouteLocationRaw;
    priority?: boolean;
}>();
</script>

<template>
    <NuxtLink :to="to" class="flex h-full flex-col gap-4 rounded-2xl p-4 ring-inset ring-media hover:ring-1 focus-visible:ring-1">
        <NuxtImg
            :src="character.image"
            alt=""
            format="webp"
            width="300"
            height="300"
            sizes="100vw sm:50vw md:33vw xl:25vw"
            :loading="priority ? 'eager' : 'lazy'"
            :fetchpriority="priority ? 'high' : undefined"
            class="aspect-square w-full rounded-lg bg-media object-cover"
        />
        <div class="space-y-3">
            <h2 class="text-xl font-bold leading-6">
                {{ character.name }}
            </h2>
            <p class="flex items-center gap-2 text-base leading-[19px] md:leading-[23px]">
                <span
                    aria-hidden="true"
                    class="size-3 shrink-0 rounded-full"
                    :class="{ 'bg-positive': character.status === 'Alive', 'bg-negative': character.status === 'Dead', 'bg-muted': character.status === 'unknown' }"
                />
                <span>{{ character.status === 'unknown' ? 'Unknown' : character.status }}-{{ character.species }}</span>
            </p>
        </div>
    </NuxtLink>
</template>
