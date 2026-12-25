import { Link } from 'react-router-dom'
import { t, HIDDEN } from 'virtual:site-text'

export function Footer() {
  return (
    <footer className="foot">
      <div>
        <p className="logo">PAWS<span>.</span></p>
        <p>{t('home.foot.about')}</p>
      </div>
      <nav aria-label="Site">
        <h2>PAWS</h2>
        <Link to="/#day" reloadDocument>A day with it</Link>
        <Link to="/#services" reloadDocument>What we fix</Link>
        {!HIDDEN.includes('how') && <Link to="/#how" reloadDocument>How it works</Link>}
        {!HIDDEN.includes('team') && <Link to="/#team" reloadDocument>Our team</Link>}
        <Link to="/projects">Work</Link>
        <Link to="/about">About</Link>
      </nav>
      <nav aria-label="Contact">
        <h2>Talk to us</h2>
        <Link to="/#book" reloadDocument>Book a free call</Link>
        <Link to="/contact">Send a message</Link>
        <Link to="/portal">Member portal</Link>
      </nav>
      <p className="base"><span>© {new Date().getFullYear()} PAWS</span><span>Philippines (GMT+8)</span></p>
    </footer>
  )
}
