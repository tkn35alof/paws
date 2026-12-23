import { useEffect, useState } from 'react'
import { supabaseReady, requireSupabase } from '../lib/supabase.js'
import { Nav } from '../components/Nav.jsx'
import { Footer } from '../components/Footer.jsx'
import { HqFrame } from '../components/HqFrame.jsx'

const CONTACT_FORM = '/form/1' // the form in PAWS HQ (Forms); messages arrive in its Inbox

export default function Contact() {
  const [body, setBody] = useState(null)  // null = loading

  useEffect(() => {
    if (!supabaseReady) return
    const db = requireSupabase()
    ;(async () => {
      const { data } = await db.from('site_content').select('body').eq('key', 'contact').single()
      setBody(data?.body || '')
    })()
  }, [])

  return (
    <div className="wrap">
      <Nav />
      <section className="section">
        <h1>Contact</h1>
        {body && body.trim() !== '' && (
          <div style={{ maxWidth: 720, fontSize: 19, lineHeight: 1.7, whiteSpace: 'pre-wrap', marginBottom: 32 }}>
            {body}
          </div>
        )}

        <h2 style={{ fontSize: 24, margin: '32px 0 16px' }}>Send a message</h2>
        <p style={{ maxWidth: 560, color: 'var(--paws-ink-2)', marginBottom: 20, fontSize: 15, lineHeight: 1.6 }}>
          Fill in the form below and we will get back to you. To talk instead, <a href="/book" style={{ color: 'var(--paws-pink)' }}>book a call</a>.
        </p>
        <div style={{ maxWidth: 760 }}>
          <HqFrame src={`${CONTACT_FORM}?look=dark`} title="Contact form" />
        </div>
      </section>
      <Footer />
    </div>
  )
}