import { Link } from 'react-router-dom'
import { Page, Part } from '../components/Page.jsx'

// For people who have booked: https://getpawsops.com/discovery
export default function Discovery() {
  return (
    <Page title="Thanks for booking. Here’s what happens next." lead="The call takes about 30 minutes. You don’t need slides or a brief.">
      <Part title="On the call">
        <ol>
          <li>You show us how a lead or an order moves through your business today.</li>
          <li>We find where time or customers get lost, and which one to fix first.</li>
          <li>We talk through the options. You get a written proposal afterwards, with a price for each.</li>
        </ol>
      </Part>
      <Part title="Helpful to have ready">
        <ul>
          <li>The tools you use, such as GoHighLevel, Shopify or your booking calendar</li>
          <li>One task you’d love to never do by hand again</li>
        </ul>
      </Part>
      <div className="acts">
        <Link className="p-btn" to="/#book" reloadDocument>Pick another time</Link>
        <Link className="plain" to="/contact">Send us a message</Link>
      </div>
    </Page>
  )
}
