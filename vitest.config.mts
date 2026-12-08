import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    name: "unit",
    silent: "passed-only",
    include: ["src/**/__tests__/**/*.test.ts"],
    // Files share their worker's modules: a file that changes global state must restore it.
    isolate: false,
  },
})
