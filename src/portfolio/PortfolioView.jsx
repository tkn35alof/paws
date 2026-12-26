import { useEffect, useRef, useState } from 'react'
import { buildPageDocument, fetchTemplate, pageSrcdoc, showVisits } from './portfolio.js'

/**
 * A member's portfolio page as clients see it. The template and the member's
 * content become one document in an iframe, so its styles and scripts run on
 * their own and can't clash with the PAWS app.
 */
export default function PortfolioView({ slug, page, content, visits, fill }) {
  const frame = useRef(null)
  const [srcdoc, setSrcdoc] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setError('')
    setLoading(true)
    fetchTemplate(page).then((template) => {
      if (!cancelled) setSrcdoc(pageSrcdoc(buildPageDocument({ template, content, slug }), { title: `${slug} · ${page}` }))
    }).catch((e) => { if (!cancelled) setError(e.message || 'Failed to load the portfolio page.') })
    // Never let the loading cover stick if the iframe doesn't report that it loaded
    const t = setTimeout(() => setLoading(false), 6000)
    return () => { cancelled = true; clearTimeout(t) }
  }, [slug, page, content])

  // The count arrives on its own; the page doesn't wait for it
  useEffect(() => { if (visits) showVisits(frame.current?.contentDocument, visits) }, [visits, loading])

  if (error) return <div style={{ padding: 40, color: 'var(--paws-ink-2)' }}>{error}</div>
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <iframe
        ref={frame}
        srcDoc={srcdoc}
        title={`Portfolio: ${page}`}
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
        onLoad={() => { if (srcdoc) setLoading(false) }}
        style={{ width: '100%', height: fill ? '100%' : 'calc(100vh - 48px)', minHeight: fill ? 0 : 420, border: 'none', display: 'block', background: 'transparent' }}
      />
      {loading && (
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: '#0b0b14' }}>
          <div style={{ width: 34, height: 34, borderRadius: '50%', border: '3px solid rgba(255,90,138,.2)', borderTopColor: '#ff5a8a', animation: 'paws-spin 0.8s linear infinite' }} />
          <style>{'@keyframes paws-spin{to{transform:rotate(360deg)}}'}</style>
        </div>
      )}
    </div>
  )
}
