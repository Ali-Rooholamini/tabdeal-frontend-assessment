<script setup>
import { useFormValidationProvide } from "~/composables/useFormValidation.js";

const emits = defineEmits(["submit"]);

const { validate, isValid, fields, isProvided, resetValidate } = useFormValidationProvide();

onMounted(() => {
    if (!isProvided)
        useFormValidationProvide();
});
onActivated(() => {
    if (!isProvided)
        useFormValidationProvide();
});

async function submitHandler() {
    await validate();
    if (isValid.value) {
        emits("submit");
    }
}

defineExpose({
    validate,
    isValid,
    resetValidate,
    fields,

});
</script>

<template>
    <form @submit.prevent="submitHandler">
        <slot />
    </form>
</template>
