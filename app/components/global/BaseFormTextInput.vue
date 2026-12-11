<script setup>
import { useFormValidationInject } from "~/composables/useFormValidation.js";
import { isTrueWithZero, persianNumberToEnglishNumber } from "~/utils/base.js";
import {
    isNumber as validateNumber,
    isRequired as validateRequired,
    maxLength as validateMaxLength,
    minLength as validateMinLength,
    noPersianCharacters,
} from "~/utils/formValidations.js";

const props = defineProps({
    disabled: { type: Boolean, default: false },
    hint: { type: String, default: "" },
    label: { type: String, required: true },
    copyable: { type: Boolean, default: false },
    isPassword: { type: Boolean, default: false },
    autofocus: { type: Boolean, default: false },
    placeholder: { type: String, default: "" },
    isRequired: { type: Boolean, default: false },
    isNumber: { type: Boolean, default: false },
    minLength: { type: [String, Number], default: undefined },
    maxLength: { type: [String, Number], default: undefined },
    validateOn: { type: String, default: "input" },
    validation: { type: [Array, Function], default: () => [] },
    inputClass: { type: [String, Object, Array], default: "" },
    inputElClass: { type: [String, Object, Array], default: "" },
    inputStyle: { type: [String, Object], default: "" },
    isCurrency: { type: Boolean, default: false },
    isLtr: { type: Boolean, default: false },
    isLoading: { type: Boolean, default: false },
    autocomplete: { type: String, default: "off" },
    noBottomSpace: {
        type: Boolean,
        default: false,
    },
    clearable: {
        type: Boolean,
        default: false,
    },
    ghost: { type: Boolean, default: false },
    labelTip: {
        type: String,
        default: "",
    },
});

const slots = defineSlots();
const id = useId();
const { copy, copied } = useClipboard();

const modelValue = defineModel({
    type: String,
    required: true,
});

const data = reactive({
    isFocused: false,
    errorText: "",
    showPassword: false,
    prependWidth: 0,
    appendWidth: 0,
    isMountInput: false,
});
const inputTemplate = useTemplateRef("inputTemplate");
const inputContainer = useTemplateRef("inputContainer");
const prependRef = useTemplateRef("prependRef");
const appendRef = useTemplateRef("appendRef");

function formatCurrency(val, reverse = false) {
    return !reverse
        ? val.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
        : val.replace(/,/g, "");
}

function togglePassword() {
    data.showPassword = !data.showPassword;
    nextTick(() => {
        requestAnimationFrame(() => {
            const el = inputTemplate.value;
            if (!el)
                return;
            el.focus();
            el.setSelectionRange(
                modelValue.value.length,
                modelValue.value.length,
            );
        });
    });
}

const computeType = computed(() =>
    data.showPassword ? "text" : props.isPassword ? "password" : "text",
);

// 👇 Dynamic position label with slots
let prependObserver, appendObserver;

function updatePrependWidth() {
    if (prependRef.value && slots.prepend) {
        data.prependWidth = prependRef.value.getBoundingClientRect().width;
    }
    else {
        data.prependWidth = 0;
    }
}

function updateAppendWidth() {
    if (appendRef.value) {
        data.appendWidth = appendRef.value.getBoundingClientRect().width;
    }
    else {
        data.appendWidth = 0;
    }
}

const labelStyle = computed(() => {
    const totalPadding = 12;
    const baseLeft
        = modelValue.value || data.isFocused
            ? totalPadding
            : totalPadding + data.appendWidth;
    const baseRight = data.prependWidth + totalPadding;

    return {
        left: "auto",
        right: `${baseRight}px`,
        maxWidth: `calc(100% - ${baseLeft}px)`,
    };
});

// 👇 Validations
const { register, unRegister } = useFormValidationInject();
const validationMapper = computed(() => ({
    isRequired: validateRequired,
    isNumber: validateNumber,
    isPassword: noPersianCharacters,
    minLength: val => validateMinLength(val, props.minLength),
    maxLength: val => validateMaxLength(val, props.maxLength),
}));
const arrayOfErrors = computed(() => {
    const propsValidations = [
        "isRequired",
        "isNumber",
        "isPassword",
        "minLength",
        "maxLength",
    ];
    const arrayChecker = [];
    Object.entries(props)
        .filter(([key, value]) => propsValidations.includes(key) && value)
        .forEach(([key]) => {
            arrayChecker.push(validationMapper.value[key](modelValue.value));
        });
    if (typeof props.validation === "function") {
        arrayChecker.push(props.validation(modelValue.value));
    }
    else if (props.validation.length) {
        props.validation.forEach((customValidation) => {
            arrayChecker.push(customValidation(modelValue.value));
        });
    }
    return arrayChecker;
});

async function validate() {
    await nextTick();
    data.errorText
        = arrayOfErrors.value.find(
            validationResult => typeof validationResult === "string",
        ) || "";
}

