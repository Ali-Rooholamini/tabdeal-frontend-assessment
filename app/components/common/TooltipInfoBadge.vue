<script setup>
defineProps({
    tip: { type: String, required: true },
    disabled: { type: Boolean, default: false },
    actionClass: { type: String, default: "" },
});
</script>

<template>
    <span :class="{ 'tooltip tooltip-right': !disabled }" :data-tip="tip">
        <button
            type="button"
            class="inline-flex size-5 cursor-help items-center justify-center rounded-full bg-primary/5 text-xs text-primary disabled:opacity-50"
            :class="actionClass"
            :disabled="disabled"
            :aria-label="tip"
        >
            <span aria-hidden="true">؟</span>
        </button>
    </span>
</template>
