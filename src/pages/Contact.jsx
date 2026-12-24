import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabaseReady, requireSupabase } from '../lib/supabase.js'
import { Page } from '../components/Page.jsx'
import { OurClock } from '../components/OurClock.jsx'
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
    <Page title="Send us a message" lead={lead} aside={<OurClock />}>
      <div className="p-form">
        <HqFrame src={`${CONTACT_FORM}?look=dark`} title="Contact form" />
        <p>Rather talk? <Link to="/#book" reloadDocument>Book a free call</Link>.</p>
      </div>
    </Page>
  )
}
