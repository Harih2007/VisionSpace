import { realpathSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => ({
  root: realpathSync(process.cwd()),
  base: mode === "full" ? "/" : "./",
  plugins: [
    react(),
    {
      name: "local-model-ui",
      transformIndexHtml: {
        order: "pre",
        handler(html) {
          return mode === "full"
            ? html.replace("/src/showroom/main.jsx", "/src/main.jsx")
            : html;
        },
      },
    },
  ],
}));
