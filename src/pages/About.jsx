import { Link } from 'react-router-dom'
import { t, PEOPLE } from 'virtual:site-text'
import { Page, Part } from '../components/Page.jsx'
import { People } from '../components/People.jsx'

export function About() {
  return (
    <Page title={t('about.title')} lead={t('about.lead')}>
      <Part title={t('about.why.title')}><p>{t('about.why.text')}</p></Part>
      <Part title={t('about.who.title')}><p>{t('about.who.1')}</p><p>{t('about.who.2')}</p></Part>
      <People list={PEOPLE} />
      <Part title={t('about.expect.title')}>
        <ul>{[1, 2, 3, 4].map((n) => <li key={n}>{t(`about.expect.${n}`)}</li>)}</ul>
      </Part>
      <Part title={t('about.next.title')}><p>{t('about.next.text')}</p></Part>
      <div className="acts">
        <Link className="p-btn" to="/#book" reloadDocument>{t('about.book')}</Link>
        <Link className="plain" to="/#services" reloadDocument>{t('about.fix')}</Link>
      </div>
    </Page>
  )
}
