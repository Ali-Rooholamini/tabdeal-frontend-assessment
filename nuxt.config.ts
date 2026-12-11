export default defineNuxtConfig({
    modules: [
        "@nuxt/eslint",
        "@nuxt/image",
        "@nuxtjs/tailwindcss",
        "@vueuse/nuxt",
        "nuxt-toast",
        "nuxt-svg-sprite-icon",
    ],

    srcDir: "app/",
    compatibilityDate: "2025-07-15",
    devtools: { enabled: true },
    devServer: { port: 3000 },

    css: ["~/assets/styles/custom.css"],
    tailwindcss: {
        cssPath: "~/assets/styles/main.css",
        viewer: false,
    },

    components: [
        "~/components/global",
        "~/components/common",
        "~/components/template",
    ],

    image: {
        format: ["webp"],
        dir: "app/assets/images",
    },

    svgSprite: {
        input: "./app/assets/icons",
        output: "./.nuxt/svg-sprites",
    },

    eslint: {
        config: { standalone: true },
    },

    toast: {
        settings: {
            rtl: false,
            timeout: 5000,
            position: "bottomCenter",
        },
    },

    app: {
        head: {
            htmlAttrs: { lang: "en", dir: "ltr" },
        },
    },
});
