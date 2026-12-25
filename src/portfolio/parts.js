// What a portfolio page is made of: the parts a member can open, hide, move and add to.
//
// Everything is found in the page template itself. Each part gets an id
// (data-pf-item), and a member's choices are kept with the page's content:
//   layout.hidden  { id: 1 }          not shown
//   layout.pos     { id: 0, 1, 2… }   place among its neighbours
//   layout.added   [{ id, from, n }]  copies of a part; every key inside ends in ~n
// The side menu is on every page, so its choices sit under a shared rail__ key.

export const LAYOUT = '_layout'
export const RAIL_LAYOUT = 'rail__layout'

/** at: where it is · one: what to call it · fixed: can't be moved or added · keep: can't be hidden either */
const ITEMS = [
  // sections
  { at: '.rail', one: 'Side menu', fixed: 1, keep: 1 },
  { at: '.home__head', one: 'Headline', fixed: 1, keep: 1 },
  { at: '.home__glass--tools', one: 'Tools strip', fixed: 1 },
  { at: '.home__glass--showcase', one: 'Cards', fixed: 1 },
  { at: '.pgrid__head', one: 'Page heading', fixed: 1, keep: 1 },
  { at: '.pgrid__glass', one: 'Project cards', fixed: 1, keep: 1 },
  { at: '.sgrid__method', one: 'How I work', fixed: 1 },
  { at: '.sgrid__offers', one: 'Services', fixed: 1 },
  { at: '.sgrid__flow', one: 'Workflow example', fixed: 1 },
  { at: '.tgrid__reel', one: 'Client videos', fixed: 1 },
  { at: '.tgrid__ledger', one: 'Clients', fixed: 1 },
  { at: '.agrid__copy', one: 'About me', fixed: 1, keep: 1 },
  { at: '.agrid__portrait', one: 'Portrait', fixed: 1 },
  { at: '.cgrid__aside', one: 'Questions and contacts', fixed: 1, keep: 1 },
  { at: '.cgrid__panel', one: 'Message form', fixed: 1 },
  // inside the side menu
  { at: '.rail__avatar', one: 'Photo', fixed: 1 },
  { at: '.rail__at', one: 'Username', fixed: 1, group: 'Under your name' },
  { at: '.rail__visits', one: 'Visit count', fixed: 1 },
  { at: '.rail__socials > li', one: 'Social link' },
  { at: '.rail__nav li', one: 'Menu link', fixed: 1 },
  // cards
  { at: '.intro-tile', one: 'Intro video', fixed: 1 },
  { at: '.home__showcase .bento > .bento__card', one: 'Card', fixed: 1 },
  { at: '.bento--projects > .bento__card', one: 'Card', fixed: 1 },
  { at: '.bento__stack > .bento__card', one: 'Project' },
  { at: '.tools-marquee__item', one: 'Tool' },
  { at: '.bento__logo', one: 'Logo' },
  { at: '.bento__shot', one: 'Picture', media: 1 },
  { at: '.bento__photo', one: 'Picture', fixed: 1 },
  { at: '.bento__chip', one: 'Agent' },
  { at: '.bento__fw-tile', one: 'Logo', fixed: 1 },
  { at: '.bento__offer', one: 'Service' },
  { at: '.bento__review', one: 'Client' },
  { at: '.bento__doc-flow > i', one: 'Step' },
  { at: '.sgrid__stage', one: 'Step' },
  { at: '.sgrid__stage-chip', one: 'Tag' },
  { at: '.sgrid__service', one: 'Service' },
  { at: '.sgrid__bullet', one: 'Point' },
  { at: '.sgrid__flow-tool', one: 'Tool' },
  { at: '.autopilot__node', one: 'Step', fixed: 1, keep: 1 },
  { at: '.tgrid__pick', one: 'Video' },
  { at: '.tgrid__client', one: 'Client' },
  { at: '.tgrid__client-tag', one: 'Tag' },
  { at: '.agrid__cap', one: 'Skill' },
  { at: '.agrid__mark', one: 'Logo' },
  { at: '.agrid__cell', one: 'Detail' },
  { at: '.cgrid__faq', one: 'Question' },
  { at: '.cgrid__socials > li', one: 'Social link' },
]

