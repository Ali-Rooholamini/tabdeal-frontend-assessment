<script setup>
import { NuxtLink } from "#components";

/**
 * @typedef {object} Tab
 * @property {string} title - Tab display title
 * @property {(string|number)} id - Unique tab id
 * @property {object} [routerProps] - Additional NuxtRouter props (e.g. `to`, `replace`, etc.)
 */

/**
 * @prop {Tab[]} tabs - Array of tab objects
 */
const props = defineProps({
    tabs: { type: Array, required: true },
    size: { type: String, default: "md" }, // md | sm
});

const modelValue = defineModel({
    type: [Number, String],
    required: true,
});

const data = reactive({
    prevTab: modelValue.value,

});

onMounted(() => {
    if (!modelValue.value)
        modelValue.value = props.tabs[0].id;
});

const currentIndex = computed(() =>
    props.tabs.findIndex(tab => modelValue.value === tab.id),
);

const prevIndex = computed(() =>
    props.tabs.findIndex(tab => data.prevTab === tab.id),
);

const RawNuxtLink = markRaw(NuxtLink);
function getTabComponent(tab) {
    if (tab.to || tab.href) {
        return RawNuxtLink;
    }
    return "button";
}

function getTabProps(tab) {
    const tabProps = {
        class: [{ "px-4": props.size === "md" }],
    };

    if (tab.to)
        tabProps.exactActiveClass = "text-primary tab-active";
    else
        tabProps.class.push(modelValue.value === tab.id ? "text-primary tab-active" : "");

    return { ...tabProps, ...tab };
}
</script>

<template>
    <BaseDaisyCarousel
        v-slot="{
            scrollToIndex,

        }"
    >
        <div
            v-for="(tab, index) in tabs"
            :key="tab.id"
            class="carousel-item shrink-0 px-0"
            role="tab"
        >
            <component
                :is="getTabComponent(tab)"
                class="select-none mb-2 group overflow-visible inline-block h-full relative transition duration-100"
                draggable="false"
                v-bind="getTabProps(tab)"
                @click="
                    () => {
                        data.prevTab = modelValue;
                        modelValue = tab.id;
                        scrollToIndex(index);
                    }
                "
            >
                <span
                    class="text-sm group-hover:bg-lighter-black/5 group-[.tab-active:hover]:bg-primary/5 inline-block transition duration-200 rounded-lg pt-2 md:px-2 px-2 font-semibold"
                    :class="{ 'pb-2': size === 'md' }"
                >
                    {{ tab.title }}
                </span>
                <Transition :name="currentIndex > prevIndex ? 'slide-left' : 'slide-right'" mode="out-in">
                    <span
                        :key="`border-${currentIndex}`"
                        class="group-[.tab-active]:bg-current rounded-full absolute bottom-[-1px] h-[3px] inset-x-0"
                    />
                </Transition>
            </component>
        </div>
    </BaseDaisyCarousel>
</template>

<style scoped>
.slide-left-enter-active,
.slide-right-enter-active {
    transition: transform 0.3s ease-out, opacity 400ms ease;
}

.slide-left-enter-from {
    transform: translateX(50px);
    opacity: 1;
}

.slide-right-enter-from {
    transform: translateX(-50px);
    opacity: 1;
}
</style>
