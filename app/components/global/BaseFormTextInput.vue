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
const input = useTemplateRef<HTMLInputElement>("input");

function clearSearch() {
    value.value = "";
    input.value?.focus();
}
</script>

<template>
    <div class="min-w-0">
        <label :for="inputId" :class="visuallyHideLabel ? 'sr-only' : 'mb-2 block font-medium'">
            {{ label }}
        </label>
        <div class="relative">
            <input
                :id="inputId"
                ref="input"
                v-model="value"
                v-bind="$attrs"
                :type="type"
                :class="[
                    'block h-12 w-full rounded bg-field px-4 text-foreground placeholder:text-muted',
                    type === 'text' ? 'border border-line' : '',
                    type === 'search' && value ? 'pe-12' : '',
                ]"
            >
            <button
                v-if="type === 'search' && value"
                type="button"
                :aria-label="`Clear ${label}`"
                class="absolute end-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded text-muted hover:text-foreground"
                @click="clearSearch"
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
