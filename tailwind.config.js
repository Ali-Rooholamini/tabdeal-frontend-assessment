import daisyui from "daisyui";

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
                line: "rgb(var(--color-line) / <alpha-value>)",
                accent: "rgb(var(--color-accent) / <alpha-value>)",
                "on-accent": "rgb(var(--color-on-accent) / <alpha-value>)",
                info: "rgb(var(--color-info) / <alpha-value>)",
                positive: "rgb(var(--color-positive) / <alpha-value>)",
                negative: "rgb(var(--color-negative) / <alpha-value>)",
                black: "#122c34",
                "lighter-black": "#595771",
                "hover-black": "#203a42",
                "darker-primary": "#000083",
                "gray-1": "#f3f4f8",
                "gray-2": "#e7e9ed",
                "gray-3": "#e5e5e5",
            },
            screens: { md: "1024px" },
            fontFamily: {
                sans: ["Rubik", "ui-sans-serif", "system-ui", "sans-serif"],
            },
        },
    },
    plugins: [daisyui],
    daisyui: {
        themes: [{
            light: {
                primary: "#1533ff",
                secondary: "#fcaf0b",
                error: "#fe4657",
                success: "#00c1a4",
            },
        }],
        logs: false,
    },
};
