export default defineNuxtConfig({
    modules: [
        "@nuxt/eslint",
        "@nuxt/image",
        "@pinia/nuxt",
        "@nuxtjs/tailwindcss",
        "@vueuse/nuxt",
        "nuxt-toast",
        "nuxt-svg-sprite-icon",
    ],

    srcDir: "app/",
    serverDir: "app/server",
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

    pinia: {
        storesDirs: ["./app/stores/**"],
    },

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
            rtl: true,
            timeout: 5000,
            position: "bottomCenter",
        },
    },

    runtimeConfig: {
        public: {
            environment: "development",
            siteUrl: "",
            shopBasePath: "",
        },
    },

    app: {
        head: {
            htmlAttrs: { lang: "fa", dir: "rtl" },
        },
    },
});
