<script setup lang="ts">
import type { RouteLocationRaw } from "vue-router";

withDefaults(defineProps<{
    to: RouteLocationRaw;
    label?: string;
}>(), {
    label: "Back to characters",
});
</script>

<template>
    <NuxtLink
        :to="to"
        class="inline-flex min-h-12 items-center gap-2 rounded text-foreground hover:text-accent"
    >
        <SvgIcon name="arrow-right" class="size-5 rotate-180" aria-hidden="true" />
        {{ label }}
    </NuxtLink>
</template>
