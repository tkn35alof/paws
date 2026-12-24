import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabaseReady, requireSupabase } from '../lib/supabase.js'
import { Nav } from '../components/Nav.jsx'
import { Footer } from '../components/Footer.jsx'
import { HqFrame } from '../components/HqFrame.jsx'
import { LeadDemo } from '../components/LeadDemo.jsx'

const PROBLEMS = [
  { say: 'Leads go quiet before I get back to them.', fix: 'An instant reply, then follow-up that stops when they answer',
    more: 'New leads get a text or email right away, whatever form, ad or page they came from. If they don’t answer, the system checks in again over the next days. As soon as they reply or book, it stops.' },
  { say: 'People book a call, then don’t show up.', fix: 'Reminders, easy rescheduling and a second chance',
    more: 'Each booking gets reminders by email and text, with a link to move it. If someone misses the call, they get a friendly message to pick a new time.' },
  { say: 'I miss calls while I’m working.', fix: 'A text goes back to the caller straight away',
    more: 'The caller gets a message asking what they need, and a link to book. If you have a team, bookings can be shared between them in turn.' },
  { say: 'I answer the same questions all day.', fix: 'An AI agent for the common ones, and you for the rest',
    more: 'We set up chat and voice agents in GoHighLevel using your own answers. When a question needs a person, the conversation is passed to you.' },
  { say: 'Shoppers fill a cart and leave.', fix: 'Cart follow-up, order emails and the right apps for your store',
    more: 'We build your Shopify order emails and abandoned cart follow-up, and set up the apps your store needs. We also handle bulk product updates, variants and inventory data.' },
  { say: 'Our GoHighLevel accounts are a mess.', fix: 'Whole sub-accounts, set up properly and looked after',
    more: 'Custom fields, pipelines, calendars, snapshots, workflows, domains, email setup and A2P registration for texting. We can clean up one account or manage several.' },
  { say: 'I copy the same details from one tool to another.', fix: 'Your tools pass the details along themselves',
    more: 'We connect GoHighLevel, Shopify and the other tools you use with webhooks, Zapier or Make, so a new lead or order shows up where you need it.' },
]

const STEPS = [
  ['We talk', 'A free 30-minute call. Tell us what eats your week, and show us your setup if you have one.'],
  ['You get a plan', 'We send your options in writing, with a price for each. Nothing starts until you approve it.'],
  ['We build and test it', 'We send test leads through every step before your real customers see it.'],
  ['We keep it running', 'If you want us to stay on, we fix, adjust and add to it month by month.'],
]

const QUESTIONS = [
  ['How much does it cost?', 'The first call is free. After that you choose: a project with a fixed price agreed in writing, or a set monthly rate for ongoing work. You approve the price before we start.'],
  ['What if I don’t know what I need?', 'That’s fine. Tell us what takes up your time or where you lose people. We’ll come back with a few options, the good and bad of each, and what they cost.'],
  ['Can you fix an account someone else built?', 'Yes. We start with an audit: a list of what’s wrong, the most important first, with a price for each fix.'],
  ['Who will do the work?', 'Jhuriel leads your project. If it needs more hands, we ask you first, then introduce the specialist who’ll help. You can talk to them directly.'],
  ['Will our working hours match?', 'We’re in the Philippines (GMT+8) and work hours that overlap the US and Australia. Solar backup keeps us online when the power goes out.'],
]

