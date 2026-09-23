import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    root: __dirname,
    projects: [
      {
        test: {
          name: 'packages',
          include: ['packages/**/*.test.ts'],
          exclude: ['**/node_modules/**'],
        },
      },
      './Web_UI/vitest.config.ts',
    ],
  },
})
