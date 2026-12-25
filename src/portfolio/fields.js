// What the side panel shows for a part of the page: its name, its fields and the parts inside it.
import { hiddenFields, itemOf, kindOf } from './parts.js'
import { linkHasOwnLabel } from './portfolio.js'

const LABELS = [
  ['.rail__avatar img', 'Photo'], ['.rail__name, .bento__review b, .tools-marquee__label, .tgrid__client-name', 'Name'], ['.rail__at', 'Username or short line'],
  ['.rail__copy', 'Copyright line'], ['.rail__group', 'Menu heading'], ['.rail__link, .rail__link--button', 'Menu text'], ['.home__line', 'Headline'],
  ['.home__cta, .cgrid__submit-label', 'Button text'], ['.home__lede, .pgrid__lede', 'Intro text'], ['.pgrid__title', 'Heading'],
  ['.intro-tile__poster, .tgrid__pick-thumb img', 'Cover picture'], ['.intro-tile__pill', 'Label'], ['.bento__review-role, .tgrid__client-role', 'Role'],
  ['.bento__review-work', 'Work'], ['.tgrid__pick-kicker', 'Title'], ['.tgrid__pick-meta', 'Length'], ['.tgrid__client-daily', 'What you do for them'],
  ['.sgrid__method-title > *, .cgrid__aside-title > *', 'Heading'], ['.agrid__lead b, .agrid__lead span', 'About you'], ['.agrid__note span', 'Your story'], ['.agrid__cell-title', 'Title'], ['.cgrid__faq-text', 'Question'], ['.cgrid__faq-a p', 'Answer'], ['.cgrid__mail span', 'Email shown'],
  ['.cgrid__label', 'Field name'], ['.cgrid__hint, .pgrid__hint', 'Note'], ['.autopilot__node strong', 'Step'], ['.autopilot__node span', 'When'],
  ['.agrid__portrait img', 'Portrait'], ['[class*="eyebrow"], [class*="kicker"]', 'Small heading'],
  ['[class*="desc"], [class*="body"], [class*="note"], [class*="meta"], [class$="-sub"], [class*="caption"]', 'Description'],
  ['[class*="title"], [class$="-label"]', 'Title'], ['.agrid__cell-mark img, .tgrid__client-mark img, .bento__review img, .bento__logo img, .agrid__mark img, .cgrid__social img', 'Logo'],
  ['svg, .tools-marquee__img', 'Icon'], ['img, video', 'Picture'], ['a', 'Link'],
]
const NEVER = '.sgrid__stage-ghost, .sgrid__service-index, .tgrid__client-ghost, .agrid__cap-index, .cgrid__step-index, .bento__offer-num, .tgrid__cover *, .sr-only *'
const LIST_LABELS = { sites: 'Pages in the pop-up', agents: 'Agents in the pop-up', apps: 'Apps in the pop-up' }
export const LISTS = {
  sites: { one: 'page', cols: [['img', 'Picture or video', 'media'], ['name', 'Name'], ['kind', 'Kind, like Website or Funnel'], ['url', 'Link', 'url']] },
  agents: { one: 'agent', cols: [['name', 'Name'], ['what', 'What it does', 'long'], ['tools', 'Tools, with commas between'], ['status', 'Status, like Live']] },
  apps: { one: 'app', cols: [['img', 'Picture or video', 'media'], ['name', 'Name'], ['tagline', 'Short line'], ['desc', 'Description', 'long'], ['url', 'Link', 'url']] },
}

const inside = (root, at) => [...root.querySelectorAll(at)]
export const idOf = (el) => el.getAttribute('data-pf-item')
export const findItem = (doc, id) => inside(doc, '[data-pf-item]').find((el) => idOf(el) === id) || null
export const itemWithKey = (doc, key) => itemOf(inside(doc, '[data-pf-key]').find((el) => el.getAttribute('data-pf-key') === key))
export const parentItem = (el) => itemOf(el.parentElement)
export const siblings = (el) => [...el.parentNode.children].filter((c) => c.hasAttribute('data-pf-item'))
export const isOff = (el) => el.hasAttribute('data-pf-off')
export const pictureOf = (el) => { const m = [el, ...inside(el, 'img, video')].find((x) => /^(IMG|VIDEO)$/.test(x.nodeName)); return m?.getAttribute('src') || '' }
export const drawingOf = (el) => el.hasAttribute('data-pf-none') ? '' : (el.nodeName.toLowerCase() === 'svg' ? el : el.querySelector('svg'))?.outerHTML || ''

