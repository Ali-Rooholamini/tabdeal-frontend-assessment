<script setup>
defineProps({
    isLoading: {
        type: Boolean,
        required: false,
        default: false,
    },
    hasRippleEffect: {
        type: Boolean,
        required: false,
        default: true,
    },
});
</script>

<template>
    <button :class="{ 'base-button-ripple': hasRippleEffect }" class="btn !rounded-2xl gap-x-2">
        <slot v-if="isLoading" name="loading">
            <span class="loading loading-spinner loading-md" />
        </slot>
        <slot v-else />
    </button>
</template>
