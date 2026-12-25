// The page inside the editor. It is built once; after that only what changed is replaced, so it never blinks.

const nameOf = (n) => (n.nodeType === 1 ? n.getAttribute('data-pf-item') || `${n.nodeName}.${n.getAttribute('class') || ''}` : '#')
function names(list) {
  const seen = {}
  return list.map((n) => { const k = nameOf(n); seen[k] = (seen[k] || 0) + 1; return `${k}|${seen[k]}` })
}
function bring(live, node) {
  const el = live.ownerDocument.importNode(node, true)
  if (el.nodeType === 1) for (const v of [el, ...el.querySelectorAll('video')]) if (v.nodeName === 'VIDEO') { v.muted = true }
  return el
}

/** Make `live` look like `next`. `last` is what it was built from. Returns the node now in its place. */
export function patch(live, last, next) {
  if (last.isEqualNode(next)) return live
  if (last.nodeType !== 1) {
    if (last.nodeType === next.nodeType && live.nodeType === last.nodeType) { live.nodeValue = next.nodeValue; return live }
  }
  if (last.nodeName !== next.nodeName || live.nodeName !== last.nodeName) {
    const el = bring(live, next)
    live.replaceWith(el)
    return el
  }
  for (const { name, value } of next.attributes) if (last.getAttribute(name) !== value) live.setAttribute(name, value)
  for (const { name } of last.attributes) if (!next.hasAttribute(name)) live.removeAttribute(name)
  const now = [...live.childNodes], was = [...last.childNodes], then = [...next.childNodes]
  if (now.length !== was.length) { live.replaceChildren(...then.map((n) => bring(live, n))); return live }
  const a = names(was), b = names(then)
  if (a.join() === b.join()) { then.forEach((n, i) => patch(now[i], was[i], n)); return live }
  live.replaceChildren(...then.map((n, i) => { const j = a.indexOf(b[i]); return j < 0 ? bring(live, n) : patch(now[j], was[j], n) }))
  return live
}
