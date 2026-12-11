<script setup lang="ts">
import type { LocationQueryRaw } from "vue-router";
import type { Character } from "~/types/api/character";
import CharacterCard from "../CharacterCard/CharacterCard.vue";

defineProps<{
    characters: Character[];
    listQuery: LocationQueryRaw;
}>();
</script>

<template>
    <ul class="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
        <li v-for="(character, index) in characters" :key="character.id">
            <CharacterCard
                :character="character"
                :to="{ path: `/characters/${character.id}`, query: listQuery }"
                :priority="index === 0"
            />
        </li>
    </ul>
</template>
