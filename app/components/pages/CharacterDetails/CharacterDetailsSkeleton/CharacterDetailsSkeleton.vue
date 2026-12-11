<script setup lang="ts">
defineProps<{ cardCount: number }>();
</script>

<template>
    <div aria-hidden="true">
        <div
            v-for="card in cardCount"
            :key="card"
            class="flex min-h-[124px] flex-col justify-center gap-3 rounded-2xl bg-surface p-4 motion-safe:animate-pulse md:min-h-[126px]"
        >
            <div class="h-5 w-3/5 rounded bg-media" />
            <div class="h-4 w-1/4 rounded bg-media" />
            <div class="h-4 w-2/5 rounded bg-media" />
        </div>
    </div>
</template>
