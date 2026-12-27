import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  resolve: {
    alias: [
      {
        find: /^luma-kit-react$/,
        replacement: fileURLToPath(new URL('./packages/ui/src/index.ts', import.meta.url)),
      },
      {
        find: 'luma-kit-react/style.css',
        replacement: fileURLToPath(new URL('./packages/ui/src/style.css', import.meta.url)),
      },
    ],
  },
  test: {
    include: ['tests/**/*.test.{ts,tsx}'],
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    restoreMocks: true,
    testTimeout: 15000,
  },
})