export default function Home() {
  const [members, setMembers] = useState([])
  const [testimonials, setTestimonials] = useState([])
  const { hash } = useLocation()

  useEffect(() => {
    if (!supabaseReady) return
    const db = requireSupabase()
    ;(async () => {
      try {
        const [{ data: m }, { data: t }] = await Promise.all([
          db.from('members').select('*').eq('published', true).order('display_order'),
          db.from('testimonials').select('*').eq('published', true).order('display_order'),
        ])
        setMembers(m || [])
        setTestimonials(t || [])
      } catch { /* the page reads fine without them */ }
    })()
  }, [])

  // Menu links like /#services, also when coming from another page
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView() }, [hash])

  return (
    <div className="site">
      <div className="wrap"><Nav /></div>

      <header className="s-hero wrap">
        <div className="s-hero-copy">
          <h1>We build the <span className="s-nobreak">follow-up</span> you never have time for.</h1>
          <p>
            PAWS sets up GoHighLevel and Shopify so new leads get a reply, calls get booked
            and carts get a reminder, even when you’re busy or asleep.
          </p>
          <div className="s-actions">
            <a className="btn btn-pink" href="#work"><span>Book a free call</span></a>
            <a className="s-link" href="#services">See what we fix</a>
          </div>
        </div>
        <LeadDemo />
      </header>

      <section className="s-proof">
        <div className="wrap">
          <p>
            We’ve looked after around <strong>15 GoHighLevel <span className="s-nobreak">sub-accounts</span></strong>, up to 7 of them for one client.
            On one recent build, the client’s manual work dropped by <strong>about 60%</strong>.
          </p>
          <p className="s-proof-sub">Our clients are mostly coaches, consultants and online stores in the US, Australia and Switzerland.</p>
        </div>
      </section>

      <section className="s-sec wrap" id="services">
        <div className="s-head">
          <h2>Which one sounds like your week?</h2>
          <p>Open the one that’s bothering you to see what we’d set up.</p>
        </div>
        <div className="s-problems">
          {PROBLEMS.map((p, i) => (
            <details key={p.say} open={i === 0}>
              <summary><span className="s-say">{p.say}</span><span className="s-fix">{p.fix}</span></summary>
              <p>{p.more}</p>
            </details>
          ))}
        </div>
        <p className="s-after">Something else? <a href="#work">Tell us on a call</a> or <Link to="/contact">send a message</Link>.</p>
      </section>

      <section className="s-sec s-band" id="how">
        <div className="wrap">
          <div className="s-head"><h2>From first call to running on its own</h2></div>
          <ol className="s-steps">
            {STEPS.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
          </ol>
          <div className="s-ways">
            <div>
              <h3>Per project</h3>
              <p>A written scope, a fixed price and a timeline. Good for a new setup, a clean-up or one small fix.</p>
            </div>
            <div>
              <h3>Monthly</h3>
              <p>Part-time or full-time hours on your systems at a set rate. Good when you want someone who already knows your accounts.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="s-sec wrap s-team" id="team">
        <div className="s-head">
          <h2>You’ll know who’s doing your work</h2>
          <p>
            Jhuriel Guerra leads PAWS and your project. When there’s more work than one person should take on, we tell you
            and ask first. If you agree, a specialist from our team of 7 joins. You talk to them directly, and Jhuriel stays
            involved to support the work, follow the progress and check the quality.
          </p>
          <p><Link className="s-link" to="/about">More about PAWS</Link></p>
        </div>
        {members.length > 0 && (
          <div className="team-row">
            {members.map((m) => (
              <Link key={m.id} className="member-card" to={`/portfolio/${m.slug}`}>
                {m.photo_std ? <img className="member-photo" src={m.photo_std} alt="" loading="lazy" /> : <div className="member-photo" />}
                <div className="s-member">
                  <h3>{m.display_name}</h3>
                  <div className="role">{m.tagline || (m.role_tags || []).join(', ')}</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {testimonials.length > 0 && (
        <section className="s-sec s-band">
          <div className="wrap">
            <div className="s-head"><h2>What clients say</h2></div>
            <div className="s-quotes">
              {testimonials.map((t) => (
                <figure key={t.id}>
                  <blockquote>{t.body}</blockquote>
                  <figcaption>{t.author_name}{t.author_title ? `, ${t.author_title}` : ''}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="s-sec wrap s-faq" id="questions">
        <div className="s-head"><h2>Questions people ask first</h2></div>
        <div>
          {QUESTIONS.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </section>

      <section className="s-sec s-band" id="work">
        <div className="wrap">
          <div className="s-head">
            <h2>Tell us what’s eating your week</h2>
            <p>Pick a time for a free 30-minute call. If we can help, you get a clear plan. If we can’t, we’ll say so.</p>
          </div>
          <HqFrame src="/book?look=dark" title="Book a free call" />
          <p className="s-after">Rather write? <Link to="/contact">Send a message</Link> and we’ll reply within one business day.</p>
        </div>
      </section>

      <Footer />
    </div>
  )
}
