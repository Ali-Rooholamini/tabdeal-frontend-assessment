<script setup lang="ts">
defineProps<{
    title: string;
    icon: "episode" | "location-pin";
}>();

const headingId = useId();
</script>

<template>
    <section :aria-labelledby="headingId" class="space-y-5 md:space-y-6">
        <h2 :id="headingId" class="flex items-center gap-3 text-2xl font-medium leading-7">
            <SvgIcon :name="icon" class="size-6 text-accent" aria-hidden="true" />
            {{ title }}
        </h2>
        <slot />
    </section>
</template>
