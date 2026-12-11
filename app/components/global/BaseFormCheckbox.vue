<script setup>
import { watch } from "vue";
import { useFormValidationInject } from "~/composables/useFormValidation.js";
import { isRequired as validateRequired } from "~/utils/formValidations.js";

const props = defineProps({
    label: { type: String, default: "" },
    disabled: { type: Boolean, default: false },
    isLabelLeft: {
        type: Boolean,
        default: false,
    },
    isRequired: { type: Boolean, default: false },
    hint: { type: [String, null], default: null },
    isLoading: { type: Boolean, default: false },
    noBottomSpace: { type: Boolean, default: false },
    falseValue: {
        type: null,
        default: false,
    },
    trueValue: {
        type: null,
        default: true,
    },
    isBoxStyle: { type: Boolean, default: false }, // new prop
});

const model = defineModel({
    type: Boolean,
    default: false,
});

const data = reactive({
    errorText: "",
});

const id = useId();
function validate() {
    if (
        props.isRequired
        && typeof validateRequired(model.value || null) === "string"
    ) {
        data.errorText = validateRequired(model.value || null);
    }
    else {
        data.errorText = "";
    }
}

watch(model, () => {
    validate();
});

const isValid = computed(() => !data.errorText);

function resetValidate() {
    data.errorText = "";
}

const registerObj = {
    validate,
    isValid,
    errorText: toRef(data, "errorText"),
    id,
    resetValidate,
};

const { register, unRegister } = useFormValidationInject();
onMounted(() => {
    register(registerObj);
});
onUnmounted(() => {
    unRegister(registerObj);
});

const inputRef = useTemplateRef("inputRef");
defineExpose({ inputRef, ...registerObj });
</script>

<template>
    <div class="flex flex-col">
        <label
            class="items-center cursor-pointer select-none flex gap-x-2"
            :class="{ '!cursor-not-allowed  opacity-50': disabled }"
            :for="id"
        >
            <span :class="[isLabelLeft ? 'order-3' : 'order-1']">
                <slot>
                    <p class="text-sm text-black/70 font-semibold">
                        {{ props.label }}
                    </p>
                </slot>
            </span>

            <span
                class="relative inline-flex items-center justify-center w-10 h-5 rounded-full cursor-pointer order-2"
                :class="{
                    'w-5 rounded-md border border-gray-300 bg-white':
                        isBoxStyle,
                    'cursor-not-allowed opacity-70': disabled,
                }"
                v-bind="$attrs"
            >
                <Transition name="fade">
                    <div
                        v-if="model === trueValue"
                        class="absolute inset-0 bg-gradient-to-r from-primary to-darker-primary rounded-full"
                        :class="{
                            'cursor-not-allowed': disabled,
                            'rounded-md': isBoxStyle,
                        }"
                    />
                    <div
                        v-else
                        class="absolute inset-0 bg-gray-3 rounded-full"
                        :class="{
                            'cursor-not-allowed': disabled,
                            'bg-white rounded-md': isBoxStyle,
                        }"
                    />
                </Transition>

                <input
                    :id="id"
                    ref="inputRef"
                    v-model="model"
                    :true-value="trueValue"
                    :false-value="falseValue"
                    :disabled="disabled"
                    class="sr-only"
                    type="checkbox"
                >

                <span v-if="isBoxStyle">
                    <svg
                        v-if="model"
                        class="w-3 h-3 text-white absolute top-1 right-1"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                    >
                        <path
                            d="M20 6L9 17L4 12"
                            stroke="currentColor"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        />
                    </svg>
                </span>

                <span
                    v-else
                    :class="{
                        'translate-x-5': model,
                        'cursor-not-allowed': disabled,
                    }"
                    class="absolute bg-white left-0.5 top-0.5 w-4 h-4 rounded-full shadow-md transform transition-transform ease-in-out duration-300 flex items-center justify-center"
                >
                    <span
                        v-if="isLoading"
                        class="loading w-3 loading-spinner text-darker-primary"
                    />
                </span>
            </span>
        </label>

        <div
            v-if="!noBottomSpace || data.errorText || hint"
            class="mt-2 min-h-4 text-xs"
        >
            <Transition mode="out-in" name="slide-fade">
                <span
                    v-if="data.errorText"
                    :key="`error${data.errorText}`"
                    class="inline-block font-medium text-xs text-error"
                >
                    {{ data.errorText }}
                </span>
                <span
                    v-else-if="hint"
                    key="hint"
                    class="inline-block text-xs text-black/50"
                >
                    {{ hint }}
                </span>
            </Transition>
        </div>
    </div>
</template>

<style scoped>
.slide-fade-enter-active,
.slide-fade-leave-active {
    @apply transition-all duration-100 ease-in-out;
    max-height: 100px;
}

.slide-fade-enter-from,
.slide-fade-leave-to {
    @apply opacity-0 -translate-y-2 max-h-0;
}

.slide-fade-enter-to,
.slide-fade-leave-from {
    @apply opacity-100 translate-y-0 max-h-16;
}
</style>