function resetValidate() {
    data.errorText = "";
}

const isValid = computed(() => !data.errorText);

useEventListener(
    inputTemplate,
    ["blur", "input", "change", "focus"].includes(props.validateOn)
        ? props.validateOn
        : "input",
    validate,
);

const computeInputClass = computed(() => ({
    "opacity-70 cursor-none": props.disabled,
    "input-ghost": props.ghost,
    "error": !!data.errorText,
    "border-[1px] border-black/10": !props.ghost,
}));

const isLabelActive = computed(
    () =>
        data.isFocused || isTrueWithZero(modelValue.value) || props.labelTip.trim(),
);

const hasAppendContent = computed(() => {
    return (
        props.clearable
        || props.copyable
        || props.isPassword
        || "append" in slots
    );
});
const hasPrependContent = computed(() => {
    return (
        props.clearable
        || props.copyable
        || props.isPassword
        || "prepend" in slots
    );
});
const getPlaceholderComputed = computed(() => {
    if (!props.label)
        return props.placeholder;

    return isLabelActive.value ? props.placeholder : "";
});

const modelValueFormatted = computed({
    get() {
        const raw = modelValue.value?.toString().replace(/\D/g, "") || "";
        return props.isCurrency ? formatCurrency(raw) : modelValue.value;
    },
    set(val) {
        let raw = props.isCurrency ? formatCurrency(val, true) : val;
        if (props.isNumber || props.isCurrency) {
            raw = persianNumberToEnglishNumber(raw);
        }
        modelValue.value = raw;
    },
});

onClickOutside(inputContainer, () => (data.isFocused = false));

const fieldRegisterObj = {
    id,
    isValid,
    validate,
    resetValidate,
    errorText: toRef(data, "errorText"),

};
const computedBackgroundInput = computed(() => {
    const bgClass = props.inputClass
        .split(" ")
        .find(c => c.startsWith("bg-"));
    return bgClass || "bg-white";
});
onMounted(() => {
    register(fieldRegisterObj);
    updatePrependWidth();
    updateAppendWidth();

    if (window.ResizeObserver) {
        prependObserver = new ResizeObserver(() => updatePrependWidth());
        appendObserver = new ResizeObserver(() => updateAppendWidth());
        if (prependRef.value)
            prependObserver.observe(prependRef.value);
        if (appendRef.value)
            appendObserver.observe(appendRef.value);
    }

    nextTick(() => {
        requestAnimationFrame(() => {
            data.isMountInput = true;
        });
        if (props.autofocus) {
            inputTemplate.value.focus();
        }
    });
});
onBeforeUnmount(() => {
    unRegister(fieldRegisterObj);
    if (prependObserver)
        prependObserver.disconnect();
    if (appendObserver)
        appendObserver.disconnect();
});

defineExpose({
    ...fieldRegisterObj,
    inputRef: inputTemplate,
});
const getAttributeInput = computed(() => {
    if (props.isNumber || props.isCurrency) {
        return {
            inputmode: "decimal",
            pattern: "^[0-9,.]*$",
        };
    }
    return {};
});
</script>

