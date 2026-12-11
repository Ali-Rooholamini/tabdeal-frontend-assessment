<script setup>
import { Teleport, useId } from "vue";

import { useCurrentDevice } from "~/composables/useCurrentDevice.js";
import { useFormValidationInject } from "~/composables/useFormValidation.js";
import { isRequired as validateRequired } from "~/utils/formValidations.js";

const DatePicker = defineAsyncComponent(() => import("vue3-persian-datetime-picker"));

defineOptions({
    inheritAttrs: false,
});
const props = defineProps({
    label: {
        type: String,
        required: true,
    },
    placeholder: {
        type: String,
        default: "",
    },
    hint: { type: String, default: "" },
    inputClass: { type: [String, Object, Array], default: "" },
    validation: { type: [Array, Function], default: () => [] },
    isRequired: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    minDate: { type: String, default: "" },
    maxDate: { type: String, default: "" },
    isRange: { type: Boolean, default: false },
    disableTimePicker: { type: Boolean, default: false },
    onlyTimePicker: { type: Boolean, default: false },
    format: { type: String, default: "" },
    displayFormat: { type: String, default: "" },
    noBottomSpace: {
        type: Boolean,
        default: false,
    },
});
const modelValue = defineModel({ type: [String, Array, null], required: true });
const id = useId();

const displayFormatCalc = computed(() => {
    if (props.displayFormat) {
        return props.displayFormat;
    }
    else if (props.onlyTimePicker) {
        return "HH:mm";
    }
    else if (props.disableTimePicker) {
        return "dddd jD jMMMM jYYYY";
    }
    else {
        return "dddd jD jMMMM jYYYY  -  HH:mm";
    }
});
const formatCalc = computed(() => {
    if (props.format) {
        return props.format;
    }
    if (props.disableTimePicker) {
        return "YYYY-MM-DD";
    }
    return "YYYY-MM-DD HH:mm";
});

const datePickerRef = useTemplateRef("datePickerRef");
const textInputRef = useTemplateRef("textInputRef");
const root = useTemplateRef("root");

const { isMobile } = useCurrentDevice();

const data = reactive({
    isOpen: false,
});

onClickOutside(
    root,
    () => {
        if (datePickerRef.value)
            datePickerRef.value.wrapperClick();
    },
    {
        ignore: [datePickerRef],
    },
);

const generateTypeOfPicker = computed(() => {
    if (props.onlyTimePicker)
        return "time";
    if (props.disableTimePicker)
        return "date";
    else return "datetime";
});

const { register, unRegister } = useFormValidationInject();
const errorText = ref("");
const arrayOfErrors = computed(() => {
    const errors = [];
    if (props.isRequired) {
        errors.push(validateRequired(modelValue.value));
    }
    if (typeof props.validation === "function") {
        errors.push(props.validation(modelValue.value));
    }
    else if (Array.isArray(props.validation)) {
        props.validation.forEach((validate) => {
            errors.push(validate(modelValue.value));
        });
    }
    return errors;
});
async function validate() {
    await nextTick();
    errorText.value
        = arrayOfErrors.value.find(
            validateMsg => typeof validateMsg === "string",
        ) || "";
}

watch(modelValue, () => {
    validate();
});

const isValid = computed(() => !errorText.value);
const fieldRegisterObj = {
    id,
    isValid,
    validate,
    resetValidate: () => { errorText.value = ""; },
    errorText,
};
onMounted(() => {
    register(fieldRegisterObj);
});
onBeforeUnmount(() => {
    unRegister(fieldRegisterObj);
});
defineExpose({
    ...fieldRegisterObj,
    inputRef: textInputRef,
});
</script>

<template>
    <div ref="root" class="relative w-full">
        <div>
            <BaseFormTextInput
                :id="id"
                ref="textInputRef"
                :disabled="disabled"
                :input-class="`${inputClass} ${errorText ? 'error' : ''}`"
                :label="label"
                :model-value="
                    modelValue
                        ? datePickerRef?.date?.xFormat?.(displayFormatCalc)
                        : ''
                "

                no-bottom-space
                :placeholder="placeholder"
                class="!mb-0"
                v-bind="$attrs"
                @click="datePickerRef?.focus()"
                @update:model-value="modelValue = $event"
            >
                <template #append>
                    <slot name="append">
                        <SvgIcon name="calendar" class="size-4" />
                    </slot>
                </template>

                <template v-if="'prepend' in $slots" #prepend>
                    <slot name="prepend" />
                </template>
            </BaseFormTextInput>
            <div
                v-if="!noBottomSpace || errorText || hint"
                class="mt-1 min-h-4 text-xs"
            >
                <Transition mode="out-in" name="slide-fade">
                    <span
                        v-if="errorText"
                        :key="`error${errorText}`"
                        class="inline-block font-medium text-xs text-rose-500"
                    >
                        {{ errorText }}
                    </span>
                    <span
                        v-else-if="hint"
                        key="hint"
                        class="inline-block text-xs text-cyan-950/50"
                    >
                        {{ hint }}
                    </span>
                </Transition>
            </div>
        </div>
        <div :class="{ 'absolute bottom-0 z-20': !isMobile }">
            <ClientOnly>
                <Component
                    :is="isMobile ? Teleport : 'div'"
                    v-bind="{ ...(isMobile ? { to: 'body' } : {}) }"
                >
                    <DatePicker
                        ref="datePickerRef"
                        v-model="modelValue"
                        :min="minDate"
                        :max="maxDate"
                        :clearable="false"
                        :custom-input="`#${id} > input`"
                        :display-format="displayFormatCalc"
                        :editable="false"
                        :format="formatCalc"
                        :popover="!isMobile"
                        :range="isRange"
                        :show="true"
                        :type="generateTypeOfPicker"
                        auto-submit
                        calendar-class="w-full"
                        color="rgba(0, 193, 164, 1)"
                        input-class="opacity-0 w-full h-full"
                        locale="fa"
                        show-now-btn
                        @close="data.isOpen = false"
                        @open="data.isOpen = true"
                        @update:model-value="
                            () => {
                                $nextTick(() => {
                                    textInputRef.validate();
                                })
                            }
                        "
                    />
                </Component>
            </ClientOnly>
        </div>
    </div>
</template>

<style>
.vpd-time-column {
    @apply flex flex-col justify-center items-center;
}

.vpd-dir-rtl .vpd-next,
.vpd-dir-rtl .vpd-prev {
    @apply flex justify-center items-center;
}
</style>
