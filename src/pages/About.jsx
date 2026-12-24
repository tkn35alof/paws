import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabaseReady, requireSupabase } from '../lib/supabase.js'
import { Nav } from '../components/Nav.jsx'
import { Footer } from '../components/Footer.jsx'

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
    <div className="site">
      <div className="wrap"><Nav /></div>
      <main className="wrap s-about">
        <h1>We do the work behind the work.</h1>
        <p className="s-lead">{lead}</p>

        <h2>Why we do this</h2>
        <p>
          Good businesses lose people for small reasons. A reply goes out a day late. A reminder gets forgotten. An order
          detail never makes it to the next tool. Those jobs are easy to do once and hard to do every day, so we build
          systems that do them every time.
        </p>

        <h2>Who you’ll work with</h2>
        <p>
          Jhuriel Guerra leads PAWS. Jhuriel started using GoHighLevel in 2022 and has worked on it for clients since 2023,
          looking after around 15 sub-accounts, up to 7 of them for one client. That covers the whole account: custom fields, pipelines,
          snapshots, workflows, AI agents, domains and A2P registration for texting. Jhuriel also builds Shopify automations.
        </p>
        <p>
          Behind Jhuriel is a team of 7. We bring in a teammate only after you agree, and you talk to them directly.
        </p>

        <h2>What you can expect from us</h2>
        <ul>
          <li>We look at your setup before we suggest anything.</li>
          <li>You get options with the good and bad of each, so you can choose.</li>
          <li>You see the price in writing before we start.</li>
          <li>If we’re not the right people for it, we tell you.</li>
        </ul>

        <h2>Where we’re going</h2>
        <p>We want to stay with the businesses we help, and grow the team only as fast as we can keep the quality up.</p>

        <div className="s-actions">
          <Link className="btn btn-pink" to="/#book" reloadDocument><span>Book a free call</span></Link>
          <Link className="s-link" to="/#services" reloadDocument>See what we fix</Link>
        </div>
      </main>
      <Footer />
    </div>
  )
}
