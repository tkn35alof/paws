import { Link } from 'react-router-dom'
import { t } from 'virtual:site-text'
import { Page } from '../components/Page.jsx'
import { OurClock } from '../components/OurClock.jsx'
import { HqFrame } from '../components/HqFrame.jsx'

const CONTACT_FORM = '/form/1' // the form in PAWS HQ (Forms); messages arrive in its Inbox

export default function Contact() {
  return (
    <Page title={t('contact.title')} lead={t('contact.lead')} aside={<OurClock />}>
      <div className="p-form">
        <HqFrame src={`${CONTACT_FORM}?look=dark`} title="Contact form" />
        <p>{t('contact.talk')} <Link to="/#book" reloadDocument>{t('contact.book')}</Link>.</p>
      </div>
    </Page>
  )
}
