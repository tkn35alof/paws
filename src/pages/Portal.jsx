import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabaseReady, requireSupabase } from '../lib/supabase.js'
import { PAGES, fetchVisits, preloadPages, withoutOldSamples } from '../portfolio/portfolio.js'
import { loadDraft } from '../portfolio/draft.js'
import PortfolioView from '../portfolio/PortfolioView.jsx'
import Editor from '../portfolio/Editor.jsx'

/** The member's portfolio as clients see it, with the way into the editor. */
function Mine({ member, published }) {
  const [params] = useSearchParams()
  const asked = params.get('page')
  const [page, setPage] = useState(PAGES.some((p) => p.key === asked) ? asked : 'home')
  const [visits, setVisits] = useState(null)
  const [waiting, setWaiting] = useState(false)
  const [copied, setCopied] = useState(false)
  const top = window.self === window.top, link = `/portfolio/${member.slug}`

  useEffect(() => { fetchVisits(member.slug).then(setVisits) }, [member.slug])
  useEffect(() => { loadDraft(member).then((d) => setWaiting(Object.keys(d).length > 0), () => {}) }, [member])
  // The page's own menu asks for a page by its public address
  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin !== window.location.origin || e.data?.type !== 'paws:portfolio-nav') return
      const want = String(e.data.href || '').match(/^\/portfolio\/[^/]+(?:\/(\w+))?\/?$/)
      if (want && PAGES.some((p) => p.key === (want[1] || 'home'))) setPage(want[1] || 'home')
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])
  const copy = () => navigator.clipboard.writeText(window.location.origin + link).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000) }, () => {})

  return (
    <div className="pe pe-view">
      <header className="pe-top">
        {top && <Link className="pe-btn" to="/" reloadDocument>Exit</Link>}
        <span>{waiting ? 'You have changes that are not published yet. This is what clients see now.' : 'This is what clients see.'}{!member.published && ' They can\'t open it until it\'s shown on the team page.'}</span>
        <span className="pe-status" />
        {top && <button type="button" className="pe-btn" onClick={copy}>{copied ? 'Copied' : 'Copy client link'}</button>}
        <Link className="pe-btn pe-main" to={`/portal?edit=${page}`}>Edit</Link>
      </header>
      <main>
        {published[page] ? <PortfolioView slug={member.slug} page={page} content={published[page]} visits={visits} fill />
          : <p className="pe-none">This page isn't published yet, so clients can't see it. Press Edit to look at it and publish.</p>}
      </main>
    </div>
  )
}

/** "My portfolio": first how clients see it, then the editor (?edit=<page>). PAWS HQ shows this same page. */
export default function Portal() {
  const [params] = useSearchParams()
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
  const edit = params.get('edit')
  if (edit === null && Object.keys(published).length) return <Mine member={member} published={published} />
  const start = PAGES.some((p) => p.key === edit) ? edit : 'home'
  return <Editor member={member} setMember={setMember} published={published} setPublished={setPublished} start={start} back={edit === null ? '' : `/portal?page=${start}`} />
}
