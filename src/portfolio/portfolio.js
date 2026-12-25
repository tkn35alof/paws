// Portfolio template engine.
//
// The replica's pages are stored as static templates (public/portfolio-assets/
// templates/<page>.html) with `data-pf-key` attributes marking every editable
// element. A member's content (JSON in the portfolio_pages table) is applied to
// the template at render time, and the result is displayed inside an iframe so
// the replica's own CSS/JS runs unchanged and cannot clash with the PAWS app.

export const ASSET_BASE = '/portfolio-assets'

import { ICON_SPRITE } from './icons-sprite.js'
import { applyHiddenFields, applyLayout, finishParts, isVideo, markParts, PARTS_CSS, safeUrl } from './parts.js'

export const PAGES = [
  { key: 'home', label: 'Home' },
  { key: 'projects', label: 'Projects' },
  { key: 'services', label: 'Services' },
  { key: 'testimonials', label: 'Testimonials' },
  { key: 'about', label: 'About' },
  { key: 'contact', label: 'FAQs / Contact' },
]

/** Replace the text nodes of an element, preserving element children (icons). */
function setText(el, text) {
  const doc = el.ownerDocument
  let inserted = false
  for (const node of [...el.childNodes]) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (!inserted) {
        node.nodeValue = text
        inserted = true
      } else {
        el.removeChild(node)
      }
    }
  }
  if (!inserted) el.appendChild(doc.createTextNode(text))
}

/** Does this link carry its own label, rather than wrapping other parts of the card? */
export function linkHasOwnLabel(el) {
  return [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.nodeValue.trim())
}

/** An element that shows what an image or icon was changed to: a picture, a video or a drawing from the icon set. */
function setMedia(el, value) {
  const doc = el.ownerDocument
  const icon = /^[\w-]+$/.test(value.icon || '') ? value.icon : ''
  const src = safeUrl(value.src)
  if (value.none) { // deleted
    el.setAttribute('data-pf-none', '')
    if (el.tagName === 'IMG') el.removeAttribute('src')
    else el.replaceChildren()
    return
  }
  if (el.tagName === 'IMG') {
    if (isVideo(src)) {
      const v = doc.createElement('video')
      for (const a of el.attributes) if (/^(class|data-pf-)/.test(a.name)) v.setAttribute(a.name, a.value)
      v.setAttribute('src', src)
      for (const a of ['autoplay', 'muted', 'loop', 'playsinline']) v.setAttribute(a, '')
      if (value.alt) v.setAttribute('aria-label', value.alt)
      el.replaceWith(v)
      return
    }
    if (src || value.src === '') el.setAttribute('src', src)
    if (value.alt != null) el.setAttribute('alt', value.alt)
    return
  }
  if (icon) { el.innerHTML = `<use href="#${icon}"/>`; return }
  if (!src) return
  const img = doc.createElement('img')
  for (const a of ['class', 'data-pf-key', 'data-pf-type']) if (el.hasAttribute(a)) img.setAttribute(a, el.getAttribute(a))
  img.setAttribute('src', src)
  img.setAttribute('alt', value.alt || '')
  const w = parseInt(el.getAttribute('width'), 10), h = parseInt(el.getAttribute('height'), 10)
  img.setAttribute('style', `width:${w ? w + 'px' : '1.4em'};height:${h ? h + 'px' : '1.4em'};object-fit:contain`)
  el.replaceWith(img)
}

/** Put a member's content into a parsed template. */
export function applyContent(doc, content) {
  for (const el of doc.querySelectorAll('[data-pf-key]')) {
    const value = content[el.getAttribute('data-pf-key')]
    if (value == null) continue
    const type = el.getAttribute('data-pf-type')
    if (type === 'text') setText(el, String(value))
    else if (type === 'link') {
      if (value.label != null && linkHasOwnLabel(el)) setText(el, String(value.label))
      if (value.href != null) el.setAttribute('href', safeUrl(value.href))
    } else if (typeof value === 'object') setMedia(el, value)
  }
}

/** How often a portfolio was opened. PAWS HQ counts; until it answers, nothing is shown. */
export function showVisits(doc, n) {
  const el = doc?.querySelector('.rail__visits')
  if (el) el.textContent = n > 0 ? `${n.toLocaleString('en-US')} visit${n === 1 ? '' : 's'}` : ''
}
export async function fetchVisits(slug, add) {
  try {
    const r = await fetch(`/api/public/visits/${encodeURIComponent(slug)}`, { method: add ? 'POST' : 'GET' })
    return r.ok ? (await r.json()).visits : null
  } catch { return null }
}

/** Point the replica's internal page links at the PAWS portfolio routes. */
export function rewritePageLinks(doc, slug) {
  doc.querySelectorAll('a[href^="paws-member-portfolio-"]').forEach((a) => {
    const m = a.getAttribute('href').match(/^paws-member-portfolio-(\w+)\.html$/)
    if (m) a.setAttribute('href', `/portfolio/${slug}/${m[1]}`)
  })
}

/** The left rail (name, socials, nav, visits, copy) is identical on every page,
 *  but the content model stores a copy per page. These keys are shared: an edit
 *  on one page must be written back to all of them, or the rail drifts. */