<template>
    <div class="relative mt-1">
        <template v-if="isLoading">
            <div class="min-h-50 input skeleton w-full" />
            <div v-if="!noBottomSpace" class="mt-1 min-h-4" />
        </template>
        <template v-else>
            <div
                ref="inputContainer"
                :class="[
                    computeInputClass,
                    inputClass,
                    computedBackgroundInput,
                ]"
                :style="inputStyle"
                class="input group flex min-h-12 py-2 items-center rounded-2xl relative"
            >
                <label
                    :class="[
                        {
                            'pointer-events-none': !labelTip,
                            'label-active': isLabelActive,
                            '!text-primary': data.isFocused,
                            'transition-all ease-in-out duration-400':
                                data.isMountInput,
                        },
                        computedBackgroundInput,
                    ]"
                    :for="id"
                    :style="labelStyle"
                    class="floating-label !overflow-visible inline-flex items-center gap-0.5 absolute truncate"
                >
                    {{ label }}
                    <TooltipInfoBadge
                        v-if="labelTip"
                        class="-mb-1 !tooltip-left"
                        action-class="!w-4 !h-4 !bg-transparent"
                        :tip="labelTip"
                    />
                </label>

                <div
                    v-if="hasPrependContent"
                    ref="prependRef"
                    class="text-xs text-lighter-black font-medium pe-3"
                >
                    <slot v-if="'prepend' in $slots" name="prepend" />

                    <template v-else-if="isLtr">
                        <BaseButton
                            v-if="copyable"
                            class="base-button_none h-5 w-5 !p-0 !pt-1 bg-transparent"
                            type="button"
                            @click.stop="() => copy(modelValue || '')"
                        >
                            <SvgIcon
                                v-if="copied"
                                class="w-full text-primary h-full"
                                name="clipboard-tick-outline"
                            />
                            <SvgIcon
                                v-else
                                class="w-full text-black h-full"
                                name="document-copy"
                            />
                        </BaseButton>

                        <BaseButton
                            v-else-if="clearable && modelValueFormatted"
                            class="base-button_none h-6 w-6 !p-0 !pt-1 bg-transparent"
                            type="button"
                            @click.stop="() => (modelValue = '')"
                        >
                            <SvgIcon
                                class="w-full text-black/50 h-full"
                                name="close"
                            />
                        </BaseButton>
                        <BaseButton
                            v-else-if="isPassword"
                            class="base-button_none h-5 w-5 bg-transparent !p-0 !pt-1"
                            type="button"
                            @click.stop="togglePassword"
                        >
                            <SvgIcon
                                v-if="data.showPassword"
                                class="text-black"
                                name="eye-outline"
                            />
                            <SvgIcon v-else name="eye-slash-outline" />
                        </BaseButton>
                    </template>
                </div>
                <div class="grow relative">
                    <input
                        :id="id"
                        ref="inputTemplate"
                        v-model="modelValueFormatted"
                        :autocomplete="autocomplete"
                        :autofocus="autofocus"

                        :class="inputElClass"
                        :dir="isLtr ? 'ltr' : 'rtl'"
                        :disabled="disabled"
                        :maxlength="props.maxLength"
                        :placeholder="getPlaceholderComputed"
                        :type="computeType"
                        class="text-black/70 w-full text-sm bg-transparent"
                        v-bind="getAttributeInput"
                        @blur="data.isFocused = false"
                        @focus="data.isFocused = true"
                    >
                </div>

                <div
                    v-if="hasAppendContent"
                    ref="appendRef"
                    class="text-lighter-black text-xs font-medium ps-3"
                    @mousedown.prevent
                    @mousedown.stop
                    @click.prevent
                >
                    <slot v-if="'append' in $slots" name="append" />

                    <template v-else-if="!isLtr">
                        <BaseButton
                            v-if="copyable"
                            class="base-button_none h-5 w-5 !p-0 !pt-1 bg-transparent"
                            type="button"
                            @click.stop="() => copy(modelValue || '')"
                        >
                            <SvgIcon
                                v-if="copied"
                                class="w-full text-primary h-full"
                                name="clipboard-tick-outline"
                            />
                            <SvgIcon
                                v-else
                                class="w-full text-black h-full"
                                name="document-copy"
                            />
                        </BaseButton>

                        <BaseButton
                            v-else-if="clearable && modelValueFormatted"
                            class="base-button_none h-6 w-6 !p-0 !pt-1 bg-transparent"
                            type="button"
                            @click.stop="() => (modelValue = '')"
                        >
                            <SvgIcon
                                class="w-full text-black/50 h-full"
                                name="close"
                            />
                        </BaseButton>
                        <BaseButton
                            v-else-if="isPassword"
                            class="base-button_none h-5 w-5 bg-transparent !p-0 !pt-1"
                            type="button"
                            @click.stop="togglePassword"
                        >
                            <SvgIcon
                                v-if="data.showPassword"
                                class="text-black"
                                name="eye-outline"
                            />
                            <SvgIcon v-else name="eye-slash-outline" />
                        </BaseButton>
                    </template>
                </div>
            </div>

            <div
                v-if="!noBottomSpace || data.errorText || hint"
                class="mt-2 min-h-4 text-xs"
            >
                <Transition mode="out-in" name="slide-fade">
                    <span
                        v-if="data.errorText"
                        :key="`error${data.errorText}`"
                        class="inline-block whitespace-nowrap font-medium text-xs text-error"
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
        </template>
    </div>
</template>

<style scoped>
.floating-label {
    @apply absolute origin-[left_center] transform translate-y-[-50%] top-1/2 select-none cursor-text z-10  whitespace-nowrap  text-ellipsis  px-1 text-sm text-black/70;
}

.label-active {
    @apply text-xs  top-0 transform translate-y-[calc(-50%_-_2px)] scale-[0.98] !start-4;
}

.error .label-active {
    @apply !text-error;
}
.error:not(.input-ghost) {
    @apply outline-rose-500 outline outline-2 outline-offset-[3px] !important;
}
.input:focus:not(.error):not(.input-ghost),
.input:focus-within:not(.error):not(.input-ghost) {
    @apply outline-primary outline-2 outline-offset-[3px];
}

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

/* input autofill fix */
input:-webkit-autofill,
input:-webkit-autofill:hover,
input:-webkit-autofill:focus {
    box-shadow: 0 0 0px 1000px white inset !important;
    -webkit-text-fill-color: #000 !important;
}

.input-ghost {
    @apply !border-0 !bg-transparent !outline-0;
}
</style>
