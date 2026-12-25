import React, { useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Link, Navigate, Routes, Route, useLocation } from 'react-router-dom'
import { HQ, useDraft as showDraft } from 'virtual:site-text'
import './index.css'
import './site.css'
import { hqUrl } from './lib/member.js'
import { About } from './pages/About.jsx'
import Projects from './pages/Projects.jsx'
import Contact from './pages/Contact.jsx'
import Discovery from './pages/Discovery.jsx'
import Portal from './pages/Portal.jsx'
import Login from './pages/Login.jsx'
import PortfolioPage from './portfolio/PortfolioPage.jsx'

// Inside HQ's website editor the page waits for the draft, and every text says which one it is (public/edit.js)
async function editing() {
  if (window.self === window.top || !new URLSearchParams(location.search).has('edit')) return
  await new Promise((ok) => { const s = document.createElement('script'); s.src = '/edit.js'; s.dataset.hq = HQ; s.onload = s.onerror = ok; document.head.append(s) })
  const draft = await Promise.race([window.pawsDraft, new Promise((ok) => setTimeout(ok, 8000))])
  if (draft) showDraft(draft, (key, text) => React.createElement('x-t', { k: key }, text))
}

const start = () => ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <FromTheTop />
      <Routes>
        <Route path="/" element={<ToHome />} />
        <Route path="/about" element={<About />} />
        <Route path="/mission" element={<Navigate to="/about" replace />} />
        <Route path="/vision" element={<Navigate to="/about" replace />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/discovery" element={<Discovery />} />
        <Route path="/portal" element={<Portal />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<ToHq />} />
        <Route path="/portfolio/:slug/:page" element={<PortfolioPage />} />
        <Route path="/portfolio/:slug" element={<PortfolioPage />} />
        {/* Without this, any unknown URL renders a blank page — which is what
            a portfolio link pointing at a bad path used to do. */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
)
editing().then(start, start)

/** The old Admin page: members and invites are in PAWS HQ, under Setup > Team. */
function ToHq() {
  useEffect(() => { window.location.replace(hqUrl ? `${hqUrl}/#team` : '/') }, [])
  return null
}

/** The home page is its own ready-made page (public/index.html, see home/README.md), so links to it load it fresh. */
function ToHome() {
  useEffect(() => { window.location.reload() }, [])
  return null
}

/** A new page starts at its top, unless the link points at a part of it. */
function FromTheTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => { if (!hash) window.scrollTo({ top: 0, behavior: 'instant' }) }, [pathname])
  return null
}

/** Unknown route: show something rather than a white page. */
function NotFound() {
  return (
    <div style={{
      minHeight: '100vh', display: 'grid', placeItems: 'center', textAlign: 'center',
      background: '#0b0b14', color: '#f5f5f8', padding: 24,
    }}>
      <div>
        <p style={{ fontSize: 44, margin: 0, color: '#ff5a8a' }}>404</p>
        <h1 style={{ fontSize: 22, fontWeight: 600, margin: '10px 0 6px' }}>Page not found</h1>
        <p style={{ color: '#9a9aa5', margin: '0 0 20px' }}>
          That page doesn’t exist or the link is pointing somewhere else.
        </p>
        <Link
          className="btn"
          to="/" reloadDocument
          style={{
            display: 'inline-block', padding: '9px 18px', borderRadius: 999,
            border: '1px solid rgba(255,90,138,.55)', color: '#ff5a8a',
            textDecoration: 'none', fontSize: 14,
          }}
        >
          Back to Home
        </Link>
      </div>
    </div>
  )
}
// Cache bust Tue, Sep 29, 2026  3:57:48 PM
// Trigger deploy Wed, Sep 30, 2026  5:57:20 AM
// Force rebuild with env vars Wed, Sep 30, 2026  6:26:44 AM
