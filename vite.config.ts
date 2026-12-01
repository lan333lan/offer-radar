import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  // 用相对路径 "./"：不管部署在根目录还是 /仓库名/ 子路径下都能正确加载资源。
  // 配合 HashRouter（见 src/App.tsx），GitHub Pages / Vercel / 自带域名都能直接用。
  base: "./",
  server: {
    port: 5173,
    open: false,
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    // 用 worker_threads 而不是子进程，启动更快
    pool: "threads",
  },
});
