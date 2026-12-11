<script setup>
const props = defineProps({
    isLoading: {
        type: Boolean,
        default: false,
    },
    hasInsideBorder: {
        type: Boolean,
        default: false,
    },
});

const slots = useSlots();

const hasHeader = computed(() => {
    return "title" in slots || "action" in slots;
});
const insideBorderClasses = computed(() => ({ "border border-gray-200 rounded-[20px] p-4": props.hasInsideBorder }));
</script>

<template>
    <section class="bg-white p-6 rounded-[30px]">
        <div :class="insideBorderClasses">
            <slot v-if="isLoading" name="loading">
                <div class="skeleton w-full h-40" />
            </slot>
            <template v-else>
                <div v-if="hasHeader" class="w-full flex justify-between items-center">
                    <h3 class="text-black before:w-1 before:md:hidden before:inline-block before:rounded-full before:bg-primary before:me-1 font-extrabold text-base inline-flex items-stretch">
                        <slot name="title" />
                    </h3>
                    <div><slot name="action" /></div>
                </div>
                <div>
                    <slot />
                </div>
            </template>
        </div>
    </section>
</template>
