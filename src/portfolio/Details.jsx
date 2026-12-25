import { useEffect, useRef, useState } from 'react'
import { requireSupabase } from '../lib/supabase.js'
import { analyzePhoto, photoErrorMessage } from '../lib/face-photo.js'

/** The member's photo, name, tagline and bio. These belong to the member, not to a page, so they save on their own. */
export default function Details({ member, setMember }) {
  const [form, setForm] = useState({ display_name: member.display_name || '', tagline: member.tagline || '', bio: member.bio || '' })
  const [photo, setPhoto] = useState('')
  const [avatar, setAvatar] = useState(member.sync_avatar_on_update ?? true)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const file = useRef(null)
  useEffect(() => {
    if (!member.photo_raw) return
    let gone = false
    requireSupabase().storage.from('member-photos').createSignedUrl(member.photo_raw, 600).then(({ data }) => { if (!gone) setPhoto(data?.signedUrl || '') })
    return () => { gone = true }
  }, [member.photo_raw])

  async function save(e) {
    e.preventDefault()
    setBusy(true)
    const { error } = await requireSupabase().from('members').update(form).eq('id', member.id)
    if (!error) setMember({ ...member, ...form })
    setNote(error ? `Not saved: ${error.message}` : 'Saved.')
    setBusy(false)
  }

  async function newPhoto(e) {
    const chosen = e.target.files?.[0]
    e.target.value = ''
    if (!chosen) return
    setBusy(true)
    setNote('Checking the photo for a clear face…')
    try {
      const { blob } = await analyzePhoto(chosen)
      const db = requireSupabase(), path = `${member.id}/std-${Date.now()}.jpg`
      const up = await db.storage.from('member-photos').upload(path, blob, { cacheControl: '3600', upsert: true, contentType: 'image/jpeg' })
      if (up.error) throw up.error
      const set = await db.from('members').update({ photo_raw: path }).eq('id', member.id)
      if (set.error) throw set.error
      setMember({ ...member, photo_raw: path })
      setNote('Photo saved.')
      if (avatar) {
        setNote('Photo saved. Making the avatar…')
        const made = await db.functions.invoke('generate-avatar', { body: JSON.stringify({ memberId: member.id, photoRaw: path, syncAvatarOnUpdate: true }) })
        setNote(made.error ? "Photo saved. The avatar couldn't be made." : 'Photo and avatar saved.')
      }
    } catch (error) { setNote(photoErrorMessage(error)) }
    setBusy(false)
  }

  async function dropPhoto() {
    setBusy(true)
    const db = requireSupabase()
    const { error } = await db.from('members').update({ photo_raw: null }).eq('id', member.id)
    if (!error) {
      db.storage.from('member-photos').remove([member.photo_raw]).catch(() => {})
      setMember({ ...member, photo_raw: null })
      setPhoto('')
    }
    setNote(error ? `Not deleted: ${error.message}` : 'Photo deleted.')
    setBusy(false)
  }

  const text = (key, label, long) => <label className="pe-label">{label}{long
    ? <textarea className="pe-in" rows={5} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    : <input className="pe-in" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />}</label>
  return (
    <form onSubmit={save}>
      <p className="pe-hint">Your details in the PAWS team. They save here, apart from your pages.</p>
      <div className="pe-label">Photo
        <div className="pe-media">
          {photo && <span className="pe-shot"><img src={photo} alt="Your photo" /></span>}
          <button type="button" className="pe-btn" disabled={busy} onClick={() => file.current.click()}>{photo ? 'Change' : 'Add a photo'}</button>
          {photo && <button type="button" className="pe-btn" disabled={busy} onClick={dropPhoto}>Delete</button>}
          <input ref={file} type="file" accept="image/*" hidden onChange={newPhoto} />
        </div>
        <label className="pe-check"><input type="checkbox" checked={avatar} onChange={(e) => setAvatar(e.target.checked)} /> Also make a new avatar from it</label>
      </div>
      {text('display_name', 'Name')}{text('tagline', 'Tagline')}{text('bio', 'Bio', true)}
      <div className="pe-set"><button className="pe-btn pe-main" disabled={busy}>Save details</button></div>
      <p className="pe-hint" role="status">{note}</p>
    </form>
  )
}
