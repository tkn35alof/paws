import { defineConfig } from 'astro/config'

// Booking, forms and their files come from PAWS HQ, the way vercel.json does it on the live site
const hq = { target: 'https://hq.getpawsops.com', changeOrigin: true }

export default defineConfig({
  site: 'https://getpawsops.com',
  server: { port: 4321 },
  devToolbar: { enabled: false },
  vite: { server: { strictPort: true, proxy: { '/book': hq, '/form': hq, '/static/style.css': hq, '/api/public': hq } } },
})
