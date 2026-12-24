import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Booking, forms and their files come from PAWS HQ, as vercel.json does on the live site
const HQ = ['/book', '/form', '/static/style.css', '/api/public']

// On this computer: / is the ready-made home page and every other page is the app, as vercel.json does on the live site
const pages = {
  name: 'paws-pages',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const path = req.url.split('?')[0]
      if (path === '/' || path === '/index.html') {
        res.setHeader('Content-Type', 'text/html; charset=utf-8')
        return res.end(readFileSync('public/index.html'))
      }
      if (path === '/assets/member-menu.js') req.url = '/src/member-menu.js'
      else if (req.headers.accept?.includes('text/html') && !path.includes('.') && !HQ.some((p) => path.startsWith(p))) req.url = '/app.html'
      next()
    })
  },
}

export default defineConfig({
  plugins: [react(), pages],
  build: {
    rollupOptions: {
      input: { app: 'app.html', 'member-menu': 'src/member-menu.js' },
      preserveEntrySignatures: 'exports-only',
      // The home page asks for the member menu by this name
      output: { entryFileNames: (c) => (c.name === 'member-menu' ? 'assets/member-menu.js' : 'assets/[name]-[hash].js') },
    },
  },
  server: {
    port: 5173,
    proxy: Object.fromEntries(HQ.map((p) => [p, { target: 'https://hq.getpawsops.com', changeOrigin: true }])),
  },
})
