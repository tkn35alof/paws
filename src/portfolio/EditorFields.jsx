import { useEffect, useRef, useState } from 'react'
import { LISTS } from './fields.js'
import { PAGES } from './portfolio.js'
import { safeUrl } from './parts.js'
import { Thumb } from './Editor.jsx'

const TEMPLATE = '/portfolio-assets/'

export function Field({ f, content, focus, change, setPicker, node, wipe }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current?.querySelector('input, textarea, button')
    if (!focus || !el) return
    el.scrollIntoView({ block: 'nearest' })
    if (matchMedia('(min-width: 800px)').matches) el.focus()
  }, [focus])
  const saved = content[f.key]
  const set = (value) => change({ [f.key]: value }, f.key)
  let body = null
  if (f.type === 'text') body = <Text label={f.label} long={f.long} value={saved ?? f.value} onChange={set} />
  if (f.type === 'link') {
    const v = { ...f.value, ...(saved || {}) }
    const keep = (x) => set({ ...(saved || {}), href: v.href, ...(f.value.label == null ? {} : { label: v.label }), ...x })
    body = <>
      {f.value.label != null && <Text label={f.label} value={v.label} onChange={(label) => keep({ label })} />}
      {!f.inner && <Url label={f.value.label != null || f.label === 'Link' ? 'Link' : f.label} value={v.href} onChange={(href) => keep({ href })} />}
    </>
  }
  if (f.type === 'count') body = <><p className="pe-count">{f.value || 'No visits yet'}</p><p className="pe-hint">Counts by itself: each visitor once a day. Your own visits don't count while you're signed in.</p></>
  if (f.type === 'media') body = <Media f={f} saved={saved} set={set} setPicker={setPicker} wipe={() => (f.whole ? wipe(node, f.key) : set({ none: 1 }))} />
  if (f.type === 'video') body = <Video f={f} value={saved || ''} change={change} setPicker={setPicker} node={node} />
  if (f.type === 'opens') body = <><Url label={f.label} value={saved || ''} onChange={set} /><p className="pe-hint">Opens in a window over the page. Leave it empty to show a short write-up.</p></>
  if (f.type === 'list') body = <List f={f} value={saved || []} set={set} change={change} setPicker={setPicker} />
  return <div className="pe-field" ref={ref} data-field={f.key}>{body}</div>
}

function Text({ label, value, onChange, long }) {
  return <label className="pe-label">{label}{long
    ? <textarea className="pe-in" rows={Math.min(9, Math.max(3, Math.ceil(String(value).length / 38)))} value={value} onChange={(e) => onChange(e.target.value)} />
    : <input className="pe-in" value={value} onChange={(e) => onChange(e.target.value)} />}</label>
}

