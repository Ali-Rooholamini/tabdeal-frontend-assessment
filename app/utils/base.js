export function hasInObject(object, ...keys) {
    return keys.some(key => Object.hasOwn(object, key));
}

export function isTrueWithZero(value) {
    return Boolean(value) || value === 0;
}

export function persianNumberToEnglishNumber(value) {
    return String(value).replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) & 0x0f));
}
