<script setup lang="ts">
defineProps<{
    title: string;
}>();
</script>

<template>
    <article class="space-y-2 rounded-2xl bg-surface p-4 text-foreground">
        <h3 class="text-xl font-bold">
            {{ title }}
        </h3>
        <slot />
    </article>
</template>
