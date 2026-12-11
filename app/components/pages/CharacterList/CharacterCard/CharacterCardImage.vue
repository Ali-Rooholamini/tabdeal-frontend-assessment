<script setup lang="ts">
import { useElementVisibility } from "@vueuse/core";

defineProps<{
    src: string;
    priority?: boolean;
}>();

const imageFrame = useTemplateRef<HTMLElement>("imageFrame");
const isImageVisible = useElementVisibility(imageFrame);
const retryDelaysMs = [5_000, 15_000, 30_000, 60_000];
const imageFailedAt = ref<number>();
const imageRetryCount = ref(0);

function recordImageFailure() {
    imageFailedAt.value ??= Date.now();
}

onMounted(() => {
    const imageElement = imageFrame.value?.querySelector("img");
    if (imageElement?.complete && imageElement.naturalWidth === 0)
        recordImageFailure();
});

watch([isImageVisible, imageFailedAt], ([isVisible, failedAt], _, onCleanup) => {
    const cooldown = retryDelaysMs[imageRetryCount.value];
    if (!isVisible || failedAt === undefined || cooldown === undefined)
        return;

    // Spread visible retries out when several images fail at once.
    const remainingCooldown = Math.max(0, failedAt + cooldown - Date.now());
    const retryDelay = remainingCooldown + Math.random() * 1_000;
    const retryTimer = setTimeout(() => {
        imageRetryCount.value += 1;
        imageFailedAt.value = undefined;
    }, retryDelay);

    onCleanup(() => clearTimeout(retryTimer));
});
</script>

<template>
    <div ref="imageFrame" class="aspect-square w-full overflow-hidden rounded-lg bg-media">
        <NuxtImg
            v-if="imageFailedAt === undefined"
            :src="src"
            alt=""
            format="webp"
            width="300"
            height="300"
            sizes="100vw sm:50vw md:33vw xl:25vw"
            :loading="priority || imageRetryCount > 0 ? 'eager' : 'lazy'"
            :fetchpriority="priority && imageRetryCount === 0 ? 'high' : undefined"
            class="size-full object-cover"
            @error="recordImageFailure"
        />
    </div>
</template>
