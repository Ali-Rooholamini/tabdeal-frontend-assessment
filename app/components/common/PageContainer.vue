<script setup>
import { hasInObject } from "~/utils/base.js";

defineProps({
    hasContentScroll: {
        type: Boolean,
        default: false,
    },
});
</script>

<template>
    <div class="flex h-full flex-col gap-4">
        <div v-if="hasInObject($slots, 'top-right', 'top-left')" class="flex flex-shrink-0 justify-between items-center">
            <slot name="top-right" />
            <slot name="top-left" />
        </div>
        <div v-if="$slots['before-content']" class="flex-shrink-0">
            <slot name="before-content" />
        </div>
        <div
            :class="{
                'overflow-y-auto overflow-x-hidden page-content-scrollable':
                    hasContentScroll,
            }"
            class="flex-auto page-content h-full"
        >
            <slot />
        </div>
        <div v-if="$slots['after-content']" class="flex-shrink">
            <slot name="after-content" />
        </div>
    </div>
</template>
