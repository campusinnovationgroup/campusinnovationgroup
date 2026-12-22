import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
  resolve: {
    alias: {
      "@/config": path.resolve(import.meta.dirname, "./config"),
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
});
