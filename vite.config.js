import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  server: {
    port: 5174,
    strictPort: true,
    open: true,
  },
  build: {
    target: "es2020",
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks: {
          gsap: ["gsap"],
          lenis: ["lenis"],
          spline: ["@splinetool/viewer"],
        },
      },
    },
  },
});
