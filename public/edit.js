// Loaded only inside PAWS HQ's website editor: shows the draft on the page and says which text was clicked. It listens to HQ
// alone, only ever writes plain text, and saves nothing itself.
(() => {
  const HQ = document.currentScript.dataset.hq
  if (self === top || !HQ) return
  const tell = (m) => parent.postMessage({ paws: 'edit', ...m }, HQ)
  const all = (s, el = document) => [...el.querySelectorAll(s)]
  const make = (tag, cls, text) => { const el = document.createElement(tag); if (cls) el.className = cls; if (text) el.textContent = text; return el }
  const picture = (s) => (/^img:[\w-]+$/.test(s || '') ? '/p/img/' + s.slice(4) : '')
  let first, picked = ''
  window.pawsDraft = new Promise((ok) => { first = ok })

  function put(key, text) {
    for (const el of all(`x-t[k="${CSS.escape(key)}"]`)) {
      if (el.hasAttribute('words')) el.replaceChildren(...text.split(/\s+/).flatMap((w, i) => { const s = make('span', 'w', w); s.style.setProperty('--i', i); return [s, ' '] }))
      else if (el.textContent !== text) el.textContent = text
    }
  }
  function lists(d) { // the home page's testimonials and people; the other pages draw their own
    const said = document.querySelector('.said'), team = document.querySelector('x-part .people')
    if (said) {
      said.hidden = !d.testimonials.length
      said.querySelector('.quotes').replaceChildren(...d.testimonials.map((x) => { const f = make('figure'); f.append(make('blockquote', '', x.text), make('figcaption', '', [x.name, x.role].filter(Boolean).join(', '))); return f }))
    }
    if (team) {
      team.hidden = !d.people.length
      team.replaceChildren(...d.people.map((x) => {
        const li = make('li'), src = picture(x.image), face = src ? Object.assign(make('img', 'photo'), { src, alt: '' }) : make('span', 'photo', x.name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase())
        li.append(face, make('h3', '', x.name), make('p', 'role', x.role))
        if (x.text) li.append(make('p', '', x.text))
        if (x.portfolio) { const p = make('p'); p.append(make('a', '', 'See portfolio')); p.firstChild.href = '/portfolio/' + encodeURIComponent(x.portfolio); li.append(p) }
        return li
      }))
    }
  }
  function arrange(d) {
    all('x-part').forEach((p) => { p.hidden = d.hidden.includes(p.getAttribute('k')) })
    const box = document.querySelector('x-parts'); if (!box) return
    const place = (p) => { const i = d.order.indexOf(p.getAttribute('k')); return i < 0 ? 99 : i }
    const now = [...box.children], next = now.slice().sort((a, b) => place(a) - place(b))
    if (next.some((p, i) => p !== now[i])) box.append(...next)
  }
  function reveal(el) {
    for (let d = el.closest('details'); d; d = d.parentElement.closest('details')) d.open = true
    const r = el.getBoundingClientRect()
    if (r.top < 90 || r.bottom > innerHeight - 40) el.scrollIntoView({ block: el.offsetHeight > innerHeight * .7 ? 'start' : 'center', behavior: 'smooth' })
  }
  function mark(key) { picked = key; all('x-t').forEach((el) => el.toggleAttribute('on', el.getAttribute('k') === key)) }
  function show(m) {
    if (m.key) {
      const about = m.key.match(/^home\.(night|day)\.(\w+)\./)
      if (about && document.documentElement.dataset.biz !== about[2]) document.querySelector(`.hero [data-pick="${about[2]}"]`)?.click()
      mark(m.key)
      const found = all(`x-t[k="${CSS.escape(m.key)}"]`)
      found.forEach((el) => { for (let d = el.closest('details:not(.menu)'); d; d = null) d.open = true })
      const el = found.find((x) => x.getClientRects().length); if (el) reveal(el)
    } else if (m.part) {
      const at = { hero: '.hero', day: '#day', book: '#book', foot: 'footer' }[m.part]
      const el = at ? document.querySelector(at) : document.querySelector(`x-parts > x-part[k="${CSS.escape(m.part)}"]`)?.firstElementChild
      el?.scrollIntoView({ block: 'start', behavior: 'smooth' })
    }
  }
  addEventListener('message', (e) => {
    if (e.origin !== HQ || e.source !== parent || e.data?.paws !== 'edit') return
    const m = e.data
    if (m.do === 'draft') { first(m); for (const k in m.text) put(k, m.text[k]); lists(m); arrange(m); if (picked) mark(picked) }
    if (m.do === 'text') put(m.key, m.text)
    if (m.do === 'arrange') arrange(m)
    if (m.do === 'show') show(m)
  })
  addEventListener('click', (e) => {
    const el = e.target.closest?.('x-t'), link = e.target.closest?.('a, button[type=submit]')
    if (link || (el && el.closest('summary'))) { e.preventDefault(); if (el?.closest('summary')) el.closest('details').open = true }
    if (el) { mark(el.getAttribute('k')); tell({ pick: el.getAttribute('k') }) }
    else if (link?.href && new URL(link.href).origin === location.origin) tell({ go: new URL(link.href).pathname })
  }, true)
  addEventListener('submit', (e) => e.preventDefault(), true)

  const style = make('style')
  style.textContent = `x-t { cursor: pointer; border-radius: 4px; } x-t:hover { outline: 2px dashed #ff5a8a; outline-offset: 4px; } x-t[on] { outline: 3px solid #ff5a8a; outline-offset: 4px; }
    .proof x-t:hover, .proof x-t[on], .btn x-t:hover, .btn x-t[on], .p-btn x-t:hover, .p-btn x-t[on] { outline-color: #fff; }
    x-part, x-parts { display: contents; } x-part[hidden], .people[hidden] { display: none; } iframe { pointer-events: none; } .intro-cover { display: none !important; } body > div[style*="2147483000"] { display: none !important; }
    *, *::before, *::after { animation-duration: .01s !important; animation-delay: 0s !important; transition: none !important; }`
  document.head.append(style)
  const ready = () => { all('.scene, [data-see]').forEach((s) => s.classList.add('in')); tell({ ready: location.pathname }) }
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', ready) : ready()
})()
