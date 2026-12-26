// Fills the site with the wording, projects and testimonials published in HQ (Website). It happens when the site is
// built, so visitors never wait for HQ. If HQ can't be reached the build stops and the site that's live stays as it is:
// carrying on would quietly put the original wording back.
import { readFileSync } from 'node:fs'
import { PAGES } from './pages.js'
import { section } from '../public/sections.js'

const SOURCE = process.env.SITE_TEXT_URL || 'https://hq.getpawsops.com/api/public/site' // "none": only the original wording
const NOTHING = { version: 0, text: {}, projects: [], testimonials: [], people: [], sections: [], hidden: [], order: [] }
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const picture = (src) => (/^img:[\w-]+$/.test(src || '') ? `/p/img/${src.slice(4)}` : '')

export const schema = () => [{ key: 'home', name: 'Home', path: '/', edit: '/edit-home.html', ...JSON.parse(readFileSync('home/text.json', 'utf8')) }, ...PAGES]

export async function published(url = SOURCE, tries = 3) {
  if (url === 'none') return NOTHING
  for (let n = 1; ; n++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(10000) })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      const d = await r.json()
      if (typeof d.version !== 'number' || !d.text || !Array.isArray(d.projects) || !Array.isArray(d.testimonials)) throw new Error('unexpected answer')
      return { ...NOTHING, ...d }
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

function quotes(list, title, editing) {
  if (!list.length && !editing) return ''
  return `<section class="inner block said"${list.length ? '' : ' hidden'}><h2>${title}</h2><div class="quotes">${list.map((x) => `<figure><blockquote>${esc(x.text)}</blockquote><figcaption>${esc([x.name, x.role].filter(Boolean).join(', '))}</figcaption></figure>`).join('')}</div></section>`
}

const initials = (name) => name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
/** Keep in step with src/components/People.jsx and public/edit.js */
function people(list, editing) {
  if (!list.length && !editing) return ''
  return `<ul class="people"${list.length ? '' : ' hidden'}>${list.map((x) => `<li>${picture(x.image) ? `<img class="photo" src="${picture(x.image)}" alt="" loading="lazy">` : `<span class="photo" aria-hidden="true">${esc(initials(x.name))}</span>`}<h3>${esc(x.name)}</h3><p class="role">${esc(x.role)}</p>${x.text ? `<p>${esc(x.text)}</p>` : ''}${x.portfolio ? `<p><a href="/portfolio/${encodeURIComponent(x.portfolio)}">See portfolio</a></p>` : ''}</li>`).join('')}</ul>`
}

/** The parts of the page in the chosen order, without the hidden ones (and without the links to them) */
export function arrange(html, hidden, order) {
  html = html.replace(/<!--parts-->([\s\S]*)<!--\/parts-->/, (_, inside) => {
    const found = [...inside.matchAll(/<!--part:(\w+)-->[\s\S]*?<!--\/part:\1-->/g)].map((m) => [m[1], m[0]])
    const place = (k) => { const i = order.indexOf(k); return i < 0 ? 99 : i }
    return found.sort((a, b) => place(a[0]) - place(b[0])).map((x) => x[1]).join('\n')
  })
  for (const k of hidden) html = html.replaceAll(new RegExp(`<!--part:${k}-->[\\s\\S]*?<!--/part:${k}-->`, 'g'), '')
  return html
}

/** The home page with its markers replaced; every text is escaped */
export function fillHome(html, all, data) {
  const need = (k) => { if (!(k in all)) throw new Error(`The home page asks for a text that doesn't exist: ${k}`); return all[k] }
  const own = Object.fromEntries((data.sections || []).map((x) => [x.id, section(x)]))
  html = html.replace('<!--/parts-->', () => Object.keys(own).map((k) => `<!--part:${k}-->%%own:${k}%%<!--/part:${k}-->`).join('') + '<!--/parts-->')
  return arrange(html, data.hidden, data.order).replace(/<!--\/?parts?(:\w+)?-->/g, '')
    .replace('%%testimonials%%', () => quotes(data.testimonials, esc(need('home.said.title'))))
    .replace('%%people%%', () => people(data.people))
    .replace(/%%w:([\w.]+)%%/g, (_, k) => need(k).split(/[ \n]+/).map((w, i) => `<span class="w" style="--i:${i}">${esc(w)}</span> `).join(''))
    .replace(/%%([\w.]+)%%/g, (_, k) => esc(need(k)))
    .replace(/%%own:(\w+)%%/g, (_, k) => own[k]) // last, so nothing written there is read as a marker
}

