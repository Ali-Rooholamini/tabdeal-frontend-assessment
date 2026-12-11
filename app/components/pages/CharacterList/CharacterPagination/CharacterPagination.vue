<script setup lang="ts">
import type { RouteLocationRaw } from "vue-router";

const props = defineProps<{
    page: number;
    totalPages: number;
    pageLink: (page: number) => RouteLocationRaw;
}>();

const { pageEntries, previousPage, nextPage } = usePagination(() => props.page, () => props.totalPages);
const pageNavigation = computed(() => ({
    before: [
        { label: "First page", page: previousPage.value === null ? null : 1, icon: "chevrons-right" },
        { label: "Previous page", page: previousPage.value, icon: "chevron-right" },
    ],
    after: [
        { label: "Next page", page: nextPage.value, icon: "chevron-right" },
        { label: "Last page", page: nextPage.value === null ? null : props.totalPages, icon: "chevrons-right" },
    ],
}));
</script>

<template>
    <nav v-if="totalPages > 1" aria-label="Character pages" class="flex flex-wrap items-center justify-center gap-2 md:pt-4">
        <template v-for="control in pageNavigation.before" :key="control.label">
            <NuxtLink v-if="control.page !== null" :to="pageLink(control.page)" :aria-label="control.label" class="rounded-full text-pagination hover:text-foreground">
                <SvgIcon :name="control.icon" class="size-6 rotate-180" aria-hidden="true" />
            </NuxtLink>
            <span v-else class="text-pagination/50" aria-hidden="true">
                <SvgIcon :name="control.icon" class="size-6 rotate-180" />
            </span>
        </template>
        <template v-for="entry in pageEntries" :key="entry">
            <span v-if="typeof entry === 'string'" class="grid size-6 place-items-center text-pagination" aria-hidden="true">…</span>
            <span
                v-else-if="entry === page"
                class="grid size-6 place-items-center rounded-full bg-accent text-sm font-medium leading-none text-on-accent"
                aria-current="page"
            >{{ entry }}</span>
            <NuxtLink
                v-else
                :to="pageLink(entry)"
                :aria-label="`Page ${entry}`"
                class="grid size-6 place-items-center rounded-full text-base font-medium leading-none text-pagination hover:bg-field hover:text-foreground"
            >{{ entry }}</NuxtLink>
        </template>
        <template v-for="control in pageNavigation.after" :key="control.label">
            <NuxtLink v-if="control.page !== null" :to="pageLink(control.page)" :aria-label="control.label" class="rounded-full text-pagination hover:text-foreground">
                <SvgIcon :name="control.icon" class="size-6" aria-hidden="true" />
            </NuxtLink>
            <span v-else class="text-pagination/50" aria-hidden="true">
                <SvgIcon :name="control.icon" class="size-6" />
            </span>
        </template>
    </nav>
</template>
