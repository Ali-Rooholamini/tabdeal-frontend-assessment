/** @type {import("tailwindcss").Config} */
export default {
    theme: {
        extend: {
            colors: {
                canvas: "rgb(var(--color-canvas) / <alpha-value>)",
                hero: "rgb(var(--color-hero) / <alpha-value>)",
                surface: "rgb(var(--color-surface) / <alpha-value>)",
                field: "rgb(var(--color-field) / <alpha-value>)",
                media: "rgb(var(--color-media) / <alpha-value>)",
                foreground: "rgb(var(--color-foreground) / <alpha-value>)",
                muted: "rgb(var(--color-muted) / <alpha-value>)",
                pagination: "rgb(var(--color-pagination) / <alpha-value>)",
                line: "rgb(var(--color-line) / <alpha-value>)",
                accent: "rgb(var(--color-accent) / <alpha-value>)",
                "on-accent": "rgb(var(--color-on-accent) / <alpha-value>)",
                info: "rgb(var(--color-info) / <alpha-value>)",
                positive: "rgb(var(--color-positive) / <alpha-value>)",
                negative: "rgb(var(--color-negative) / <alpha-value>)",
            },
            screens: { md: "1024px" },
            fontFamily: {
                sans: ["Rubik", "ui-sans-serif", "system-ui", "sans-serif"],
            },
        },
    },
};