function Url({ label, value, onChange }) {
  const own = String(value).match(/^(?:paws-member-portfolio-(\w+)\.html|\/portfolio\/[^/]+\/(\w+))$/)
  const page = own && PAGES.find((p) => p.key === (own[1] || own[2]))
  const bad = value && !safeUrl(value)
  return <label className="pe-label">{label}
    <input className="pe-in" inputMode="url" placeholder="https://" value={page ? `Page: ${page.label}` : value} onFocus={(e) => page && e.target.select()} onChange={(e) => onChange(e.target.value)} aria-invalid={!!bad} />
    {bad && <span className="pe-bad">Use a web address (https://…), an email or a phone link (tel:…).</span>}
  </label>
}

function Media({ f, saved, set, setPicker, wipe }) {
  const pick = () => setPicker({ ...f, onPick: (v) => set(v.icon && !f.drawn ? { src: v.path, alt: f.alt } : v.icon ? { icon: v.icon } : { src: v.src, alt: saved?.alt ?? (f.src.startsWith(TEMPLATE) ? '' : f.alt) }) })
  const has = f.src || f.drawing
  return <div className="pe-label">{f.label}
    <div className="pe-media">
      {has && <button type="button" className="pe-shot" onClick={pick} aria-label={`Change ${f.label.toLowerCase()}`}>
        {f.src ? <Thumb src={f.src} /> : <span dangerouslySetInnerHTML={{ __html: f.drawing }} />}
      </button>}
      <button type="button" className="pe-btn" onClick={pick}>{has ? 'Change' : 'Add'}</button>
      {has && !f.stuck && <button type="button" className="pe-btn" onClick={wipe}>Delete</button>}
    </div>
    {f.src && !f.drawn && !f.icons && <Text label="What it shows, for people who can't see it" value={saved?.alt ?? f.alt} onChange={(alt) => set({ src: f.src, ...(saved || {}), alt })} />}
  </div>
}

function Video({ f, value, change, setPicker, node }) {
  const cover = node.querySelector('img[data-pf-key]')
  // A new video brings its own still for the cover, unless there already is a cover the member chose
  const put = ({ src, cover: still }) => change({
    [f.key]: src,
    ...(still && cover && /^(data:|\/portfolio-assets\/)/.test(cover.getAttribute('src') || '') ? { [cover.getAttribute('data-pf-key')]: { src: still, alt: '' } } : {}),
  })
  return <div className="pe-label">{f.label}
    {/\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(value) && <video className="pe-video" src={value} controls preload="metadata" />}
    <div className="pe-set">
      <button type="button" className="pe-btn" onClick={() => setPicker({ kinds: ['video'], onPick: put })}>{value ? 'Change' : 'Upload a video'}</button>
      {value && <button type="button" className="pe-btn" onClick={() => change({ [f.key]: undefined })}>Delete</button>}
    </div>
    <Url label="Or paste a link (YouTube, Vimeo, Loom, Google Drive)" value={value} onChange={(v) => change({ [f.key]: v || undefined }, f.key)} />
  </div>
}

function List({ f, value, set, change, setPicker }) {
  const { one, cols } = LISTS[f.list], [openAt, setOpenAt] = useState(-1)
  const put = (i, k, v) => set(value.map((row, x) => (x === i ? { ...row, [k]: v } : row)))
  const edit = (next) => change({ [f.key]: next.length ? next : undefined })
  return <section className="pe-group">
    <h3>{f.label}</h3>
    {!value.length && <p className="pe-hint">Clicking this card shows the template's samples for now. Add your own and they go away.</p>}
    {value.map((row, i) => <div key={i} className="pe-entry">
      <button type="button" className="pe-open" aria-expanded={openAt === i} onClick={() => setOpenAt(openAt === i ? -1 : i)}>{row.img && <span className="pe-pic"><Thumb src={row.img} /></span>}<span>{row.name || `New ${one}`}</span></button>
      {openAt === i && <div className="pe-inner">
        {cols.map(([k, label, type]) => type === 'media' ? <div className="pe-label" key={k}>{label}<div className="pe-media">
          {row[k] && <span className="pe-shot"><Thumb src={row[k]} /></span>}
          <button type="button" className="pe-btn" onClick={() => setPicker({ kinds: ['image', 'video'], onPick: (v) => put(i, k, v.src) })}>{row[k] ? 'Change' : 'Add'}</button>
          {row[k] && <button type="button" className="pe-btn" onClick={() => edit(value.map((r, x) => (x === i ? { ...r, [k]: '' } : r)))}>Delete</button>}</div></div>
          : type === 'url' ? <Url key={k} label={label} value={row[k] || ''} onChange={(v) => put(i, k, v)} />
            : <Text key={k} label={label} long={type === 'long'} value={row[k] || ''} onChange={(v) => put(i, k, v)} />)}
        <div className="pe-set">
          <button type="button" className="pe-btn" disabled={!i} onClick={() => { edit(value.map((r, x) => (x === i - 1 ? value[i] : x === i ? value[i - 1] : r))); setOpenAt(i - 1) }}>Move up</button>
          <button type="button" className="pe-btn" onClick={() => { edit(value.filter((_, x) => x !== i)); setOpenAt(-1) }}>Delete</button>
        </div>
      </div>}
    </div>)}
    <button type="button" className="pe-add" onClick={() => { edit([...value, { name: '' }]); setOpenAt(value.length) }}>Add {one}</button>
  </section>
}
