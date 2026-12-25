// A member's pictures and videos: check, shrink, upload, list. They live in
// the public portfolio-media bucket, in the member's own folder.
import { requireSupabase } from '../lib/supabase.js'

const BUCKET = 'portfolio-media'
const MAX_MB = 50
export const ACCEPT = {
  image: 'image/png,image/jpeg,image/webp,image/gif,image/avif,image/svg+xml',
  video: 'video/mp4,video/webm,video/quicktime',
}
const folder = (member) => `${member.id}/portfolio/uploads`
const load = (el, src, done) => new Promise((ok, no) => {
  el[done] = () => ok(el)
  el.onerror = () => no(new Error('unreadable'))
  el.src = src
  setTimeout(() => no(new Error('unreadable')), 15000)
})
const draw = (source, w, h, max, quality) => new Promise((ok) => {
  const k = Math.min(1, max / Math.max(w, h))
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(w * k), height: Math.round(h * k) })
  c.getContext('2d').drawImage(source, 0, 0, c.width, c.height)
  c.toBlob(ok, 'image/webp', quality)
})

/** Photos from phones are huge; 2000 px is plenty for these pages. Drawings and moving pictures stay as they are. */
async function shrink(file) {
  if (/svg|gif/.test(file.type)) return file
  const url = URL.createObjectURL(file)
  try {
    const img = await load(new Image(), url, 'onload')
    if (file.size < 400e3 && Math.max(img.naturalWidth, img.naturalHeight) <= 2000) return file
    const blob = await draw(img, img.naturalWidth, img.naturalHeight, 2000, 0.86)
    return blob && blob.type === 'image/webp' && blob.size < file.size ? blob : file
  } catch { throw new Error("This picture can't be opened. Save it as JPG or PNG and try again.") } finally { URL.revokeObjectURL(url) }
}

/** Make sure browsers can play it, and take a still from it for the cover. */
async function firstFrame(file) {
  const url = URL.createObjectURL(file)
  const v = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto' })
  try {
    await load(v, url, 'onloadeddata')
    if (!v.videoWidth) throw new Error('no picture')
    await new Promise((ok) => { v.onseeked = ok; v.currentTime = Math.min(1, (v.duration || 2) / 2); setTimeout(ok, 4000) })
    return await draw(v, v.videoWidth, v.videoHeight, 1280, 0.84)
  } catch { throw new Error("Browsers can't play this video. Save it as MP4 (H.264) and try again, or paste a YouTube link.") } finally { URL.revokeObjectURL(url) }
}

async function send(member, blob, name, onProgress) {
  const db = requireSupabase()
  const { data: { session } } = await db.auth.getSession()
  if (!session) throw new Error('Your sign-in ended. Sign in again, then upload.')
  const ext = { 'image/svg+xml': 'svg', 'image/jpeg': 'jpg', 'video/quicktime': 'mov' }[blob.type] || blob.type.split('/')[1]
  const clean = name.replace(/\.[^.]*$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'file'
  const path = `${folder(member)}/${Date.now()}-${clean}.${ext}`
  await new Promise((ok, no) => {
    const x = new XMLHttpRequest() // fetch can't say how far an upload is
    x.open('POST', `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/${BUCKET}/${path}`)
    x.setRequestHeader('authorization', `Bearer ${session.access_token}`)
    x.setRequestHeader('apikey', import.meta.env.VITE_SUPABASE_ANON_KEY)
    x.setRequestHeader('content-type', blob.type)
    x.setRequestHeader('cache-control', 'max-age=31536000')
    x.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((100 * e.loaded) / e.total))
    x.onload = () => {
      if (x.status < 300) return ok()
      let why = ''
      try { why = JSON.parse(x.responseText).message } catch { /* no reason given */ }
      no(new Error(`The upload didn't work${why ? `: ${why}` : ''}. Try again.`))
    }
    x.onerror = () => no(new Error("The upload didn't work. Check your connection and try again."))
    x.send(blob)
  })
  return db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}

/** Returns { src, cover }: cover is a still from a video. */
export async function upload(member, file, kinds, onProgress) {
  const kind = kinds.find((k) => ACCEPT[k].includes(file.type) && file.type)
  if (!kind) throw new Error(/hei[cf]/i.test(file.type + file.name) ? "iPhone HEIC photos don't show in browsers. Save it as JPG and try again."
    : kinds.includes('video') ? 'Choose a picture (JPG, PNG, WebP, GIF, SVG) or a video (MP4, WebM).' : 'Choose a picture: JPG, PNG, WebP, GIF or SVG.')
  if (file.size > MAX_MB * 1048576) throw new Error(`This file is ${Math.round(file.size / 1048576)} MB. The limit is ${MAX_MB} MB${kind === 'video' ? '. For a longer video, put it on YouTube and paste the link.' : '.'}`)
  if (kind === 'image') return { src: await send(member, await shrink(file), file.name, onProgress) }
  const still = await firstFrame(file)
  const src = await send(member, file, file.name, onProgress)
  return { src, cover: still ? await send(member, still, file.name.replace(/\.[^.]*$/, '') + '-cover.webp').catch(() => '') : '' }
}

export async function listUploads(member) {
  const store = requireSupabase().storage.from(BUCKET)
  const { data, error } = await store.list(folder(member), { limit: 200, sortBy: { column: 'created_at', order: 'desc' } })
  if (error) throw error
  return (data || []).filter((f) => f.id).map((f) => ({ name: f.name.replace(/^\d+-/, ''), path: `${folder(member)}/${f.name}`, src: store.getPublicUrl(`${folder(member)}/${f.name}`).data.publicUrl }))
}
export async function removeUpload(path) {
  const { error } = await requireSupabase().storage.from(BUCKET).remove([path])
  if (error) throw error
}
