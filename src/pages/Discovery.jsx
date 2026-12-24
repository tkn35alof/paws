import { Link } from 'react-router-dom'
import { Nav } from '../components/Nav.jsx'
import { Footer } from '../components/Footer.jsx'

// For people who have booked: https://getpawsops.com/discovery
export default function Discovery() {
  return (
    <div className="site">
      <div className="wrap"><Nav /></div>
      <main className="wrap s-about">
        <h1>Thanks for booking. Here’s what happens next.</h1>
        <p className="s-lead">The call takes about 30 minutes. You don’t need slides or a brief.</p>
        <h2>On the call</h2>
        <ol>
          <li>You show us how a lead or an order moves through your business today.</li>
          <li>We find where time or customers get lost, and which one to fix first.</li>
          <li>We talk through the options. You get them in writing afterwards, with a price for each.</li>
        </ol>
        <h2>Helpful to have ready</h2>
        <ul>
          <li>The tools you use, such as GoHighLevel, Shopify or your booking calendar</li>
          <li>One task you’d love to never do by hand again</li>
        </ul>
        <div className="s-actions">
          <a className="btn btn-pink" href="/book"><span>Pick another time</span></a>
          <Link className="s-link" to="/contact">Send us a message</Link>
        </div>
      </main>
      <Footer />
    </div>
  )
}
