import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  base: '/repo-lens/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
  },
})