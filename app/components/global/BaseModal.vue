<script setup>
const props = defineProps({
    dismissible: {
        type: Boolean,
        required: false,
        default: true,
    },
});

const emits = defineEmits(["close"]);
const model = defineModel("open", { required: true, type: Boolean, default: false });

function closeModal() {
    model.value = false;
    emits("close");
}

function onBackdrop() {
    if (props.dismissible)
        closeModal();
}

function onKeyDown(e) {
    if (props.dismissible && e.key === "Escape") {
        closeModal();
    }
}
</script>

<template>
    <teleport to="body">
        <dialog :open="model" class="modal modal-bottom sm:modal-middle" @keydown="onKeyDown">
            <div
                class="modal-box relative flex flex-col  overflow-y-auto px-2 py-6 !max-h-[calc(100dvh-59px)]"
                v-bind="$attrs"
            >
                <div
                    class="w-24 flex-shrink-0 h-2 mx-auto rounded-full bg-gray-1"
                    @click="closeModal"
                />
                <BaseButton
                    v-if="dismissible"
                    type="button"
                    class="absolute start-2 top-4 !bg-transparent !shadow-none !border-none !px-2 !min-h-0 h-auto"
                    aria-label="بستن"
                    @click="closeModal"
                >
                    <SvgIcon name="close-circle" class="w-6 h-6 text-black/70" />
                </BaseButton>
                <div class="mt-6  flex flex-col overflow-y-auto px-2 flex-auto">
                    <slot />
                </div>
            </div>
            <div
                class="modal-backdrop bg-black/50 fixed inset-0 z-51"
                @click="onBackdrop"
            />
        </dialog>
    </teleport>
</template>
