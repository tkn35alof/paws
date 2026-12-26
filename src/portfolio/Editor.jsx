import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { requireSupabase } from '../lib/supabase.js'
import { PAGES, buildPageDocument, fetchTemplate, fetchVisits, isRailKey, pageSrcdoc, setCachedContent, withoutOldSamples } from './portfolio.js'
import { LAYOUT, RAIL_LAYOUT, itemOf, kindOf } from './parts.js'
import { ICON_SPRITE } from './icons-sprite.js'
import { fieldsOf, findItem, groupsOf, idOf, isOff, itemWithKey, parentItem, pictureOf, drawingOf, siblings, titleOf } from './fields.js'
import { patch } from './preview.js'
import { loadDraft, saveDraft } from './draft.js'
import { Field } from './EditorFields.jsx'
import { Picker } from './Picker.jsx'
import { Icon } from './EditorIcons.jsx'
import Details from './Details.jsx'
import './editor.css'

const EDIT_CSS = `
html{scrollbar-width:thin;scrollbar-color:#55556a transparent}
[data-pf-key],[data-pf-twin],[data-pf-item]{cursor:pointer!important}
[data-pf-key]:hover,[data-pf-twin]:hover{outline:2px solid #ff5a8a!important;outline-offset:2px}`
const DETAILS = 'details'
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

/**
 * The portfolio editor: parts of the page on the side, the real page next to
 * them. Every change is kept as a draft; clients see it after Publish.
 */
