import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  base: '/bjcp-written-mock-exam/',
  plugins: [vue()],
  // The published content is bundled and every screen needs it, so one large chunk is expected.
  build: { chunkSizeWarningLimit: 1000 },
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
