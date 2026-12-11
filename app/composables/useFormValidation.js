import { createInjectionState } from "@vueuse/core";

const [useFormValidationProvide, formValidationInject] = createInjectionState(() => {
    const fields = ref([]);
    const register = field => fields.value.push(field);
    const unRegister = field => fields.value.splice(fields.value.indexOf(field), 1);
    const isValid = computed(() => fields.value.every(field => !!field.isValid));
    const validate = async () => {
        if (fields.value.length) {
            for (const field of fields.value) {
                await field.validate();
            }
        }
    };
    const resetValidate = () => {
        if (fields.value.length) {
            requestAnimationFrame(() => {
                fields.value.forEach((field) => {
                    field.resetValidate();
                });
            });
        }
    };
    return {
        register,
        unRegister,
        validate,
        isValid,
        fields,
        resetValidate,
        isProvided: true,
    };
}, {
    injectionKey: "form-validation",
});

function useFormValidationInject() {
    try {
        const validationInject = formValidationInject();

        if (validationInject)
            return validationInject;

        // default value
        return {
            register: () => {},
            unRegister: () => {},
            validate: () => {},
            resetValidate: () => {},
            fields: [],
            isProvided: false,
        };
    }
    catch (e) {
        console.warn("Please call `useFormValidationProvide` on the appropriate parent context.");
        console.error(e);
    }
}

export { useFormValidationInject, useFormValidationProvide };
