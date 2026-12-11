<script setup lang="ts">
import type { NuxtError } from "#app";

defineProps<{ error: NuxtError }>();
</script>

<template>
    <PageContainer as="main" class="flex min-h-dvh flex-col items-center justify-center gap-4 py-8 text-center">
        <img src="/logo.webp" alt="Rick and Morty" width="116" height="36">
        <h1 class="text-2xl font-medium">
            {{ error.statusCode === 404 ? 'Page not found' : 'Could not load this page' }}
        </h1>
        <BaseButton @click="clearError({ redirect: '/' })">
            Back to characters
        </BaseButton>
    </PageContainer>
</template>
