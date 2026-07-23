import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    proxy: {
      '/webhook': {
        target: 'https://n8n.radityarakha.my.id',
        changeOrigin: true,
        secure: false,
      }
    }
  }
})
