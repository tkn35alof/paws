import { useEffect, useRef, useState } from 'react'
import { ICONS } from './icons-sprite.js'
import { ACCEPT, listUploads, removeUpload, upload } from './media.js'
import { ASSET_BASE } from './portfolio.js'
import { isVideo, safeUrl } from './parts.js'
import { Thumb } from './Editor.jsx'
import { Icon } from './EditorIcons.jsx'

/** Choose a picture, icon or video: from this device, from earlier uploads, from the icon set, or by link. */
export function Picker({ member, kinds, icons, used, onPick, onClose }) {
  const box = useRef(null), input = useRef(null)
  const [tab, setTab] = useState(icons ? 'icons' : 'mine')
  const [mine, setMine] = useState(null)
  const [going, setGoing] = useState(-1)
  const [error, setError] = useState('')
  const [over, setOver] = useState(false)
  const [find, setFind] = useState('')
  const [link, setLink] = useState('')
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    box.current.showModal()
    listUploads(member).then((l) => alive.current && setMine(l), () => alive.current && setMine([]))
    return () => { alive.current = false }
  }, [member])
  const pick = (v) => { onPick(v); onClose() }
  async function take(file) {
    if (!file || going >= 0) return
    setError('')
    setGoing(0)
    try {
      const v = await upload(member, file, kinds, (n) => alive.current && setGoing(n))
      if (alive.current) pick(v)
    } catch (e) { if (alive.current) { setError(e.message); setGoing(-1) } }
  }
  const what = kinds.length > 1 ? 'picture or video' : kinds[0] === 'video' ? 'video' : 'picture'
  const files = (mine || []).filter((m) => kinds.includes(isVideo(m.src) ? 'video' : 'image'))
  const shown = ICONS.filter((i) => i.label.toLowerCase().includes(find.trim().toLowerCase()))
  return (
    <dialog className="pe-dialog" ref={box} onClose={onClose} aria-label={`Choose a ${what}`} onClick={(e) => e.target === box.current && going < 0 && box.current.close()}>
      <div className="pe-card">
        <div className="pe-back"><h2>Choose {icons ? 'an icon or picture' : `a ${what}`}</h2><button type="button" className="pe-ic" aria-label="Close" onClick={() => box.current.close()}><Icon name="close" /></button></div>
        <button type="button" className={`pe-drop${over ? ' is-over' : ''}`} disabled={going >= 0} onClick={() => input.current.click()}
          onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files[0]) }}>
          <Icon name="upload" />
          <b>{going < 0 ? `Upload a ${what}` : going < 100 ? `Uploading ${going}%` : 'Almost done…'}</b>
          <span>{kinds.includes('video') ? 'Drop it here or click. Videos: MP4 or WebM, up to 50 MB.' : 'Drop it here or click. JPG, PNG, WebP, GIF or SVG.'}</span>
          {going >= 0 && <i style={{ width: `${going}%` }} />}
        </button>
        <input ref={input} type="file" hidden accept={kinds.map((k) => ACCEPT[k]).join()} onChange={(e) => { take(e.target.files[0]); e.target.value = '' }} />
        {error && <p className="pe-bad" role="alert">{error}</p>}
        <div className="pe-tabs">
          {icons && <button type="button" aria-pressed={tab === 'icons'} onClick={() => setTab('icons')}>Icons</button>}
          <button type="button" aria-pressed={tab === 'mine'} onClick={() => setTab('mine')}>Your uploads</button>
          {kinds[0] === 'image' && <button type="button" aria-pressed={tab === 'link'} onClick={() => setTab('link')}>Link</button>}
        </div>
        {tab === 'icons' && <>
          <input className="pe-in" type="search" placeholder="Find an icon" aria-label="Find an icon" value={find} onChange={(e) => setFind(e.target.value)} />
          <div className="pe-grid is-icons">{shown.map((i) => <button type="button" key={i.id} title={i.label} aria-label={i.label} onClick={() => pick({ icon: i.id, path: `${ASSET_BASE}/${i.path}` })}><img src={`${ASSET_BASE}/${i.path}`} alt="" loading="lazy" /></button>)}</div>
          {!shown.length && <p className="pe-hint">No icon with that name. Upload your own above.</p>}
        </>}
        {tab === 'mine' && (files.length ? <div className="pe-grid">{files.map((m) => <div key={m.path}>
          <button type="button" title={m.name} aria-label={`Use ${m.name}`} onClick={() => pick({ src: m.src })}><Thumb src={m.src} /></button>
          <button type="button" className="pe-del" disabled={used.includes(m.src)} title={used.includes(m.src) ? 'On your pages. Delete it there and publish first.' : 'Delete this upload'} aria-label={`Delete ${m.name}`} onClick={() => removeUpload(m.path).then(() => setMine((l) => l.filter((x) => x !== m)), () => setError("It couldn't be deleted. Try again."))}><Icon name="close" /></button>
        </div>)}</div> : <p className="pe-hint">{mine ? 'Nothing here yet. What you upload is kept here to use again.' : 'Loading…'}</p>)}
        {tab === 'link' && <form className="pe-set" onSubmit={(e) => { e.preventDefault(); const src = safeUrl(link); if (/^(https?:|\/)/.test(src)) pick({ src }); else setError('Paste the full web address of the picture, starting with https://') }}>
          <input className="pe-in" placeholder="https://" aria-label="Address of the picture" value={link} onChange={(e) => setLink(e.target.value)} /><button className="pe-btn">Use it</button>
        </form>}
      </div>
    </dialog>
  )
}