export default function Editor({ member, setMember, published, setPublished, start = 'home', back }) {
  const [pages, setPages] = useState(null) // every page's content, with the draft in it
  const [page, setPage] = useState(start)
  const [sel, setSel] = useState(null) // the open part's id
  const [focus, setFocus] = useState(null)
  const [tree, setTree] = useState(null) // the page with hidden parts still in, for the panel
  const [phone, setPhone] = useState(() => window.innerWidth < 800)
  const [picker, setPicker] = useState(null)
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const past = useRef([]), future = useRef([]), tag = useRef('')
  const [, redraw] = useState(0)
  const pagesRef = useRef(null)
  pagesRef.current = pages

  const changed = useMemo(() => (pages ? PAGES.filter((p) => !same(pages[p.key] || {}, published[p.key] || {})).map((p) => p.key) : []), [pages, published])

  useEffect(() => {
    let gone = false
    loadDraft(member).then((d) => { if (!gone) setPages({ ...published, ...Object.fromEntries(Object.entries(d).map(([k, v]) => [k, withoutOldSamples(v)])) }) }, () => { if (!gone) { setPages(published); setStatus("Couldn't load your draft. Showing the published version.") } })
    return () => { gone = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [member.id])

  const [visits, setVisits] = useState(null)
  useEffect(() => { fetchVisits(member.slug).then(setVisits) }, [member.slug])

  /* ---- changing things ---- */

  /** entries: { key: value }; undefined removes a key. Changes with the same `run` (typing in one field) undo together. */
  const change = useCallback((entries, run = '') => {
    const now = pagesRef.current
    if (!run || run !== tag.current) past.current = [...past.current.slice(-99), now]
    tag.current = run
    future.current = []
    const next = { ...now }
    for (const [key, value] of Object.entries(entries)) for (const p of isRailKey(key) ? PAGES.map((x) => x.key) : [page]) {
      if (next[p] === now[p]) next[p] = { ...now[p] }
      if (value === undefined) delete next[p][key]
      else next[p][key] = value
    }
    pagesRef.current = next
    setPages(next)
  }, [page])

  const step = useCallback((from, to) => {
    if (!from.current.length) return
    to.current = [...to.current, pagesRef.current]
    pagesRef.current = from.current[from.current.length - 1]
    from.current = from.current.slice(0, -1)
    tag.current = ''
    setPages(pagesRef.current)
  }, [])
  const undo = useCallback(() => step(past, future), [step])
  const redo = useCallback(() => step(future, past), [step])
  const onKey = useCallback((e) => {
    if (!(e.ctrlKey || e.metaKey)) return
    const k = e.key.toLowerCase()
    if (k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo() }
    if (k === 'y') { e.preventDefault(); redo() }
  }, [undo, redo])
  useEffect(() => { window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey) }, [onKey])

  /* ---- hiding, moving, adding ---- */

  const layoutKey = (el) => (el.closest('.rail') ? RAIL_LAYOUT : LAYOUT)
  const layoutOf = (el) => ({ hidden: {}, pos: {}, added: [], ...(pages[page]?.[layoutKey(el)] || {}) })
  const setOff = (el, off) => {
    const l = layoutOf(el), hidden = { ...l.hidden }
    if (off) hidden[idOf(el)] = 1
    else delete hidden[idOf(el)]
    change({ [layoutKey(el)]: { ...l, hidden } })
  }
  const setOrder = (el, ids) => {
    const l = layoutOf(el)
    change({ [layoutKey(el)]: { ...l, pos: { ...l.pos, ...Object.fromEntries(ids.map((id, i) => [id, i])) } } })
  }
  const move = (el, to) => {
    const ids = siblings(el).map(idOf), from = ids.indexOf(idOf(el))
    if (to < 0 || to >= ids.length || to === from) return
    ids.splice(to, 0, ids.splice(from, 1)[0])
    setOrder(el, ids)
  }
  const copy = (el, blank) => {
    const l = layoutOf(el), content = pages[page] || {}
    const n = 1 + Math.max(0, ...l.added.map((a) => a.n)), id = idOf(el), put = {}
    const as = (k) => `${k}~${n}`
    const within = [el, ...el.querySelectorAll('[data-pf-item]')].filter((x) => x.hasAttribute('data-pf-item')).map(idOf)
    for (const x of [el, ...el.querySelectorAll('[data-pf-key]')]) {
      const key = x.getAttribute('data-pf-key')
      if (key && content[key] !== undefined) put[as(key)] = content[key]
    }
    if (blank) {
      let first = true
      for (const f of fieldsOf(el)) {
        if (f.type === 'text') { put[as(f.key)] = first ? `New ${kindOf(el).one.toLowerCase()}` : ''; first = false }
        if (f.type === 'link' && f.value.label == null) put[as(f.key)] = { href: '' }
      }
    } else for (const i of within) for (const k of ['video', 'opens', 'list']) if (content[`${k}:${i}`] !== undefined) put[`${k}:${as(i)}`] = content[`${k}:${i}`]
    const hidden = { ...l.hidden }, pos = { ...l.pos }
    for (const i of within.slice(1)) { if (hidden[i]) hidden[as(i)] = 1; if (i in pos) pos[as(i)] = pos[i] }
    const ids = siblings(el).map(idOf)
    ids.splice(ids.indexOf(id) + 1, 0, as(id))
    ids.forEach((x, i) => { pos[x] = i })
    change({ ...put, [layoutKey(el)]: { hidden, pos, added: [...l.added, { id: as(id), from: id, n }] } })
    open(as(id))
    const pic = blank && fieldsOf(el).find((f) => f.type === 'media')
    if (pic && kindOf(el).media) setPicker({ ...pic, onPick: (v) => change({ [as(pic.key)]: { src: v.src, alt: '' } }) })
  }
  const isCopy = (el) => layoutOf(el).added.some((a) => a.id === idOf(el))
  const remove = (el) => {
    const l = layoutOf(el), id = idOf(el), up = parentItem(el)
    setSel(up ? idOf(up) : null)
    if (!isCopy(el) || l.added.some((a) => a.from === id)) return setOff(el, true)
    const gone = Object.fromEntries([el, ...el.querySelectorAll('[data-pf-key]')].filter((x) => x.hasAttribute('data-pf-key')).map((x) => [x.getAttribute('data-pf-key'), undefined]))
    change({ ...gone, [layoutKey(el)]: { ...l, added: l.added.filter((a) => a.id !== id) } })
  }

  /** Delete a picture that is a part of its own: a copy goes, a part of the page is hidden and forgets the picture. */
  const wipe = (el, key) => {
    const l = layoutOf(el), up = parentItem(el)
    if (isCopy(el) && !l.added.some((a) => a.from === idOf(el))) return remove(el)
    setSel(up ? idOf(up) : null)
    change({ [key]: undefined, [layoutKey(el)]: { ...l, hidden: { ...l.hidden, [idOf(el)]: 1 } } })
  }

  /* ---- the page itself ---- */

  const frame = useRef(null)
  const shown = useRef({ page: '', doc: null, ready: false })
  const [srcdoc, setSrcdoc] = useState('')
  const wanted = useRef(null)
  const content = pages?.[page]

  const catchUp = useCallback(() => {
    const s = shown.current, live = frame.current?.contentDocument?.querySelector('.shell')
    if (!s.ready || !live || !wanted.current || wanted.current === s.doc) return
    patch(live, s.doc.querySelector('.shell'), wanted.current.querySelector('.shell'))
    s.doc = wanted.current
  }, [])

  useEffect(() => {
    if (!content && !pages) return
    let gone = false
    const t = setTimeout(async () => {
      try {
        const template = await fetchTemplate(page)
        if (gone) return
        const make = (keep) => buildPageDocument({ template, content, slug: member.slug, visits, keep })
        wanted.current = make(false)
        setTree(make(true))
        if (shown.current.page !== page) {
          shown.current = { page, doc: wanted.current, ready: false }
          setSrcdoc(pageSrcdoc(wanted.current, { title: 'Preview' }))
        } else catchUp()
      } catch { if (!gone) setStatus("The page didn't load. Refresh to try again.") }
    }, shown.current.page === page ? 60 : 0)
    return () => { gone = true; clearTimeout(t) }
  }, [content, page, member.slug, catchUp, pages, visits])

  const treeRef = useRef(null)
  treeRef.current = tree
  const open = useCallback((id, key = null) => { setSel(id); setFocus(key && { key }) }, [])
  function onLoad() {
    const doc = frame.current?.contentDocument
    if (!doc?.querySelector('.shell')) return
    shown.current.ready = true
    doc.body.classList.add('paws-editing')
    doc.head.append(Object.assign(doc.createElement('style'), { textContent: EDIT_CSS }), Object.assign(doc.createElement('style'), { id: 'pe-sel' }))
    doc.addEventListener('click', (e) => {
      if (e.target.closest?.('.theme-fab, .a11y')) return
      e.preventDefault()
      e.stopPropagation()
      const hit = e.target.closest?.('[data-pf-key],[data-pf-twin]'), key = hit && (hit.getAttribute('data-pf-key') || hit.getAttribute('data-pf-twin'))
      const el = (key && treeRef.current && itemWithKey(treeRef.current, key)) || itemOf(e.target)
      if (el) open(idOf(el), key)
    }, true)
    doc.addEventListener('submit', (e) => e.preventDefault(), true)
    doc.addEventListener('keydown', onKey)
    catchUp()
    mark()
  }

  const mark = useCallback(() => {
    const doc = frame.current?.contentDocument, style = doc?.getElementById('pe-sel')
    if (!style) return
    const el = sel && findItem(doc, sel)
    style.textContent = el ? `[data-pf-item="${CSS.escape(sel)}"]{outline:2px solid #ff5a8a!important;outline-offset:3px}` : ''
    if (!el) return
    const faq = el.closest('.cgrid__faq')
    if (faq && !faq.classList.contains('is-open')) doc.querySelectorAll('.cgrid__faq').forEach((q) => { const on = q === faq; q.classList.toggle('is-open', on); q.querySelector('.cgrid__faq-a').hidden = !on })
    const r = el.getBoundingClientRect(), h = frame.current.clientHeight
    if (r.bottom >= 40 && r.top <= h - 40) return
    // Only what a visitor could scroll: scrollIntoView would also push the page itself out of its frame
    let box = el.parentElement
    while (box && !(/auto|scroll/.test(doc.defaultView.getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight + 2)) box = box.parentElement
    ;(box || doc.scrollingElement).scrollBy({ top: r.top - h / 3, behavior: 'smooth' })
  }, [sel])
  useEffect(() => { const t = setTimeout(mark, 120); return () => clearTimeout(t) }, [mark, tree])

  /* ---- draft and publish ---- */

  const lastSaved = useRef(null)
  const draftOf = useCallback((p) => Object.fromEntries(PAGES.filter(({ key }) => !same(p[key] || {}, published[key] || {})).map(({ key }) => [key, p[key]])), [published])
  const saving = useRef(Promise.resolve())
  const store = useCallback((draft) => {
    const text = JSON.stringify(draft)
    if (text === lastSaved.current) return saving.current
    saving.current = saving.current.catch(() => {}).then(() => saveDraft(member, draft)).then(() => { lastSaved.current = text })
    return saving.current
  }, [member])
  useEffect(() => {
    if (!pages || busy) return
    const draft = draftOf(pages)
    if (lastSaved.current === null && !past.current.length) { lastSaved.current = JSON.stringify(draft); return }
    if (JSON.stringify(draft) === lastSaved.current) { setStatus((x) => (x === 'Saving…' ? '' : x)); return }
    setStatus('Saving…')
    const t = setTimeout(() => store(draft).then(() => setStatus('Draft saved'), () => setStatus("Not saved. Check your connection; it tries again with your next change.")), 700)
    return () => clearTimeout(t)
  }, [pages, draftOf, store, busy])
  useEffect(() => {
    const warn = (e) => { if (pagesRef.current && lastSaved.current !== null && JSON.stringify(draftOf(pagesRef.current)) !== lastSaved.current) e.preventDefault() }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [draftOf])

  async function publish() {
    setBusy(true)
    setStatus('Publishing…')
    const now = pagesRef.current
    const { error } = await requireSupabase().from('portfolio_pages').upsert(
      PAGES.map((p) => ({ member_id: member.id, page_key: p.key, content: now[p.key] || {}, updated_at: new Date().toISOString() })), { onConflict: 'member_id,page_key' })
    if (error) { setBusy(false); setStatus(`Not published: ${error.message}`); return }
    PAGES.forEach((p) => setCachedContent(member.id, p.key, now[p.key] || {}))
    setPublished(now)
    await store({}).catch(() => {})
    setBusy(false)
    setStatus(member.published ? 'Published. Clients see it now.' : 'Published. Clients see it once your portfolio is shown.')
  }
  const [asking, setAsking] = useState(false)
  function discard() {
    past.current = [...past.current, pages]
    future.current = []
    tag.current = ''
    setAsking(false)
    setSel(null)
    setPages(published)
  }

  /* ---- layout ---- */

  const stage = useRef(null)
  const [box, setBox] = useState({ w: 900, h: 700 })
  const ready = !!pages
  useEffect(() => {
    if (!stage.current) return
    const o = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }))
    o.observe(stage.current)
    return () => o.disconnect()
  }, [ready])
  const width = phone ? 390 : Math.max(1280, box.w)
  const scale = Math.min(1, box.w / width)

  if (!pages) return <div className="pe pe-wait">Loading your portfolio…</div>
  const node = sel && sel !== DETAILS && tree ? findItem(tree, sel) : null
  const up = node && parentItem(node)
  const act = { change, open, setOff, move, setOrder, copy, isCopy, remove, wipe, setPicker }

  return (
    <div className="pe">
      {/* the page's own icons, so the panel can draw the ones that point to them */}
      <div hidden dangerouslySetInnerHTML={{ __html: ICON_SPRITE }} />
      <header className="pe-top">
        {/* a full reload, so the browser can warn about a change that is still being saved */}
        {(back || window.self === window.top) && <Link className="pe-btn" to={back || '/'} reloadDocument>{back ? 'Done' : 'Exit'}</Link>}
        <select className="pe-in pe-page" aria-label="Page" value={page} onChange={(e) => { setPage(e.target.value); setSel(null) }}>
          {PAGES.map((p) => <option key={p.key} value={p.key}>{p.label}{changed.includes(p.key) ? ' •' : ''}</option>)}
        </select>
        <div className="pe-set">
          <button type="button" className="pe-ic" title="Undo" aria-label="Undo" disabled={!past.current.length} onClick={undo}><Icon name="undo" /></button>
          <button type="button" className="pe-ic" title="Redo" aria-label="Redo" disabled={!future.current.length} onClick={redo}><Icon name="redo" /></button>
        </div>
        <div className="pe-set pe-wide">
          <button type="button" className="pe-ic" title="Computer" aria-label="Show as on a computer" aria-pressed={!phone} onClick={() => setPhone(false)}><Icon name="computer" /></button>
          <button type="button" className="pe-ic" title="Phone" aria-label="Show as on a phone" aria-pressed={phone} onClick={() => setPhone(true)}><Icon name="phone" /></button>
        </div>
        <span className="pe-status" role="status">{status || (changed.length ? 'Changes not published yet' : 'Everything is published')}</span>
        {asking
          ? <span className="pe-ask">Throw away all changes since you last published? <button type="button" className="pe-btn" onClick={discard}>Throw away</button><button type="button" className="pe-btn" onClick={() => setAsking(false)}>Keep</button></span>
          : changed.length > 0 && <button type="button" className="pe-btn" disabled={busy} onClick={() => setAsking(true)}>Discard</button>}
        <button type="button" className="pe-btn pe-main" disabled={busy || !changed.length} onClick={publish}>Publish</button>
      </header>

      <aside className="pe-side" aria-label="Parts of this page">
        {sel === DETAILS ? (
          <><Back onClick={() => setSel(null)} title="Photo and details" /><Details member={member} setMember={setMember} /></>
        ) : node ? (
          <Part key={sel} node={node} root={tree} focus={focus} act={act} back={() => setSel(up ? idOf(up) : null)} member={member} content={content || {}} />
        ) : tree && (
          <>
            <h2>{PAGES.find((p) => p.key === page).label}</h2>
            <p className="pe-hint">Click anything on the page to change it, or pick a part here.</p>
            {groupsOf(tree, null).flat().map((el) => <Row key={idOf(el)} el={el} act={act} />)}
            <div className="pe-row"><button type="button" className="pe-open" onClick={() => setSel(DETAILS)}><span className="pe-pic"><Icon name="person" /></span><span>Photo and details</span></button></div>
          </>
        )}
      </aside>

      <div className={`pe-stage${phone ? ' is-phone' : ''}`} ref={stage}>
        <iframe ref={frame} title="Your page" srcDoc={srcdoc} onLoad={onLoad}
          style={{ width, height: box.h / scale, transform: `scale(${scale})`, marginLeft: phone ? Math.max(0, (box.w - width * scale) / 2) : 0 }} />
      </div>

      {picker && <Picker {...picker} member={member} used={JSON.stringify([pages, published])} onClose={() => setPicker(null)} />}
    </div>
  )
}

