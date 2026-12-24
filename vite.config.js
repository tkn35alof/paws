import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Booking, forms and their files come from PAWS HQ, as vercel.json does on the live site
  server: {
    port: 5173,
    proxy: Object.fromEntries(['/book', '/form', '/static/style.css', '/api/public'].map((p) => [p, { target: 'https://hq.getpawsops.com', changeOrigin: true }])),
  },
})
