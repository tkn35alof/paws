import { useEffect, useState } from 'react'
import { supabaseReady, requireSupabase } from '../lib/supabase.js'
import { Nav } from '../components/Nav.jsx'
import { Footer } from '../components/Footer.jsx'
import { HqFrame } from '../components/HqFrame.jsx'

const CONTACT_FORM = '/form/1' // the form in PAWS HQ (Forms); messages arrive in its Inbox
const LEAD = 'Tell us what’s slowing you down. We’ll reply within one business day.'

export default function Contact() {
  const [lead, setLead] = useState(LEAD)

  useEffect(() => {
    if (!supabaseReady) return
    requireSupabase().from('site_content').select('body').eq('key', 'contact').single()
      .then(({ data }) => { if (data?.body?.trim()) setLead(data.body.trim()) }, () => {})
  }, [])

  return (
    <div className="site">
      <div className="wrap"><Nav /></div>
      <main className="wrap s-about">
        <h1>Send us a message</h1>
        <p className="s-lead">{lead}</p>
        <p>Rather talk? <a href="/book">Book a free call</a>.</p>
        <HqFrame src={`${CONTACT_FORM}?look=dark`} title="Contact form" />
      </main>
      <Footer />
    </div>
  )
}
