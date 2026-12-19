import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (id.includes("/leaflet/")) return "leaflet";
            if (id.includes("recharts") || id.includes("d3-")) return "charts";
            if (id.includes("@mui") || id.includes("@emotion")) return "mui";
          }
        },
      },
    },
  },
  server: { strictPort: true, proxy: { "/api": "http://127.0.0.1:8080" } },
  test: { environment: "jsdom" },
});
