<script setup lang="ts">
import { useElementVisibility } from "@vueuse/core";

const props = defineProps<{
    src: string;
    priority?: boolean;
}>();

const imageFrame = useTemplateRef<HTMLElement>("imageFrame");
const isImageVisible = useElementVisibility(imageFrame);
const hasStartedImageLoad = ref(Boolean(props.priority));
const usesNativeLazyFallback = ref(false);
const isImageLoaded = ref(false);
const retryDelaysMs = [5_000, 15_000, 30_000, 60_000];
const imageFailedAt = ref<number>();
const imageRetryCount = ref(0);
const hasExhaustedImageRetries = computed(() => imageFailedAt.value !== undefined && imageRetryCount.value >= retryDelaysMs.length);

function recordImageLoad() {
    isImageLoaded.value = true;
}

function recordImageFailure() {
    isImageLoaded.value = false;
    imageFailedAt.value ??= Date.now();
}

onMounted(() => {
    if (typeof IntersectionObserver === "undefined") {
        usesNativeLazyFallback.value = true;
        hasStartedImageLoad.value = true;
    }

    const imageElement = imageFrame.value?.querySelector("img");
    if (imageElement?.complete) {
        if (imageElement.naturalWidth > 0)
            recordImageLoad();
        else
            recordImageFailure();
    }
});

watch(isImageVisible, (isVisible) => {
    if (isVisible)
        hasStartedImageLoad.value = true;
}, { once: true });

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
    <div ref="imageFrame" class="relative aspect-square w-full overflow-hidden rounded-lg bg-media">
        <div
            v-if="!isImageLoaded && !hasExhaustedImageRetries"
            class="pointer-events-none absolute inset-0 bg-line/25 motion-safe:animate-pulse"
            aria-hidden="true"
        />
        <NuxtImg
            v-if="hasStartedImageLoad && imageFailedAt === undefined"
            :src="src"
            alt=""
            format="webp"
            width="300"
            height="300"
            sizes="100vw sm:50vw md:33vw xl:25vw"
            :loading="usesNativeLazyFallback && !priority && imageRetryCount === 0 ? 'lazy' : 'eager'"
            :fetchpriority="priority && imageRetryCount === 0 ? 'high' : undefined"
            class="relative size-full object-cover"
            @load="recordImageLoad"
            @error="recordImageFailure"
        />
    </div>
</template>
