import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabaseReady, requireSupabase } from '../lib/supabase.js'
import { Page } from '../components/Page.jsx'

export default function Projects() {
  const [projects, setProjects] = useState([])
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(supabaseReady)
  useEffect(() => {
    if (!supabaseReady) return
    const db = requireSupabase()
    ;(async () => {
      try {
        const [{ data: projData }, { data: memData }] = await Promise.all([
          db.from('projects').select('*').eq('published', true).order('display_order'),
          db.from('members').select('id, display_name').eq('published', true),
        ])
        setProjects(projData || [])
        setMembers(memData || [])
      } catch { /* shown as empty */ }
      setLoading(false)
    })()
  }, [])
  function teamNames(p) {
    if (!p.show_team_public) return []
    return (p.member_ids || []).map((id) => members.find((m) => m.id === id)?.display_name).filter(Boolean)
  }
  const empty = !loading && projects.length === 0
  return (
    <Page title="Our work" lead={empty ? 'Much of what we build sits inside our clients’ private accounts, so we’d rather show you than post it here.' : ''}>
      {loading ? <p>Loading…</p> : empty ? (
        <>
          <p>Book a free call and we’ll walk you through how we’d build something like it for you.</p>
          <div className="acts">
            <Link className="p-btn" to="/#book" reloadDocument>Book a free call</Link>
            <Link className="plain" to="/#day" reloadDocument>See a day with it</Link>
          </div>
        </>
      ) : (
        <div className="p-projects">
          {projects.map((p) => {
            const team = teamNames(p)
            return (
              <article key={p.id}>
                {p.cover_image && <img src={p.cover_image} alt="" loading="lazy" />}
                <h2>{p.title}</h2>
                <p>{p.summary}</p>
                {team.length > 0 && <p className="p-by">By {team.join(', ')}</p>}
              </article>
            )
          })}
        </div>
      )}
    </Page>
  )
}
