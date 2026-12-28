import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  root: resolve(process.cwd(), "demo"),
  base: "./",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@linlike/mist-graphite": resolve(process.cwd(), "src/index.ts"),
    },
  },
  build: {
    outDir: resolve(process.cwd(), "demo-dist"),
    emptyOutDir: true,
  },
  server: {
    port: 4173,
  },
});
