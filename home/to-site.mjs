// Puts the built home page (/new) into the main site, with a copy of its source. Run: npm run to-site
import { cpSync, copyFileSync, mkdirSync, rmSync } from 'node:fs'
const site = new URL('../paws/', import.meta.url), here = new URL('./', import.meta.url)
const to = (p) => new URL(p, site), from = (p) => new URL(p, here)
rmSync(to('public/_astro/'), { recursive: true, force: true })
cpSync(from('dist/_astro/'), to('public/_astro/'), { recursive: true, filter: (f) => !/[\\/]Page\./.test(f) })
copyFileSync(from('dist/new/index.html'), to('public/index.html'))
copyFileSync(from('public/favicon.svg'), to('public/favicon.svg'))
rmSync(to('home/src/'), { recursive: true, force: true })
mkdirSync(to('home/'), { recursive: true })
cpSync(from('src/'), to('home/src/'), { recursive: true })
for (const f of ['package.json', 'package-lock.json', 'astro.config.mjs', 'to-site.mjs']) copyFileSync(from(f), to('home/' + f))
console.log('Home page and its source copied into the main site')
