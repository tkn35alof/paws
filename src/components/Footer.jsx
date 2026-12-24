import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="foot-wrap">
          <div className="foot-col">
            <h4 style={{ color: 'var(--paws-ink)', textTransform: 'none', letterSpacing: '-0.02em', fontSize: 18, fontWeight: 700 }}>
              PAWS<span style={{ color: 'var(--paws-pink)' }}>.</span>
            </h4>
            <p style={{ fontSize: 14, color: 'var(--paws-ink-2)', maxWidth: 300, marginTop: 8 }}>
              Professional Allied Workforce Services. We set up and look after GoHighLevel and Shopify, so follow-up happens without you.
            </p>
          </div>
          <div className="foot-col">
            <h4>PAWS</h4>
            <Link to="/#day" reloadDocument>A day with it</Link>
            <Link to="/#services" reloadDocument>What we fix</Link>
            <Link to="/#how" reloadDocument>How it works</Link>
            <Link to="/projects">Work</Link>
            <Link to="/about">About</Link>
          </div>
          <div className="foot-col">
            <h4>Talk to us</h4>
            <a href="/book">Book a free call</a>
            <Link to="/contact">Send a message</Link>
            <Link to="/portal">Member portal</Link>
          </div>
        </div>
        <div className="foot-bottom">
          <span>© {new Date().getFullYear()} PAWS</span>
          <span>Philippines (GMT+8)</span>
        </div>
      </div>
    </footer>
  )
}