/** Drawings and small headings the template has no key for. They get one here, so they can be changed too. */
const EXTRA = [
  ['.rail__social-icon', 'rail__social-icon', 'icon'],
  ['.rail__group', 'rail__group', 'text'],
  ['.bento__icon > svg', 'bento__icon', 'icon'],
  ['.bento__offer-tile > svg', 'bento__offer-tile', 'icon'],
  ['.bento__review-top > svg', 'bento__review-icon', 'icon'],
  ['.bento__chip > svg', 'bento__chip-icon', 'icon'],
  ['.sgrid__stage-icon > svg', 'sgrid__stage-icon', 'icon'],
  ['.sgrid__flow-tool > svg', 'sgrid__flow-icon', 'icon'],
  ['.autopilot__node-card > svg', 'autopilot__icon', 'icon'],
  ['.tgrid__client-mark > svg', 'tgrid__client-icon', 'icon'],
  ['.agrid__cell-mark > svg', 'agrid__cell-icon', 'icon'],
]

/** Moving strips hold every entry at least twice so they can loop. */
const TRACKS = '.tools-marquee__track, .bento__reel-track, .bento__chip-track, .bento__reviews-track'

/** Counted by place, never typed. */
const NUMBERS = '.sgrid__stage-ghost, .sgrid__service-index, .tgrid__client-ghost, .agrid__cap-index, .cgrid__step-index, .bento__offer-num'

/** Things a part has besides what is visible: a video, a page it opens, or its own pop-up list. */
const HIDDEN_FIELDS = [
  { at: '.intro-tile, .tgrid__pick', key: 'video', attr: 'data-pf-video' },
  { at: '.bento--projects > [data-id="plan"], .bento__stack > .bento__card', key: 'opens', attr: 'data-pf-href' },
  { at: '.bento--projects > [data-id="funnels"]', key: 'list', attr: 'data-pf-items', list: 'sites' },
  { at: '.bento--projects > [data-id="ai"]', key: 'list', attr: 'data-pf-items', list: 'agents' },
  { at: '.bento--projects > [data-id="apps"]', key: 'list', attr: 'data-pf-items', list: 'apps' },
]

const all = (root, at) => [...root.querySelectorAll(at)]
const pad = (n) => String(n).padStart(2, '0')
export const itemOf = (el) => el?.closest?.('[data-pf-item]') || null

