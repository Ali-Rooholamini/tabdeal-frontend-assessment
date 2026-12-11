<script setup lang="ts">
withDefaults(defineProps<{
    as?: "div" | "main" | "section";
    fluid?: boolean;
}>(), {
    as: "div",
});
</script>

<template>
    <component :is="as" class="w-full" :class="{ 'mx-auto max-w-[1728px] px-4 md:px-6': !fluid }">
        <div v-if="$slots['top-left'] || $slots['top-right']" class="flex flex-wrap items-center justify-between gap-4">
            <div><slot name="top-left" /></div>
            <div><slot name="top-right" /></div>
        </div>
        <slot name="before-content" />
        <slot />
        <slot name="after-content" />
    </component>
</template>
