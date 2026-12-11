import { persianNumberToEnglishNumber } from "./base.js";

export function isRequired(value) {
    return String(value ?? "").trim() !== "" || "این فیلد الزامی است.";
}

export function isNumber(value) {
    return String(value ?? "").trim() === "" || /^\d+$/.test(persianNumberToEnglishNumber(value).trim())
        || "لطفاً یک عدد معتبر وارد کنید.";
}

export function minLength(value, min) {
    return typeof value === "string" && value.length >= min || `حداقل باید ${min} کاراکتر وارد شود.`;
}

export function maxLength(value, max) {
    return typeof value === "string" && value.length <= max || `حداکثر مجاز ${max} کاراکتر است.`;
}

export function noPersianCharacters(value) {
    return !/\p{Script=Arabic}/u.test(String(value ?? "")) || "از حروف و اعداد انگلیسی استفاده کنید.";
}
