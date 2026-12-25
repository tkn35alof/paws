// Fills the site with the wording, projects and testimonials published in HQ (Website). It happens when the site is
// built, so visitors never wait for HQ. If HQ can't be reached the build stops and the site that's live stays as it is:
// carrying on would quietly put the original wording back.
import { readFileSync } from 'node:fs'
import { PAGES } from './pages.js'

const SOURCE = process.env.SITE_TEXT_URL || 'https://hq.getpawsops.com/api/public/site' // "none": only the original wording
const NOTHING = { version: 0, text: {}, projects: [], testimonials: [] }
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const picture = (src) => (/^img:[\w-]+$/.test(src || '') ? `/p/img/${src.slice(4)}` : '')

export const schema = () => [{ key: 'home', name: 'Home', path: '/', groups: JSON.parse(readFileSync('home/text.json', 'utf8')) }, ...PAGES]

export async function published(url = SOURCE, tries = 3) {
  if (url === 'none') return NOTHING
  for (let n = 1; ; n++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(10000) })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      const d = await r.json()
      if (typeof d.version !== 'number' || !d.text || !Array.isArray(d.projects) || !Array.isArray(d.testimonials)) throw new Error('unexpected answer')
      return d
    } catch (e) {
      if (n >= tries) throw new Error(`Couldn't get the published wording from HQ (${e.message})`)
      await new Promise((ok) => setTimeout(ok, n * 2000))
    }
  }
}

/** Every text by its key: what was published, else the original */
export function texts(pages, text) {
  const all = {}
  for (const p of pages) for (const g of p.groups) for (const f of g.fields) all[f.key] = (typeof text[f.key] === 'string' && text[f.key].trim()) || f.text
  return all
}

function quotes(list, title) {
  if (!list.length) return ''
  return `<section class="inner block said"><h2>${esc(title)}</h2><div class="quotes">${list.map((x) => `<figure><blockquote>${esc(x.text)}</blockquote><figcaption>${esc([x.name, x.role].filter(Boolean).join(', '))}</figcaption></figure>`).join('')}</div></section>`
}

/** The home page with its markers replaced; every text is escaped */
export function fillHome(html, all, testimonials) {
  const need = (k) => { if (!(k in all)) throw new Error(`The home page asks for a text that doesn't exist: ${k}`); return all[k] }
  return html
    .replace('%%testimonials%%', () => quotes(testimonials, need('home.said.title')))
    .replace(/%%w:([\w.]+)%%/g, (_, k) => need(k).split(/\s+/).map((w, i) => `<span class="w" style="--i:${i}">${esc(w)}</span> `).join(''))
    .replace(/%%([\w.]+)%%/g, (_, k) => esc(need(k)))
}

export function siteText() {
  const ID = 'virtual:site-text'
  let data = NOTHING, building = false
  const pages = schema()
  const home = () => fillHome(readFileSync('home/page.html', 'utf8'), texts(schema(), data.text), data.testimonials)
  return {
    name: 'site-text',
    async configResolved(c) {
      building = c.command === 'build'
      try { data = await published(SOURCE, building ? 3 : 1) } catch (e) {
        if (building) throw e
        c.logger.warn(`${e.message}. Showing the original wording.`)
      }
    },
    resolveId: (id) => (id === ID ? '\0' + ID : null),
    load(id) {
      if (id !== '\0' + ID) return null
      const all = texts(pages, data.text)
      const app = Object.fromEntries(Object.entries(all).filter(([k]) => !k.startsWith('home.') || k.startsWith('home.foot.')))
      const projects = data.projects.map((p) => ({ title: p.title, summary: p.text, by: p.by, image: picture(p.image), alt: p.alt }))
      return `export const TEXT = ${JSON.stringify(app)}\nexport const PROJECTS = ${JSON.stringify(projects)}\nexport const t = (key) => TEXT[key]`
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = req.url.split('?')[0]
        if (path !== '/' && path !== '/index.html') return next()
        res.setHeader('Content-Type', 'text/html; charset=utf-8')
        res.end(home())
      })
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'index.html', source: home() })
      // HQ reads this to know which texts exist and which version is live
      this.emitFile({ type: 'asset', fileName: 'site-text.json', source: JSON.stringify({ version: data.version, pages }) })
    },
  }
}
