import { defineConfig } from 'vitest/config'

// This file is load-bearing - do not delete it as redundant boilerplate.
//
// Vitest falls back to vite.config.* when no vitest.config.* exists. The repo-root
// vite.config.ts sets `root` to Web_UI (so `npx vite build` works from here), and
// Vitest would inherit that, look for tests under Web_UI, find none, and silently
// stop running the packages/barcode suites.
//
// Declaring this file makes Vitest use it INSTEAD of vite.config.ts, keeping the
// suite on its previous defaults: repo root, all **/*.test.ts outside node_modules.
export default defineConfig({
  test: {
    root: __dirname,
  },
})