export const isRailKey = (key) => key === 'img' || String(key).startsWith('rail__') // img is the photo above the menu

/** Wording and links that came with the template and were saved with members' pages. The template has its own now. */
const OLD_SAMPLES = new Set(['BrewedOps OS roster', 'The Brewed Method', 'BrewedOps is my company', 'https://www.facebook.com/BrewedOpsHL', 'https://github.com/brewed-ops', 'https://kape.tools', 'Kape Tools',
  'KapeAI', 'KapeSEO', 'KAPE Reel worker', 'Ken AI Bot', 'Kape AI knowledge search', 'The KAPE Web Framework', 'Brew.', 'Pour.',
  'HL Accelerator', 'Community moderator', 'Diskarte Digital', 'Business partner'])
export function withoutOldSamples(content) {
  return Object.fromEntries(Object.entries(content || {}).filter(([key, v]) => !OLD_SAMPLES.has(v) && !OLD_SAMPLES.has(v?.href) && !OLD_SAMPLES.has(String(v?.label).replace(/\s+/g, ' ').trim())
    && key !== 'rail__visits' && !(key === 'cgrid__submit-label' && v === 'Work in Progress')))
}

/** Build a page from its template and a member's content. `keep` leaves hidden parts in, for the editor's list. */
export function buildPageDocument({ template, content, slug, visits, keep = false }) {
  const doc = new DOMParser().parseFromString(template, 'text/html')
  const own = withoutOldSamples(content)
  doc.querySelectorAll('script').forEach((el) => el.remove()) // portfolio.js holds the working copies
  markParts(doc)
  keepMemberOnly(doc, slug)
  applyLayout(doc, own, keep)
  applyContent(doc, own)
  applyHiddenFields(doc, own)
  hideTemplatePhotos(doc)
  showVisits(doc, visits)
  finishParts(doc)
  rewritePageLinks(doc, slug)
  return doc
}

/** Pictures that came with the replica template. They belong to the template's
 *  original owner, so a member who has not uploaded their own sees initials
 *  instead. The element stays, so the editor can still put a
 *  real photo there. */
export const TEMPLATE_AVATAR = '/portfolio-assets/home/rail-avatar.webp'
export const TEMPLATE_INTRO_POSTER = '/portfolio-assets/intro/bo-intro-poster.webp'
export const TEMPLATE_TESTIMONIAL_DIR = '/portfolio-assets/testimonials/'

function initialsOf(name) {
  const words = String(name || '').trim().split(/\s+/).filter(Boolean)
  const letters = words.length > 1 ? words[0][0] + words[words.length - 1][0] : (words[0] || '?').slice(0, 2)
  return letters.toUpperCase()
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
}

function svgData(svg) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}

export function avatarPlaceholder(name) {
  const text = esc(initialsOf(name))
  return svgData(
    `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5a8a"/><stop offset="1" stop-color="#b8325c"/></linearGradient></defs>` +
    `<circle cx="120" cy="120" r="96" fill="url(#g)"/>` +
    `<text x="120" y="120" dy=".35em" text-anchor="middle" font-family="Space Grotesk,Segoe UI,sans-serif" font-size="76" font-weight="600" fill="#fff">${text}</text></svg>`,
  )
}

export function introPlaceholder(name) {
  const text = esc(initialsOf(name))
  const who = esc(String(name || '').trim())
  return svgData(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">` +
    `<defs><radialGradient id="g" cx=".3" cy=".2" r="1"><stop offset="0" stop-color="#ff5a8a" stop-opacity=".35"/><stop offset=".6" stop-color="#ff5a8a" stop-opacity="0"/></radialGradient></defs>` +
    `<rect width="600" height="900" fill="#17131a"/><rect width="600" height="900" fill="url(#g)"/>` +
    `<circle cx="300" cy="380" r="120" fill="#ff5a8a"/>` +
    `<text x="300" y="380" dy=".35em" text-anchor="middle" font-family="Space Grotesk,Segoe UI,sans-serif" font-size="96" font-weight="600" fill="#fff">${text}</text>` +
    `<text x="300" y="590" text-anchor="middle" font-family="Space Grotesk,Segoe UI,sans-serif" font-size="44" font-weight="600" fill="#f6f1f3">${who}</text></svg>`,
  )
}

