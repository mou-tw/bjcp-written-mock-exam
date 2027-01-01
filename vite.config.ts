import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  base: '/bjcp-written-mock-exam/',
  plugins: [vue()],
  // One chunk of about 1,440 kB is expected: about 570 kB is the published content, which the
  // screens need at once, and about 400 kB is PrimeVue's DataTable with all it imports.
  build: { chunkSizeWarningLimit: 1500 },
  preview: {
    host: '127.0.0.1',
    // Set PREVIEW_PORT to run browser tests in several worktrees at once.
    port: Number(process.env.PREVIEW_PORT ?? 4173),
    strictPort: true,
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.ts'],
  },
})
