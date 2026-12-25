// Puts the built home page (/new) into the main site, with a copy of its source. Run: npm run to-site
import { cpSync, copyFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { GROUPS, PARTS } from './src/data/text.js'
const site = new URL('../paws/', import.meta.url), here = new URL('./', import.meta.url)
const to = (p) => new URL(p, site), from = (p) => new URL(p, here)
rmSync(to('public/_astro/'), { recursive: true, force: true })
cpSync(from('dist/_astro/'), to('public/_astro/'), { recursive: true, filter: (f) => !/\.\w+$/.test(f) || /[\\/]new\./.test(f) })
mkdirSync(to('home/'), { recursive: true })
copyFileSync(from('dist/new/index.html'), to('home/page.html')) // with a marker for each text; the main site's build fills them in
writeFileSync(to('home/text.json'), JSON.stringify({ parts: PARTS, groups: GROUPS }, null, 1) + '\n')
rmSync(to('public/index.html'), { force: true })
cpSync(from('public/'), to('public/'), { recursive: true }) // icon, fonts and frame.css
rmSync(to('home/src/'), { recursive: true, force: true })
cpSync(from('src/'), to('home/src/'), { recursive: true })
cpSync(from('public/'), to('home/public/'), { recursive: true })
for (const f of ['package.json', 'package-lock.json', 'astro.config.mjs', 'to-site.mjs']) copyFileSync(from(f), to('home/' + f))
console.log('Home page and its source copied into the main site')
