import { Nav } from './Nav.jsx'
import { Footer } from './Footer.jsx'

/** Every public page except the home page: the menu, a title under the stars, the content, the footer. */
export function Page({ title, lead, aside, children }) {
  return (
    <div className="site">
      <div className="nav-place"><Nav /></div>
      <main>
        <header className="p-top">
          <i className="stars" />
          <div className="inner">
            <div><h1>{title}</h1>{lead && <p className="lead">{lead}</p>}</div>
            {aside}
          </div>
        </header>
        <div className="inner p-body">{children}</div>
      </main>
      <Footer />
    </div>
  )
}

/** A heading with its text beside it (below it on a phone) */
export function Part({ title, children }) {
  return <section className="p-part"><h2>{title}</h2><div>{children}</div></section>
}