/** Web, mail and phone links and our own pages. Anything else (javascript: …) is refused: these pages are public. */
export function safeUrl(url) {
  const u = String(url ?? '').trim()
  if (!u || /^(https?:\/\/|mailto:|tel:|#|\/(?!\/)|paws-member-portfolio-)/i.test(u)) return u
  if (/^[^\s@/:]+@[^\s@/:]+\.[a-z]+$/i.test(u)) return 'mailto:' + u
  return /^[\w-]+(\.[\w-]+)+([/?#].*)?$/.test(u) ? 'https://' + u : ''
}
export const isVideo = (src) => /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(src || '')

/** Give every part an id and reduce each moving strip to one of each entry. */
export function markParts(doc) {
  for (const track of all(doc, TRACKS)) {
    const seen = new Set(), kids = [...track.children]
    track.setAttribute('data-pf-fill', Math.ceil(kids.length / 2))
    for (const kid of kids) {
      const look = kid.outerHTML.replace(/ data-pf-key="[^"]*"/g, '')
      if (seen.has(look)) kid.remove()
      seen.add(look)
    }
  }
  for (const [at, name, type] of EXTRA) all(doc, at).forEach((el, i) => {
    if (el.hasAttribute('data-pf-key')) return
    el.setAttribute('data-pf-key', `${name}:${i}`)
    el.setAttribute('data-pf-type', type)
  })
  ITEMS.forEach((kind, k) => all(doc, kind.at).forEach((el) => {
    if (el.hasAttribute('data-pf-item')) return
    const key = el.getAttribute('data-pf-key') || el.querySelector('[data-pf-key]')?.getAttribute('data-pf-key')
    if (!key) return
    el.setAttribute('data-pf-item', `${kind.at.split(/[ >]+/).pop().replace(/^\./, '')}@${key}`)
    el.setAttribute('data-pf-kind', k)
  }))
}
export const kindOf = (el) => ITEMS[+el.getAttribute('data-pf-kind')] || {}

/** Order, copies and hidden parts. `keep` leaves hidden parts in, marked, for the editor's list. */
export function applyLayout(doc, content, keep) {
  const find = (id) => all(doc, '[data-pf-item]').find((el) => el.getAttribute('data-pf-item') === id)
  for (const layout of [content[RAIL_LAYOUT], content[LAYOUT]]) {
    if (!layout) continue
    for (const { id, from, n } of layout.added || []) {
      const src = find(from)
      if (!src || find(id)) continue
      const copy = src.cloneNode(true)
      copy.classList.remove('is-active', 'is-open')
      for (const el of [copy, ...all(copy, '*')]) for (const a of ['data-pf-key', 'data-pf-item', 'id', 'aria-controls', 'aria-labelledby']) {
        if (el.hasAttribute(a)) el.setAttribute(a, `${el.getAttribute(a)}~${n}`)
      }
      copy.removeAttribute('data-pf-only')
      src.after(copy)
    }
    const pos = layout.pos || {}, done = new Set()
    for (const el of all(doc, '[data-pf-item]')) {
      if (!(el.getAttribute('data-pf-item') in pos) || done.has(el.parentNode)) continue
      done.add(el.parentNode)
      const kids = [...el.parentNode.children].filter((c) => c.hasAttribute('data-pf-item'))
      const rank = new Map(kids.map((c, i) => [c, pos[c.getAttribute('data-pf-item')] ?? i]))
      const gaps = kids.map((c) => { const gap = doc.createComment(''); c.replaceWith(gap); return gap })
      ;[...kids].sort((a, b) => rank.get(a) - rank.get(b)).forEach((c, i) => gaps[i].replaceWith(c))
    }
    for (const id of Object.keys(layout.hidden || {})) {
      const el = find(id)
      if (el) keep ? el.setAttribute('data-pf-off', '') : el.remove()
    }
  }
}

/** Videos, pages that open and pop-up lists sit on the part itself. */
export function hiddenFields(el) {
  const id = el.getAttribute('data-pf-item')
  return HIDDEN_FIELDS.filter((f) => el.matches(f.at)).map((f) => ({ ...f, id: `${f.key}:${id}` }))
}
export function applyHiddenFields(doc, content) {
  for (const el of all(doc, '[data-pf-item]')) for (const f of hiddenFields(el)) {
    const v = content[f.id]
    if (f.key === 'list') { if (v?.length) el.setAttribute(f.attr, JSON.stringify(v)) }
    else if (safeUrl(v)) el.setAttribute(f.attr, safeUrl(v))
  }
}

/** After the content is in: numbers, the big client video and the loops. */
export function finishParts(doc) {
  // A deleted picture takes its empty frame with it
  for (const el of all(doc, '[data-pf-none]')) {
    let box = el
    for (let up = box.parentElement; up && !up.hasAttribute('data-pf-item') && up.children.length === 1 && !up.textContent.trim(); up = up.parentElement) box = up
    box.setAttribute('data-pf-none', '')
  }
  for (const box of new Set(all(doc, NUMBERS).map((el) => itemOf(el)?.parentNode))) {
    if (!box) continue
    const kids = [...box.children].filter((c) => !c.hasAttribute('data-pf-off') && c.querySelector(NUMBERS))
    box.setAttribute('data-n', kids.length)
    box.style.setProperty('--n', kids.length)
    kids.forEach((c, i) => {
      const el = c.querySelector(NUMBERS)
      el.textContent = pad(i + 1) + (el.matches('.sgrid__service-index') ? ` / ${pad(kids.length)}` : '')
    })
  }
  const picks = all(doc, '.tgrid__pick:not([data-pf-off])'), cover = doc.querySelector('.tgrid__cover')
  picks[0]?.parentNode.setAttribute('data-n', picks.length)
  picks.forEach((p, i) => { p.classList.toggle('is-active', !i); p.setAttribute('aria-pressed', String(!i)) })
  if (cover && picks[0]) {
    const say = (from) => picks[0].querySelector(from)?.textContent.trim() || ''
    const img = picks[0].querySelector('img'), kicker = cover.querySelector('.tgrid__cover-kicker'), sub = cover.querySelector('.tgrid__cover-sub')
    const big = cover.querySelector('img'), src = img?.getAttribute('src')
    if (big && src) big.setAttribute('src', src)
    else if (big && img) { big.removeAttribute('src'); big.setAttribute('data-pf-none', '') }
    if (kicker) kicker.textContent = say('.tgrid__pick-kicker')
    if (sub) sub.textContent = [say('.tgrid__pick-meta'), 'Tap to play'].filter(Boolean).join(' · ')
  }
  const names = all(doc, '.tools-marquee__item:not([data-pf-off]) .tools-marquee__label').map((el) => el.textContent)
  const list = doc.querySelector('.home__tools .sr-only')
  if (list) list.replaceChildren(...names.map((name) => Object.assign(doc.createElement('li'), { textContent: name })))

  for (const track of all(doc, TRACKS)) {
    const own = [...track.children].filter((c) => !c.hasAttribute('data-pf-off'))
    if (!own.length) continue
    const rounds = Math.max(1, Math.ceil(+track.getAttribute('data-pf-fill') / own.length)) * 2
    for (let r = 1; r < rounds; r++) for (const el of own) {
      const copy = el.cloneNode(true)
      copy.setAttribute('aria-hidden', 'true')
      for (const c of [copy, ...all(copy, '*')]) {
        if (c.hasAttribute('data-pf-key')) c.setAttribute('data-pf-twin', c.getAttribute('data-pf-key'))
        for (const a of ['data-pf-key', 'data-pf-item', 'id']) c.removeAttribute(a)
      }
      track.append(copy)
    }
  }
}

/** The template's grids are drawn for a set number of entries; this keeps them right for any number. */
export const PARTS_CSS = `
[data-pf-off],[data-pf-none],.rail__visits:empty{display:none!important}
.rail__visits:first-child:before{content:none}
.bento__shot video,.bento__photo video{display:block;width:100%;object-fit:cover;object-position:top;border-radius:7px}
.bento__shot video{aspect-ratio:16/9}.bento__shot--app video{aspect-ratio:4/3}.bento__photo video{height:100%}
.tgrid__clients[data-n]{grid-template-rows:repeat(var(--n),auto)}
.tgrid__picker[data-n="1"]{grid-template-columns:minmax(0,1fr)}
@media(min-width:1100px){
.bento--projects{grid-template-columns:repeat(4,minmax(0,1fr))}
.tgrid__clients[data-n="1"],.tgrid__clients[data-n="2"],.tgrid__clients[data-n="3"]{grid-template-rows:repeat(var(--n),minmax(0,1fr))}
.tgrid__clients{overflow-y:auto}
.tgrid__picker[data-n="3"]{grid-template-columns:repeat(3,minmax(0,1fr))}
.sgrid__services[data-n]{grid-template-columns:repeat(var(--n),minmax(0,1fr))}
.sgrid__services[data-n="6"]{grid-template-columns:repeat(3,minmax(0,1fr))}
.sgrid__services[data-n="7"],.sgrid__services[data-n="8"]{grid-template-columns:repeat(4,minmax(0,1fr))}
.sgrid__stages[data-n]{grid-template-columns:repeat(var(--n),minmax(0,1fr))}
}`
