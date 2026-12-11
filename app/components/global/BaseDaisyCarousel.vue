<script setup>
const carousel = useTemplateRef("carousel");

function scrollToIndex(index) {
    carousel.value?.children[index]?.scrollIntoView({
        behavior: "smooth",
        inline: "nearest",
        block: "nearest",
    });
}
</script>

<template>
    <div ref="carousel" class="carousel w-full gap-2 border-b border-gray-1">
        <slot :scroll-to-index="scrollToIndex" />
    </div>
</template>
