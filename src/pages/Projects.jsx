import { Link } from 'react-router-dom'
import { t, PROJECTS } from 'virtual:site-text'
import { Page } from '../components/Page.jsx'

export default function Projects() {
  if (!PROJECTS.length) return (
    <Page title={t('projects.title')} lead={t('projects.none.lead')}>
      <p>{t('projects.none.text')}</p>
      <div className="acts">
        <Link className="p-btn" to="/#book" reloadDocument>{t('projects.none.book')}</Link>
        <Link className="plain" to="/#day" reloadDocument>{t('projects.none.day')}</Link>
      </div>
    </Page>
  )
  return (
    <Page title={t('projects.title')} lead={t('projects.lead')}>
      <div className="p-projects">
        {PROJECTS.map((p, i) => (
          <article key={i}>
            {p.image && <img src={p.image} alt={p.alt || ''} loading="lazy" />}
            <h2>{p.title}</h2>
            <p style={{ whiteSpace: 'pre-line' }}>{p.summary}</p>
            {p.by && <p className="p-by">By {p.by}</p>}
          </article>
        ))}
      </div>
    </Page>
  )
}
