import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  base: '/bjcp-written-mock-exam/',
  plugins: [vue()],
  // The published content is bundled and every screen needs it, so one large chunk is expected.
  build: { chunkSizeWarningLimit: 1000 },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.ts'],
  },
})
