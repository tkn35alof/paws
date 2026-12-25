import { useEffect, useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabaseReady, requireSupabase } from '../lib/supabase.js'
import { HIDDEN } from 'virtual:site-text'
import { hqName, hqUrl, isAdmin, openHq } from '../lib/member.js'

export function Nav() {
  const [user, setUser] = useState(null)
  const [hasAdminAccess, setHasAdminAccess] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()
  const menuRef = useRef(null)

  useEffect(() => {
    if (!supabaseReady) return
    const db = requireSupabase()
    let mounted = true
    ;(async () => {
      const { data: { user: authUser } } = await db.auth.getUser()
      if (!mounted) return
      setUser(authUser)
      if (authUser) {
        const admin = await isAdmin(authUser.id)
        if (mounted) setHasAdminAccess(admin)
      }
    })()
    const { data: sub } = db.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user || null)
      if (!session) { setHasAdminAccess(false); setMenuOpen(false) }
    })
    return () => { mounted = false; sub.subscription.unsubscribe() }
  }, [])

  useEffect(() => {
    function onClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false)
    }
    if (menuOpen) document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [menuOpen])

  // Close menu on navigation
  function navigateAndClose(to) {
    setMenuOpen(false)
    navigate(to)
  }

  async function signOut() {
    if (!supabaseReady) return
    const db = requireSupabase()
    await db.auth.signOut()
    setUser(null); setHasAdminAccess(false); setMenuOpen(false)
    window.location.href = '/'
  }

  const links = [
    { to: '/#day', label: 'A day with it' },
    { to: '/#services', label: 'What we fix' },
    { to: '/#how', label: 'How it works', part: 'how' },
    { to: '/#team', label: 'Team', part: 'team' },
    { to: '/projects', label: 'Work' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ].filter((l) => !HIDDEN.includes(l.part))

  return (
    <nav className="nav">
      <Link className="brand" to="/" reloadDocument>PAWS<span className="brand-dot">.</span></Link>

      <div className="nav-right" ref={menuRef}>
        <div className="nav-links">
          {links.map((l) => <Link key={l.to} to={l.to} reloadDocument={l.to.startsWith('/#')}>{l.label}</Link>)}
        </div>
        {!user && <Link to="/login" className="nav-signin">Sign in</Link>}
        <a className="btn nav-book" href="/book"><span>Book a call</span></a>
        {/* Visitors need it on a phone only; members always have their account in it */}
        <button
          type="button"
          className={`nav-burger${user ? '' : ' for-phone'}`}
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Menu"
          aria-expanded={menuOpen}
        >
          <span className="burger-line"></span>
          <span className="burger-line"></span>
          <span className="burger-line"></span>
        </button>
        {menuOpen && (
          <div className="nav-dropdown">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                reloadDocument={l.to.startsWith('/#')}
                onClick={() => setMenuOpen(false)}
                className="nav-dd-item"
              >
                <span className="nav-dd-icon">◈</span>
                {l.label}
              </Link>
            ))}
            <Link
              to={user ? '/portal' : '/login'}
              onClick={() => setMenuOpen(false)}
              className="nav-dd-item"
            >
              <span className="nav-dd-icon">◈</span>
              {user ? 'My portfolio' : 'Sign in'}
            </Link>
            {user && hqUrl && (
              <button onClick={() => { setMenuOpen(false); openHq() }} className="nav-dd-item">
                <span className="nav-dd-icon">◈</span>
                {hqName}
              </button>
            )}
            {hasAdminAccess && (
              <Link
                to="/admin"
                onClick={() => setMenuOpen(false)}
                className="nav-dd-item admin"
              >
                <span className="nav-dd-icon">⚙</span>
                Admin
              </Link>
            )}
            {user && (
              <button
                onClick={signOut}
                className="nav-dd-item signout"
              >
                <span className="nav-dd-icon">↛</span>
                Sign out
              </button>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}