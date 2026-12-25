import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabaseReady, requireSupabase } from '../lib/supabase.js'
import { preloadPages, withoutOldSamples } from '../portfolio/portfolio.js'
import Editor from '../portfolio/Editor.jsx'

/** "My portfolio": the signed-in member's own portfolio in the editor. PAWS HQ shows this same page. */
export default function Portal() {
  const [member, setMember] = useState(null)
  const [published, setPublished] = useState(null)
  const [note, setNote] = useState('')

  useEffect(() => {
    if (!supabaseReady) { setNote('Supabase not configured.'); return }
    let gone = false
    ;(async () => {
      const db = requireSupabase()
      const { data: { user } } = await db.auth.getUser()
      if (gone) return
      if (!user) { setNote('signin'); return }
      preloadPages()
      const [who, rows] = await Promise.all([
        db.from('members').select('*').eq('id', user.id).single(),
        db.from('portfolio_pages').select('page_key, content').eq('member_id', user.id),
      ])
      if (gone) return
      // Never open the editor on pages that didn't load: publishing would replace them with nothing
      if (who.error || rows.error) { setNote("Your portfolio didn't load. Refresh to try again."); return }
      setPublished(Object.fromEntries(rows.data.map((r) => [r.page_key, withoutOldSamples(r.content)])))
      setMember(who.data)
    })().catch(() => { if (!gone) setNote("Your portfolio didn't load. Refresh to try again.") })
    return () => { gone = true }
  }, [])

  if (note === 'signin') {
    return (
      <div className="wrap" style={{ padding: 120 }}>
        <p>You need to sign in to edit your portfolio.</p>
        <Link className="btn" to="/login">Sign in</Link>
      </div>
    )
  }
  if (!member) return <div style={{ padding: 120, color: 'var(--paws-ink-2)' }}>{note || 'Loading…'}</div>
  return <Editor member={member} setMember={setMember} published={published} setPublished={setPublished} />
}
