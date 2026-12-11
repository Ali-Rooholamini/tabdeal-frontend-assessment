<script setup lang="ts">
defineProps<{
    title: string;
    caption?: string;
}>();
</script>

<template>
    <div class="space-y-2 py-16 text-center">
        <h2 class="text-xl font-medium text-foreground">
            {{ title }}
        </h2>
        <p v-if="caption" class="text-muted">
            {{ caption }}
        </p>
        <slot />
    </div>
</template>
