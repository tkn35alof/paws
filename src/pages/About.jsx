import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabaseReady, requireSupabase } from '../lib/supabase.js'
import { Page, Part } from '../components/Page.jsx'

// The text the site started with. Until someone writes their own in Admin, the lead below is shown instead.
const STARTER = 'PAWS is a coordinated team of multi-skilled professionals delivering real work for international clients.'
const LEAD = 'PAWS is a small team in the Philippines that sets up and looks after GoHighLevel and Shopify for businesses overseas.'

export function About() {
  const [lead, setLead] = useState(LEAD)
  useEffect(() => {
    if (!supabaseReady) return
    requireSupabase().from('site_content').select('body').eq('key', 'about').single().then(({ data }) => {
      const body = data?.body?.trim()
      if (body && body !== STARTER) setLead(body)
    }, () => {})
  }, [])
  return (
    <Page title="We do the work behind the work." lead={lead}>
      <Part title="Why we do this">
        <p>
          Good businesses lose people for small reasons. A reply goes out a day late. A reminder gets forgotten. An order
          detail never makes it to the next tool. Those jobs are easy to do once and hard to do every day, so we build
          systems that do them every time.
        </p>
      </Part>
      <Part title="Who you’ll work with">
        <p>
          Jhuriel Guerra leads PAWS. Jhuriel started using GoHighLevel in 2022 and has worked on it for clients since 2023,
          looking after around 15 sub-accounts, up to 7 of them for one client. That covers the whole account: custom fields, pipelines,
          snapshots, workflows, AI agents, domains and A2P registration for texting. Jhuriel also builds Shopify automations.
        </p>
        <p>
          Behind Jhuriel is a team of 7, plus a community of freelancers we can call on. We bring someone in only after you agree, and you talk to them directly.
        </p>
      </Part>
      <Part title="What you can expect from us">
        <ul>
          <li>We look at your setup before we suggest anything.</li>
          <li>You get options with the good and bad of each, so you can choose.</li>
          <li>You get a written proposal with the price before we start.</li>
          <li>If we’re not the right people for it, we tell you.</li>
        </ul>
      </Part>
      <Part title="Where we’re going">
        <p>We want to stay with the businesses we help, and grow the team only as fast as we can keep the quality up.</p>
      </Part>
      <div className="acts">
        <Link className="p-btn" to="/#book" reloadDocument>Book a free call</Link>
        <Link className="plain" to="/#services" reloadDocument>See what we fix</Link>
      </div>
    </Page>
  )
}
