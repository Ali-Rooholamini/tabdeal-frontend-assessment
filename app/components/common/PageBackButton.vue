<script setup>
const props = defineProps({
    title: {
        type: String,
        default: undefined,
        required: false,
    },
    backIcon: {
        type: String,
        required: false,
        default: "arrow-right",
    },
    toBack: {
        type: [String, Object, null, Function], // router props or custom function
        required: true,
    },
    noBack: {
        type: Boolean,
        required: false,
        default: false,
    },

});

const router = useRouter();

function backClickHandler() {
    if (props.toBack) {
        if (typeof props.toBack === "function") {
            return props.toBack();
        }
        return router.push(props.toBack);
    }
}
const slots = useSlots();
const hasTitle = computed(() => ("default" in slots) || props.title);
</script>

<template>
    <div class="flex items-center gap-4">
        <slot name="button" v-bind="{ noBack, handler: backClickHandler }">
            <BaseButton
                v-if="!noBack"
                class="w-7 h-7 p-0 shadow-none !border-0 !min-h-0 rounded-full bg-transparent"
                @click.prevent="backClickHandler"
            >
                <SvgIcon :name="backIcon" class="w-6 h-6 text-lighter-black" fill="transparent" />
            </BaseButton>
        </slot>
        <div v-if="hasTitle" class="text-lighter-black font-semibold text-base">
            <slot>{{ title }}</slot>
        </div>
    </div>
</template>