function Back({ onClick, title }) {
  return <div className="pe-back"><button type="button" className="pe-ic" aria-label="Back" onClick={onClick}><Icon name="back" /></button><h2>{title}</h2></div>
}

/** One line in the panel: open it, hide it, drag it. */
function Row({ el, act, drag }) {
  const kind = kindOf(el), off = isOff(el), title = titleOf(el), pic = parentItem(el) && pictureOf(el), art = !pic && parentItem(el) && drawingOf(el)
  return (
    <div className={`pe-row${off ? ' is-off' : ''}${drag?.over ? ' is-over' : ''}`} {...drag?.row}>
      {drag && <span className="pe-grip" title="Drag to move" {...drag.grip}><Icon name="grip" /></span>}
      <button type="button" className="pe-open" onClick={() => act.open(idOf(el))}>
        {pic ? <span className="pe-pic"><Thumb src={pic} /></span> : art ? <span className="pe-pic" dangerouslySetInnerHTML={{ __html: art }} /> : null}
        <span>{title}</span>
      </button>
      {!kind.keep && <button type="button" className="pe-ic" aria-label={`${off ? 'Show' : 'Hide'} ${title}`} title={off ? 'Hidden. Show it' : 'Hide'} onClick={() => act.setOff(el, !off)}><Icon name={off ? 'eyeOff' : 'eye'} /></button>}
    </div>
  )
}

