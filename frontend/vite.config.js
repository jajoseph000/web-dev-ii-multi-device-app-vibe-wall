import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Forward /api requests to the Express backend, so the app also works
    // from a phone on the same Wi-Fi (npm run dev -- --host).
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
})
