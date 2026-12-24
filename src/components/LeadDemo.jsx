import { useEffect, useRef, useState } from 'react'

// The home page's example: the visitor picks their kind of business and follows one lead through it.
// who: 'them' (the lead), 'us' (a message the system sends), 'note' (something that happens in the account)
const SCENES = [
  { key: 'coach', tab: 'Coaching', title: 'Someone finds you on a Tuesday night',
    steps: [
      ['9:47 PM', 'note', 'Maya fills in the form on your page. Her details are saved in your CRM.'],
      ['9:47 PM', 'us', 'Hi Maya, thanks for reaching out! What would you like to work on first?'],
      ['9:49 PM', 'them', 'Getting steadier clients. Some months are really quiet.'],
      ['9:50 PM', 'us', 'That makes sense. Here are some open times for a call this week.'],
      ['9:52 PM', 'note', 'Maya books Thursday at 10 AM. Her reminders are set.'],
    ],
    end: 'You wake up to a booked call.', without: 'Without it, Maya waits until morning and messages two other coaches.' },
  { key: 'store', tab: 'Online store', title: 'A shopper leaves with a full cart',
    steps: [
      ['2:10 PM', 'note', 'Sam adds a jacket to the cart, then closes the tab.'],
      ['3:10 PM', 'us', 'Hi Sam, your jacket is still in your cart. Any questions before you order?'],
      ['3:32 PM', 'them', 'Does it run small?'],
      ['3:33 PM', 'us', 'A little, so most people size up. Here is the size guide and your cart.'],
      ['3:40 PM', 'note', 'Sam orders. The other cart reminders stop.'],
    ],
    end: 'The order comes in and your list stays clean.', without: 'Without it, the cart sits there and nobody finds out why.' },
  { key: 'service', tab: 'Service business', title: 'The phone rings while you are on a job',
    steps: [
      ['11:05 AM', 'note', 'You miss a call from a new number.'],
      ['11:05 AM', 'us', 'Sorry we missed you! What can we help with?'],
      ['11:07 AM', 'them', 'I need a quote for a leaking roof.'],
      ['11:08 AM', 'us', 'We can take a look. Pick a time that suits you here.'],
      ['11:12 AM', 'note', 'The visit is booked. After the job, a review request goes out.'],
    ],
    end: 'You finish the job and the next one is already booked.', without: 'Without it, they call the next name on the list.' },
  { key: 'agency', tab: 'Agency', title: 'You sign a new client',
    steps: [
      ['Setup', 'note', 'A new GoHighLevel sub-account is made from your snapshot.'],
      ['Setup', 'note', 'The client’s name, links and hours go in once and show up everywhere.'],
      ['Setup', 'note', 'Their domain, email and A2P registration for texting are set up.'],
      ['Test', 'them', 'Hi, this is a test lead. Can I book a call?'],
      ['Test', 'us', 'Of course! Pick a time here.'],
    ],
    end: 'The account goes live after the test lead gets through.', without: 'Without it, every new client is another account built by hand.' },
]

export function LeadDemo() {
  const [at, setAt] = useState(0)
  const [run, setRun] = useState(0) // a new number plays the scene again
  const [seen, setSeen] = useState(false) // on a phone it's below the first screen: wait until it's looked at
  const panel = useRef(null)
  const tabs = useRef([])
  const s = SCENES[at]

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { rootMargin: '0px 0px -25% 0px' })
    io.observe(panel.current)
    return () => io.disconnect()
  }, [])

  function choose(i, focus) {
    setAt(i); setRun((n) => n + 1)
    if (focus) tabs.current[i]?.focus()
  }
  function onKey(e) {
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: SCENES.length - 1 }[e.key]
    if (to === undefined) return
    e.preventDefault()
    choose((to + SCENES.length) % SCENES.length, true)
  }

  return (
    <div className="demo">
      <p className="demo-ask" id="demo-ask">What kind of business do you run?</p>
      <div className="demo-tabs" role="tablist" aria-labelledby="demo-ask" onKeyDown={onKey}>
        {SCENES.map((x, i) => (
          <button key={x.key} ref={(el) => { tabs.current[i] = el }} type="button" role="tab" id={`demo-tab-${x.key}`}
            aria-selected={i === at} aria-controls="demo-panel" tabIndex={i === at ? 0 : -1} onClick={() => choose(i)}>{x.tab}</button>
        ))}
      </div>
      <div ref={panel} className={`demo-panel${seen ? ' seen' : ''}`} role="tabpanel" id="demo-panel" aria-labelledby={`demo-tab-${s.key}`}>
        <div className="demo-top">
          <h2>{s.title}</h2>
          <button type="button" className="demo-again" onClick={() => setRun((n) => n + 1)}>Play again</button>
        </div>
        <ol key={`${s.key}-${run}`} className="demo-steps">
          {s.steps.map(([time, who, text], i) => (
            <li key={i} className={`demo-step ${who}`} style={{ '--i': i }}>
              <span className="demo-time">{time}</span>
              <span className="demo-text">
                {who !== 'note' && <span className="sr-only">{who === 'us' ? 'Your system: ' : 'The lead: '}</span>}
                {text}
              </span>
            </li>
          ))}
          <li className="demo-end" style={{ '--i': s.steps.length }}><strong>{s.end}</strong><span>{s.without}</span></li>
        </ol>
      </div>
      <p className="demo-foot">An example with made-up people. Yours is built around how you work.</p>
    </div>
  )
}
