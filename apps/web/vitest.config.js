import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    // No component tests yet. When adding them, add `jsdom` as a devDependency
    // and set this back to 'jsdom' (Vitest checks for it at startup).
    environment: 'node',
    setupFiles: ['./src/vitest.setup.js'],
    globals: true,
    // src/e2e holds Playwright specs (run with `playwright test`), not Vitest tests.
    exclude: ['**/node_modules/**', 'src/e2e/**'],
    passWithNoTests: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