export function Thumb({ src }) {
  return /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(src) ? <video src={src} muted preload="metadata" /> : <img src={src} alt="" loading="lazy" />
}

/** Entries that can be dragged into another order. */
function Group({ els, act, name }) {
  const kind = kindOf(els[0]), [from, setFrom] = useState(-1), [over, setOver] = useState(-1)
  const last = els[els.length - 1]
  const drop = () => { if (from >= 0 && over >= 0) act.move(els[from], over); setFrom(-1); setOver(-1) }
  return (
    <section className="pe-group">
      {!(els.length === 1 && titleOf(els[0]) === name) && <h3>{name}</h3>}
      {els.map((el, i) => (
        <Row key={idOf(el)} el={el} act={act} drag={kind.fixed || els.length < 2 ? null : {
          over: over === i && from !== i,
          grip: { draggable: true, onDragStart: (e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); setFrom(i) }, onDragEnd: () => { setFrom(-1); setOver(-1) } },
          row: { onDragOver: (e) => { if (from >= 0) { e.preventDefault(); setOver(i) } }, onDrop: (e) => { e.preventDefault(); drop() } },
        }} />
      ))}
      {!kind.fixed && <button type="button" className="pe-add" onClick={() => act.copy(last, true)}><Icon name="plus" /> Add {kind.one.toLowerCase()}</button>}
    </section>
  )
}