/** The same page for the editor in HQ: every text and part can be found again (public/edit.js), nothing plays or loads */
export function editHome(html, all, hq) {
  const body = html.indexOf('<body')
  const text = (k) => { if (!(k in all)) throw new Error(`Unknown text: ${k}`); return esc(all[k]) }
  const head = html.slice(0, body).replace(/%%([\w.]+)%%/g, (_, k) => text(k)).replace(/<script>[\s\S]*?<\/script>/, '').replace(/<script[^>]*chat\.js[^>]*><\/script>/, '')
    .replace('</head>', `<meta name="robots" content="noindex"><script src="/edit.js" data-hq="${esc(hq)}"></script></head>`)
  const rest = html.slice(body)
    .replace('%%testimonials%%', () => quotes([], '%%home.said.title%%', true)).replace('%%people%%', () => people([], true))
    .replace(/<!--part:(\w+)-->/g, '<x-part k="$1">').replace(/<!--\/part:\w+-->/g, '</x-part>').replace('<!--parts-->', '<x-parts>').replace('<!--/parts-->', '</x-parts>')
    .replace(/<[^>]+>|%%(w:)?([\w.]+)%%/g, (m, w, k) => (k ? `<x-t k="${k}"${w ? ' words' : ''}>${text(k)}</x-t>` : m.replace(/%%([\w.]+)%%/g, (_, a) => text(a))))
  return head + rest
}

export function siteText() {
  const ID = 'virtual:site-text'
  let data = NOTHING, building = false, hq = ''
  const pages = schema()
  const home = () => fillHome(readFileSync('home/page.html', 'utf8'), texts(schema(), data.text), data)
  const edit = () => editHome(readFileSync('home/page.html', 'utf8'), texts(schema(), data.text), hq)
  return {
    name: 'site-text',
    async configResolved(c) {
      building = c.command === 'build'
      hq = (c.env.VITE_JOBOPS_URL || 'https://hq.getpawsops.com').replace(/\/$/, '')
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
      return `const TEXT = ${JSON.stringify(app)}
const picture = (s) => /^img:[\\w-]+$/.test(s || '') ? '/p/img/' + s.slice(4) : ''
const project = (p) => ({ title: p.title, summary: p.text, by: p.by, image: picture(p.image), alt: p.alt })
const person = (p) => ({ ...p, image: picture(p.image) })
export let PROJECTS = ${JSON.stringify(data.projects)}.map(project)
export let PEOPLE = ${JSON.stringify(data.people)}.map(person)
export let HIDDEN = ${JSON.stringify(data.hidden)}
let show = (key, text) => text
export const t = (key) => show(key, TEXT[key])
export const HQ = ${JSON.stringify(hq)}
// Inside HQ's editor: the draft in place of what's published (src/main.jsx)
export function useDraft(d, as) { PROJECTS = d.projects.map(project); PEOPLE = d.people.map(person); HIDDEN = d.hidden; show = (key, text) => as(key, d.text[key] ?? text) }`
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = req.url.split('?')[0]
        if (path === '/site-text.json') { res.setHeader('Content-Type', 'application/json'); return res.end(JSON.stringify({ version: data.version, sections: true, pages: schema() })) }
        if (!['/', '/index.html', '/edit-home.html'].includes(path)) return next()
        res.setHeader('Content-Type', 'text/html; charset=utf-8')
        res.end(path === '/edit-home.html' ? edit() : home())
      })
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'index.html', source: home() })
      this.emitFile({ type: 'asset', fileName: 'edit-home.html', source: edit() })
      // HQ reads this to know which texts exist and which version is live
      this.emitFile({ type: 'asset', fileName: 'site-text.json', source: JSON.stringify({ version: data.version, sections: true, pages }) })
    },
  }
}
