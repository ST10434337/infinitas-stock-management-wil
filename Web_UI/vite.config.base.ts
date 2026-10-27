import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

// Shared Vite config for the Web_UI app.
//
// This is the single source of truth, called from two places:
//   Web_UI/vite.config.ts   -> when running inside the workspace (cd Web_UI && npm run dev)
//   vite.config.ts (root)   -> so `npx vite build` works from the repo root
//
// Every path is anchored to the `appDir` argument rather than __dirname, because
// __dirname differs between those two callers. Reading it here would silently point
// the `@` alias and the asset resolver at the repo root instead of Web_UI.

function figmaAssetResolver(appDir: string) {
  return {
    name: 'figma-asset-resolver',
    resolveId(id: string) {
      if (id.startsWith('figma:asset/')) {
        const filename = id.replace('figma:asset/', '')
        return path.resolve(appDir, 'src/assets', filename)
      }
    },
  }
}

/** Build the Web_UI Vite config. `appDir` must be an absolute path to the Web_UI directory. */
export function webUiConfig(appDir: string) {
  return defineConfig({
    // Anchors index.html and module resolution to Web_UI no matter where vite is invoked from.
    root: appDir,

    plugins: [
      figmaAssetResolver(appDir),
      // The React and Tailwind plugins are both required for Make, even if
      // Tailwind is not being actively used – do not remove them
      react(),
      tailwindcss(),
    ],

    resolve: {
      // Hoisted PDF dependencies must use the web app's React, not the mobile copy.
      dedupe: ['react', 'react-dom'],
      alias: {
        // Alias @ to the src directory
        '@': path.resolve(appDir, 'src'),
      },
    },

    // Pre-bundle these for the dev server (from main's page-load fix).
    optimizeDeps: {
      include: ['react-router', 'sonner', 'lucide-react', '@ihms/barcode'],
    },

    // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
    assetsInclude: ['**/*.svg', '**/*.csv'],
  })
}
