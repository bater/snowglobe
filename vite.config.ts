import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Served from the custom domain root (snowglobe.bater.app), so base is '/'.
export default defineConfig({
  base: '/',
  plugins: [vue()],
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
})