export function hideTemplatePhotos(doc) {
  const nameEl = doc.querySelector('.rail__name')
  const name = nameEl ? nameEl.textContent : ''
  doc.querySelectorAll('.rail__avatar img').forEach((img) => {
    if ((img.getAttribute('src') || '') === TEMPLATE_AVATAR) {
      img.setAttribute('src', avatarPlaceholder(name))
      img.closest('.rail__avatar').classList.add('is-placeholder')
    }
  })
  // Testimonial covers and thumbnails: the template's are the original
  // owner's clients.
  const clientPh = svgData(
    `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">` +
    `<defs><radialGradient id="g" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#ff5a8a" stop-opacity=".3"/><stop offset="1" stop-color="#ff5a8a" stop-opacity="0"/></radialGradient></defs>` +
    `<rect width="720" height="1280" fill="#17131a"/><rect width="720" height="1280" fill="url(#g)"/>` +
    `<g font-family="IBM Plex Mono,Consolas,monospace" font-size="30" letter-spacing="6" fill="#f6f1f3" fill-opacity=".72" text-anchor="middle">` +
    `<text x="360" y="770">CLIENT VIDEO</text><text x="360" y="816">COMING SOON</text></g></svg>`,
  )
  doc.querySelectorAll('.tgrid__cover-img, .tgrid__pick-thumb img').forEach((img) => {
    if ((img.getAttribute('src') || '').startsWith(TEMPLATE_TESTIMONIAL_DIR)) {
      img.setAttribute('src', clientPh)
      const cover = img.closest('.tgrid__cover')
      if (cover) cover.classList.add('is-placeholder')
    }
  })
  doc.querySelectorAll('.intro-tile__poster').forEach((img) => {
    const gone = img.hasAttribute('data-pf-none')
    if (gone || (img.getAttribute('src') || '') === TEMPLATE_INTRO_POSTER) {
      if (!gone) img.setAttribute('src', introPlaceholder(name))
      const tile = img.closest('.intro-tile')
      if (tile && gone && !tile.hasAttribute('data-pf-video')) tile.setAttribute('data-pf-none', '') // no cover, no video: nothing to show
      else if (tile && !tile.hasAttribute('data-pf-video')) {
        tile.classList.add('is-placeholder')
        tile.setAttribute('data-pf-placeholder', 'intro')
        tile.setAttribute('aria-label', 'Intro video not added yet')
      }
    }
  })
}

/** Templates are shared by every member. An element marked
 *  data-pf-only="slug1,slug2" belongs to those members' portfolios only and is
 *  removed from everyone else's. */
export function keepMemberOnly(doc, slug) {
  doc.querySelectorAll('[data-pf-only]').forEach((el) => {
    const owners = el.getAttribute('data-pf-only').split(',').map((x) => x.trim())
    if (!owners.includes(slug)) el.remove()
  })
}

/** Wrap the body in a standalone document for the iframe. */
export function pageSrcdoc(doc, { title = 'Portfolio' } = {}) {
  const body = doc.body ? doc.body.innerHTML : ''
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=IBM+Plex+Sans:wght@300;400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="${ASSET_BASE}/portfolio.css">
<link rel="stylesheet" href="${ASSET_BASE}/paws-brand.css">
<style>
${PARTS_CSS}
</style>
</head>
<body>
${ICON_SPRITE}
${body}
<script src="${ASSET_BASE}/portfolio.js"></script>
<script src="${ASSET_BASE}/paws-interactions.js"></script>
<script>
/* The replica's internal nav links must drive the PAWS app, not navigate the
   iframe itself (which would nest a new SPA and shrink the preview). */
(function () {
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    if (document.body.classList.contains('paws-editing')) return;
    var href = a.getAttribute('href') || '';
    var isPortfolio = href === '/portfolio' || href.indexOf('/portfolio/') === 0;
    var isExternal = href.indexOf('//') === 0 || href.indexOf('http://') === 0 ||
      href.indexOf('https://') === 0 || href.indexOf('mailto:') === 0 ||
      href.indexOf('tel:') === 0;
    // Anything the PAWS app does not own is left to the browser.
    if (!isPortfolio && !isExternal) return;
    e.preventDefault();
    // External links open in a new tab: loading one inside the iframe either
    // renders nothing (many sites refuse to be framed) or nests a whole new
    // app inside the preview.
    if (isExternal) {
      try { window.open(href, '_blank', 'noopener,noreferrer'); } catch (err) {}
      return;
    }
    try {
      parent.postMessage({ type: 'paws:portfolio-nav', href: href }, '*');
    } catch (err) {}
  }, true);
})();
</script>
</body>
</html>`
}

/** Fetch a template from the static assets. */
const templateCache = new Map()
export async function fetchTemplate(page) {
  if (templateCache.has(page)) return templateCache.get(page)
  const res = await fetch(`${ASSET_BASE}/templates/${page}.html`)
  if (!res.ok) throw new Error(`Template not found: ${page}`)
  // The styles come from portfolio.css, so only the page itself is needed
  const all = await res.text(), text = all.slice(Math.max(0, all.indexOf('<body')))
  templateCache.set(page, text)
  return text
}

/** Fetch every page's template in the background, so moving between pages is instant. */
export function preloadPages() {
  return Promise.all(PAGES.map((p) => fetchTemplate(p.key).catch(() => '')))
}

/**
 * Saved page content, cached per member. Switching pages then never waits on
 * Supabase — the content is already in memory.
 */
const contentCache = new Map()
export function getCachedContent(memberId, pageKey) {
  return contentCache.get(`${memberId}:${pageKey}`)
}
export function setCachedContent(memberId, pageKey, content) {
  contentCache.set(`${memberId}:${pageKey}`, content)
}
export function warmContentCache(memberId, rows) {
  ;(rows || []).forEach((r) => setCachedContent(memberId, r.page_key, r.content || {}))
}
