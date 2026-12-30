import react from "@vitejs/plugin-react"
import { VitePWA } from "vite-plugin-pwa"
import { defineConfig } from "vitest/config"
import { brand } from "./src/config/brand.ts"

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // A versão nova espera a pessoa aceitar. O registro fica em src/app/updates.ts.
      registerType: "prompt",
      injectRegister: false,
      // Quem guarda os ícones do aplicativo instalado é o sistema. Aqui seriam 300 KB à toa.
      includeManifestIcons: false,
      manifest: {
        id: "/",
        name: brand.name,
        short_name: brand.name,
        description: brand.description,
        lang: "pt-BR",
        start_url: "/",
        display: "standalone",
        theme_color: "#a50d15",
        background_color: "#c4121a",
        categories: ["sports", "fitness", "music"],
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
          {
            src: "/icon-maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
        shortcuts: [
          { name: "Treinar", url: "/treinar" },
          { name: "Meus combos", url: "/combos" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,woff2}"],
        navigateFallback: "index.html",
        // Sem assumir a página da primeira visita, a versão nova não teria quem a segurasse:
        // entraria na hora, sem perguntar.
        clientsClaim: true,
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  test: {
    include: ["src/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["src/domain/**/*.ts"],
      exclude: ["**/*.test-util.ts"],
      thresholds: { lines: 90, functions: 90, branches: 90, statements: 90 },
    },
  },
})
