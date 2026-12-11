<script setup lang="ts">
const search = defineModel<string>({ required: true });
const emit = defineEmits<{ submit: [search: string] }>();
</script>

<template>
    <form role="search" class="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-lg bg-canvas p-4" @submit.prevent="emit('submit', search)">
        <BaseFormTextInput
            v-model="search"
            label="Character name"
            name="q"
            type="search"
            placeholder="Search for characters..."
            class="text-sm"
            visually-hide-label
        />
        <BaseButton type="submit" aria-label="Search" class="w-12 text-sm sm:w-[102px]">
            <SvgIcon name="search-normal" class="size-4 shrink-0" aria-hidden="true" />
            <span class="hidden sm:inline">Search</span>
        </BaseButton>
    </form>
</template>
