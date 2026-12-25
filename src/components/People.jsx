import { Link } from 'react-router-dom'

/** People on the team, from HQ (Website, Team). Keep in step with people() in site/plugin.js */
export function People({ list }) {
  if (!list.length) return null
  return (
    <ul className="people">
      {list.map((x, i) => (
        <li key={i}>
          {x.image ? <img className="photo" src={x.image} alt="" loading="lazy" />
            : <span className="photo" aria-hidden="true">{x.name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()}</span>}
          <h3>{x.name}</h3>
          <p className="role">{x.role}</p>
          {x.text && <p>{x.text}</p>}
          {x.portfolio && <p><Link to={`/portfolio/${encodeURIComponent(x.portfolio)}`}>See portfolio</Link></p>}
        </li>
      ))}
    </ul>
  )
}
