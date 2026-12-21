import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
export default defineConfig(({ mode }) => ({
  resolve: {
    alias:
      mode === "baseline"
        ? {
            "./pages.lazy": "./pages.eager",
            "./HistoryOptimized": "./HistoryBaseline",
          }
        : undefined,
  },
  plugins: [react()],
  build: {
    manifest: true,
    outDir: mode === "baseline" ? "dist/baseline" : "dist/optimized",
    rollupOptions: {
      output: {
        onlyExplicitManualChunks: true,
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
}));
