import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabaseReady, requireSupabase } from '../lib/supabase.js'
import { Nav } from '../components/Nav.jsx'
import { Footer } from '../components/Footer.jsx'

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
  return (
    <div className="site">
      <div className="wrap"><Nav /></div>
      <main className="wrap s-about s-work">
        <h1>Our work</h1>
        {loading ? <p>Loading…</p> : projects.length === 0 ? (
          <>
            <p className="s-lead">Much of what we build sits inside our clients’ private accounts, so we’d rather show you than post it here.</p>
            <p>Book a free call and we’ll walk you through how we’d build something like it for you.</p>
            <div className="s-actions"><Link className="btn btn-pink" to="/#book" reloadDocument><span>Book a free call</span></Link></div>
          </>
        ) : (
          <div className="s-projects">
            {projects.map((p) => {
              const team = teamNames(p)
              return (
                <article key={p.id}>
                  {p.cover_image && <img src={p.cover_image} alt="" loading="lazy" />}
                  <h2>{p.title}</h2>
                  <p>{p.summary}</p>
                  {team.length > 0 && <p className="s-by">By {team.join(', ')}</p>}
                </article>
              )
            })}
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
