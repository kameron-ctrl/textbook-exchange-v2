import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // During development, send any request that starts with /api to the Express server.
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
})
