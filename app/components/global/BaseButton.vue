<script setup lang="ts">
withDefaults(defineProps<{
    type?: "button" | "submit" | "reset";
    disabled?: boolean;
    isLoading?: boolean;
}>(), {
    type: "button",
});
</script>

<template>
    <button
        :type="type"
        :disabled="disabled || isLoading"
        :aria-busy="isLoading || undefined"
        class="inline-flex min-h-12 items-center justify-center gap-2 rounded px-4 py-3 font-medium bg-accent text-on-accent hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-60"
    >
        <slot />
    </button>
</template>
