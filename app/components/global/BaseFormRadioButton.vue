<script setup>
import { watch } from "vue";
import { useFormValidationInject } from "~/composables/useFormValidation.js";
import { isRequired as validateRequired } from "~/utils/formValidations.js";

const props = defineProps({
    disabled: { type: Boolean, default: false },
    name: { type: String, default: undefined, required: false },
    isRequired: { type: Boolean, default: false },
    options: { type: Array, required: true }, // {label,value}
    hint: { type: [String, null], default: null },
});

const model = defineModel({
    type: [String, Number, Boolean, null],
    required: true,
});
const data = reactive({
    errorText: "",
});

const isChecked = value => model.value === value;

function validate() {
    // choose anything or no
    if (props.isRequired && !props.options.some(opt => model.value === opt.value)) {
        data.errorText = validateRequired(null);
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
    resetValidate,
    errorText: toRef(data, "errorText"),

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
        <div class="inline-flex gap-x-2">
            <label
                v-for="opt in options"
                :key="opt.value"
                :class="{ 'opacity-50 cursor-not-allowed': disabled }"
                class="relative inline-flex items-center gap-2 cursor-pointer select-none"
                role="radio"
            >
                <slot name="label">
                    <span class="text-sm text-black/70">{{ opt.label }}</span>
                </slot>

                <div
                    :class="[isChecked(opt.value) ? 'border-primary' : 'border-gray-2']"
                    class="relative w-5 h-5 rounded-full border-2 transition-all duration-300 ease-in-out"
                >
                    <Transition name="scale-fade">
                        <div
                            v-if="isChecked(opt.value)"
                            class="absolute inset-[3px] bg-primary rounded-full transition-all duration-300 ease-in-out"
                        />
                    </Transition>
                </div>

                <input
                    :id="opt.value"
                    v-model="model"
                    :disabled="disabled"
                    :name="name"
                    :value="opt.value"
                    class="sr-only"
                    type="radio"
                >
            </label>
        </div>
        <div class="mt-2 min-h-4 text-xs">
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
.scale-fade-enter-active,
.scale-fade-leave-active {
    transition: transform 0.3s ease-in-out,
    opacity 0.3s ease-in-out;
}

.scale-fade-enter-from,
.scale-fade-leave-to {
    transform: scale(0);
    opacity: 0;
}
</style>
