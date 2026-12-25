import { Link } from 'react-router-dom'
import { t } from 'virtual:site-text'
import { Page, Part } from '../components/Page.jsx'

// For people who have booked: https://getpawsops.com/discovery
export default function Discovery() {
  return (
    <Page title={t('discovery.title')} lead={t('discovery.lead')}>
      <Part title={t('discovery.call.title')}><ol>{[1, 2, 3].map((n) => <li key={n}>{t(`discovery.call.${n}`)}</li>)}</ol></Part>
      <Part title={t('discovery.ready.title')}><ul>{[1, 2].map((n) => <li key={n}>{t(`discovery.ready.${n}`)}</li>)}</ul></Part>
      <div className="acts">
        <Link className="p-btn" to="/#book" reloadDocument>{t('discovery.again')}</Link>
        <Link className="plain" to="/contact">{t('discovery.write')}</Link>
      </div>
    </Page>
  )
}