function Part({ node, root, focus, act, back, member, content }) {
  const kind = kindOf(node), title = titleOf(node), off = isOff(node), sibs = siblings(node), at = sibs.indexOf(node)
  const seen = {}
  const free = parentItem(node) && !kind.fixed
  return (
    <>
      <Back onClick={back} title={title} />
      {off && <p className="pe-hint">Hidden from clients. <button type="button" className="pe-link" onClick={() => act.setOff(node, false)}>Show it</button></p>}
      {fieldsOf(node).map((f) => <Field key={f.key} f={f} content={content} focus={focus?.key === f.key ? focus : null} change={act.change} setPicker={act.setPicker} wipe={act.wipe} node={node} />)}
      {groupsOf(root, node).map((els) => {
        const { one, group, fixed } = kindOf(els[0]), n = (seen[one] = (seen[one] || 0) + 1)
        return <Group key={idOf(els[0]) + els.length} els={els} act={act} name={group || (fixed && els.length === 1 ? one : `${one}s${n > 1 ? `, row ${n}` : ''}`)} />
      })}
      {(free || !kind.keep) && (
        <div className="pe-foot">
          {free && sibs.length > 1 && <><button type="button" className="pe-btn" disabled={!at} onClick={() => act.move(node, at - 1)}>Move up</button><button type="button" className="pe-btn" disabled={at === sibs.length - 1} onClick={() => act.move(node, at + 1)}>Move down</button></>}
          {free && <button type="button" className="pe-btn" onClick={() => act.copy(node)}>Copy</button>}
          {act.isCopy(node) ? <button type="button" className="pe-btn" onClick={() => act.remove(node)}>Delete {kind.one.toLowerCase()}</button>
            : !kind.keep && !off && <button type="button" className="pe-btn" onClick={() => act.setOff(node, true)}>Hide</button>}
        </div>
      )}
    </>
  )
}
