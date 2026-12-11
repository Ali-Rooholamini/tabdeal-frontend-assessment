<script lang="ts" setup>
defineProps({
    title: {
        type: String,
        default: "آیتمی یافت نشد!",
    },
    caption: {
        type: String,
        default: "",
    },
});
</script>

<template>
    <div class="flex flex-col py-16 h-full justify-center items-center w-full gap-6 ">
        <img
            alt="No result"
            class="max-w-[174px]"
            src="~/assets/images/noResults.webp"
        >
        <div class="flex gap-1 flex-col justify-center items-center">
            <b v-if="title" class="block text-black text-xl text-center font-semibold">{{ title }}</b>
            <span v-if="caption" class="text-black/70 text-xs">{{ caption }}</span>
        </div>
    </div>
</template>
