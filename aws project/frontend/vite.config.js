import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: false,
    host: "127.0.0.1",
    proxy: {
      // Only used in local development (npm run dev).
      // In production, axios uses VITE_API_URL directly — no proxy needed.
      "/api": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
  build: {
    outDir: "dist",
    sourcemap: false,
    cssCodeSplit: false,
    modulePreload: false,
  },
  optimizeDeps: {
    include: ["react", "react-dom", "react-router-dom", "axios", "recharts"],
  },
});
