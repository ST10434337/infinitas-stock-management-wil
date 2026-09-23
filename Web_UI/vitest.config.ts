import path from 'path'
import { defineConfig, mergeConfig } from 'vitest/config'
import { webUiConfig } from './vite.config.base'

export default mergeConfig(
  webUiConfig(path.resolve(__dirname)),
  defineConfig({
    // Web_UI has its own React 18 while the repo root has React 19. Force one copy,
    // and inline Testing Library so it resolves react-dom through Vite (from Web_UI).
    resolve: {
      alias: [
        // ESM builds, so their react/react-dom imports go through the aliases below
        // (the default CJS builds require() the root's React 19 directly).
        {
          find: /^@testing-library\/react$/,
          replacement: path.resolve(
            __dirname,
            '../node_modules/@testing-library/react/dist/@testing-library/react.esm.js',
          ),
        },
        {
          find: /^react-router$/,
          replacement: path.resolve(__dirname, '../node_modules/react-router/dist/development/index.mjs'),
        },
        { find: /^react(\/.*)?$/, replacement: path.resolve(__dirname, 'node_modules/react') + '$1' },
        {
          find: /^react-dom(\/.*)?$/,
          replacement: path.resolve(__dirname, 'node_modules/react-dom') + '$1',
        },
      ],
    },
    test: {
      // Root-installed libraries that import React must go through Vite too, or Node
      // resolves their "react" import to the root's React 19 ("Invalid hook call").
      server: {
        deps: { inline: ['@testing-library/react', '@tanstack/react-query', 'react-router'] },
      },
      name: 'web',
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./test/setup.ts'],
      include: ['{src,test}/**/*.{test,spec}.{ts,tsx,js,jsx}'],
      css: false,
    },
  }),
)