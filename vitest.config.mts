import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/testes/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    // No teste quem responde é o MSW de Node (src/testes/setup.ts), não o service worker.
    env: { NEXT_PUBLIC_API_URL: "http://localhost:3000/api/v1", NEXT_PUBLIC_API_MOCKING: "off" },
  },
});
