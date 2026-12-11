import daisyui from "daisyui";

/** @type {import("tailwindcss").Config} */
export default {
    theme: {
        extend: {
            colors: {
                black: "#122c34",
                "lighter-black": "#595771",
                "hover-black": "#203a42",
                "darker-primary": "#000083",
                "gray-1": "#f3f4f8",
                "gray-2": "#e7e9ed",
                "gray-3": "#e5e5e5",
            },
            screens: { md: "1024px" },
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
