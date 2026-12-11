export default defineNuxtConfig({
    modules: [
        "@nuxt/eslint",
        "@nuxt/image",
        "@nuxtjs/tailwindcss",
        "@vueuse/nuxt",
        "nuxt-svg-sprite-icon",
    ],

    srcDir: "app/",
    compatibilityDate: "2025-07-15",
    devtools: { enabled: true },
    devServer: { port: 3000 },

    tailwindcss: {
        cssPath: "~/assets/styles/main.css",
        viewer: false,
    },

    components: [
        "~/components/global",
        "~/components/common",
    ],

    image: {
        format: ["webp"],
        dir: "app/assets/images",
        domains: ["rickandmortyapi.com"],
    },

    svgSprite: {
        input: "./app/assets/icons",
        output: "./.nuxt/svg-sprites",
    },

    eslint: {
        config: { standalone: true },
    },

    app: {
        head: {
            htmlAttrs: { lang: "en", dir: "ltr" },
        },
    },
});
