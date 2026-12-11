<script setup lang="ts">
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    id?: string;
    label: string;
    type?: "text" | "search";
    visuallyHideLabel?: boolean;
}>(), {
    id: undefined,
    type: "text",
});

const generatedId = useId();
const inputId = computed(() => props.id || generatedId);
const value = defineModel<string>({ required: true });
</script>

<template>
    <div class="min-w-0">
        <label :for="inputId" :class="visuallyHideLabel ? 'sr-only' : 'mb-2 block font-medium'">
            {{ label }}
        </label>
        <div class="relative">
            <input
                :id="inputId"
                v-model="value"
                v-bind="$attrs"
                :type="type"
                :class="[
                    'block h-12 w-full rounded border border-line bg-field px-4 text-base text-foreground placeholder:text-muted',
                    type === 'search' && value ? 'pe-12' : '',
                ]"
            >
            <button
                v-if="type === 'search' && value"
                type="button"
                :aria-label="`Clear ${label}`"
                class="absolute end-3 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                @click="value = ''"
            >
                <span aria-hidden="true">×</span>
            </button>
        </div>
    </div>
</template>

<style scoped>
input[type="search"]::-webkit-search-cancel-button {
    display: none;
}
</style>