const wording = (el) => (el.nodeName === 'A' ? [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join('') : el.textContent).replace(/\s+/g, ' ').trim()

export function fieldsOf(node) {
  const own = [node, ...inside(node, '[data-pf-key]')].filter((el) => el.hasAttribute('data-pf-key') && itemOf(el) === node && !el.matches(NEVER))
  const fields = own.map((el) => {
    const key = el.getAttribute('data-pf-key'), type = el.getAttribute('data-pf-type')
    const label = LABELS.find(([at]) => el.matches(at))?.[1] || 'Text'
    if (type === 'text') { const value = wording(el); return { key, type, label, value, long: value.length > 48 || /Description|Answer|About|Intro|story/.test(label) } }
    if (type === 'link') return { key, type, label: el.matches('.bento__card') ? 'Card link' : label, value: { label: linkHasOwnLabel(el) ? wording(el) : null, href: el.getAttribute('href') || '' }, inner: el.matches('.rail__link, .bento__card') }
    if (type === 'count') return { key, type, label, value: el.textContent }
    const big = el.closest('.bento__shot, .bento__photo'), plain = el.closest('.rail__avatar, .agrid__portrait, .intro-tile, .tgrid__pick')
    return { key, type: 'media', label, kinds: big ? ['image', 'video'] : ['image'], icons: !big && !plain, src: pictureOf(el), drawing: drawingOf(el), alt: el.getAttribute('alt') ?? el.getAttribute('aria-label') ?? '', drawn: el.nodeName.toLowerCase() === 'svg',
      whole: own.length === 1 && !kindOf(node).keep, // the part is nothing but this picture
      stuck: !!el.closest('a, button') && !el.closest('a, button').textContent.trim() && own.length > 1 } // the icon of an icon button
  }).filter((f) => !(f.type === 'link' && f.inner && f.value.label == null))
  for (const f of hiddenFields(node)) fields.push({ key: f.id, type: f.key, label: f.key === 'video' ? 'Video' : f.key === 'opens' ? 'Page it opens' : LIST_LABELS[f.list], list: f.list, value: node.getAttribute(f.attr) || '' })
  return fields
}

/** The parts right inside this one (or right on the page), grouped by the box they sit in. */
export function groupsOf(root, node) {
  const boxes = new Map()
  for (const el of inside(node || root, '[data-pf-item]')) {
    if (parentItem(el) !== node) continue
    if (!boxes.has(el.parentNode)) boxes.set(el.parentNode, [])
    boxes.get(el.parentNode).push(el)
  }
  return [...boxes.values()]
}

export function titleOf(el) {
  const kind = kindOf(el)
  if (!parentItem(el) || el.matches('.rail__visits')) return kind.one
  const words = inside(el, '[data-pf-key]').filter((x) => itemOf(x) === el && !x.matches(NEVER) && /text|link/.test(x.getAttribute('data-pf-type')))
  const best = words.find((x) => x.matches('[class*="title"], [class*="name"], [class*="label"], [class$="-text"], b, strong')) || words[0]
  const say = (best && wording(best)) || (el.hasAttribute('data-pf-key') && el.getAttribute('data-pf-type') !== 'image' && wording(el))
  if (say) return say
  const link = el.querySelector('a[href]')?.getAttribute('href') || ''
  const site = link.match(/^https?:\/\/(?:www\.)?([^/.]+)/)
  if (!site && kind.fixed && siblings(el).filter((x) => kindOf(x) === kind).length === 1) return kind.one
  return site ? site[1][0].toUpperCase() + site[1].slice(1) : `${kind.one} ${siblings(el).indexOf(el) + 1}`
}
