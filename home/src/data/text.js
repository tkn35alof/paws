// Every text on the home page that can be edited in HQ (Website), in the order it appears on the page.
// The page is built with a marker in place of each text (%%key%%); the main site's build swaps in the published
// wording, or the text below when nobody changed it. Don't rename a key: edits already made would be lost.
import { BUSINESSES as KINDS, DAY as DAYS } from './day.js'
import { NIGHT as NIGHTS, PROBLEMS as P, STEPS as S, QUESTIONS as Q } from './more.js'

// The parts of the page, in order. hide: can be switched off in HQ. move: its place among the other movable parts can change.
export const PARTS = []
const part = (key, name, o = {}) => PARTS.push({ key, name, hide: !!o.hide, move: !!o.move, list: o.list || '' })
export const GROUPS = []
const raw = import.meta.env?.DEV // the Astro preview shows the words themselves
const group = (name, note = '') => GROUPS.push({ name, note, part: PARTS.at(-1).key, fields: [] })
const f = (key, label, text) => {
  GROUPS.at(-1).fields.push({ key: 'home.' + key, label, text })
  return raw ? text : `%%home.${key}%%`
}

part('search', 'Search results and shared links')
group('Search results and shared links')
export const META = {
  title: f('meta.title', 'Page title', 'PAWS: GoHighLevel and Shopify, set up, fixed and looked after'),
  description: f('meta.description', 'Description', 'We fix broken workflows, set up new GoHighLevel accounts, clean up contacts and tools, and look after Shopify stores. Book a free call.'),
  share: f('meta.share', 'Description when the link is shared', 'Your GoHighLevel and Shopify, set up, fixed and looked after.'),
}

part('hero', 'Top of the page')
group('Top of the page')
export const HERO = {
  title: f('hero.title', 'Headline', 'Your GoHighLevel and Shopify, set up, fixed and looked after.'),
  lead: f('hero.lead', 'Text under it', 'We fix what’s broken, get new accounts ready, tidy up your contacts and tools, and keep your store moving. You get your week back for your customers.'),
  pick: f('hero.pick', 'Above the business buttons', 'Pick your business, then scroll through a day with it.'),
  book: f('hero.book', 'Pink button', 'Book a free call'),
  start: f('hero.start', 'Link beside it', 'Start the day'),
}
export const BUSINESSES = KINDS.map((b) => ({ key: b.key, label: f(`biz.${b.key}`, `Business button: ${b.label}`, b.label) }))

const WHO = { note: 'What happens', us: 'Your system says', them: 'The lead says' }
export const NIGHT = Object.fromEntries(KINDS.map((b) => {
  group(`Chat at the top: ${b.label}`)
  const n = NIGHTS[b.key]
  return [b.key, {
    steps: n.steps.map(([time, m, who, text], i) => [time, m, who, f(`night.${b.key}.${i + 1}`, `${time}, ${WHO[who].toLowerCase()}`, text)]),
    end: f(`night.${b.key}.end`, 'Last line', n.end),
  }]
}))

part('day', 'A day with it')
const STORY = { you: 'What the visitor is doing', happens: 'What goes on meanwhile', to: 'Who the message goes to', say: 'The message', from: 'Who answers', reply: 'Their answer', result: 'What it means', running: 'What’s running' }
export const DAY = DAYS.map((d) => ({ part: d.part, time: d.time, minutes: d.minutes, by: {} }))
for (const b of KINDS) {
  DAYS.forEach((d, i) => {
    group(`A day with it, ${b.label}: ${d.time}`)
    const s = d.by[b.key], at = (k, text) => f(`day.${b.key}.${d.part}.${k}`, STORY[k], text)
    const out = { you: at('you', s.you), happens: at('happens', s.happens), to: at('to', s.to), say: at('say', s.say) }
    if (s.reply) out.reply = { from: at('from', s.reply.from), text: at('reply', s.reply.text) }
    DAY[i].by[b.key] = { ...out, result: at('result', s.result), running: at('running', s.running) }
  })
}

group('End of the day')
export const AGAIN = {
  pick: f('again.pick', 'Above the business buttons', 'That was one kind of day. See another.'),
  note: f('again.note', 'Small note', 'The people and messages here are made up. Yours are written with you.'),
}

const MORE = { hide: true, move: true }
part('proof', 'What we’ve done', MORE)
group('Pink section: what you’ve done')
export const PROOF = {
  big: f('proof.big', 'Large text', 'We’ve looked after around 15 GoHighLevel sub‑accounts, up to 7 of them for one client. On one recent build, the client’s manual work dropped by about 60%.'),
  text: f('proof.text', 'Text under it', 'Our clients are mostly coaches, consultants and online stores in the US, Australia and Switzerland.'),
}

part('said', 'Testimonials', { ...MORE, list: 'testimonials' })
group('Testimonials', 'This part shows only when at least one testimonial is switched on.')
export const SAID = { title: f('said.title', 'Heading', 'What clients say') }

part('fix', 'What we fix', { move: true })
group('What we fix')
export const FIX = { title: f('fix.title', 'Heading', 'Which one sounds like your week?'), text: f('fix.text', 'Text under it', 'Open the one that’s bothering you to see what we’d do.') }
export const PROBLEMS = P.map((p, i) => ({
  say: f(`fix.${i + 1}.say`, `${i + 1}. Problem`, p.say), fix: f(`fix.${i + 1}.fix`, `${i + 1}. Our fix`, p.fix), more: f(`fix.${i + 1}.more`, `${i + 1}. More about it`, p.more),
}))

part('how', 'How it works', MORE)
group('How it works')
export const HOW = { title: f('how.title', 'Heading', 'From discovery call to running on its own') }
export const STEPS = S.map(([t, d], i) => [f(`how.${i + 1}.title`, `Step ${i + 1}`, t), f(`how.${i + 1}.text`, `Step ${i + 1}, text`, d)])
export const WAYS = [
  [f('ways.1.title', 'First way to work together', 'One project'), f('ways.1.text', 'Text', 'For a new setup, a clean-up or one small fix. Your proposal says what we’ll do, by when, and one fixed price.')],
  [f('ways.2.title', 'Second way to work together', 'Monthly retainer'), f('ways.2.text', 'Text', 'For ongoing work. You pay the same set fee every month, and we keep part-time or full-time hours for your accounts. The proposal says how many hours you get and what they cover.')],
]

part('team', 'Our team', { ...MORE, list: 'people' })
group('Our team', 'People appear under the text once you add them.')
export const TEAM = {
  title: f('team.title', 'Heading', 'The team behind your systems'),
  text: f('team.text', 'Text', 'PAWS is a team of 7 in the Philippines, plus a community of freelancers we can call on. Jhuriel Guerra founded it and leads the team. One of us runs your project from start to finish. If it needs more hands, we ask you first, and you talk directly to the person who joins.'),
  link: f('team.link', 'Link to the About page', 'Meet the team'),
}

part('questions', 'Questions', MORE)
group('Questions')
export const ASKS = { title: f('ask.title', 'Heading', 'Questions people ask first') }
export const QUESTIONS = Q.map(([q, a], i) => [f(`ask.${i + 1}.q`, `Question ${i + 1}`, q), f(`ask.${i + 1}.a`, `Answer ${i + 1}`, a)])

part('book', 'Booking')
group('Booking')
export const BOOK = {
  title: f('book.title', 'Heading', 'What does your day look like now?'),
  lead: f('book.lead', 'Text above the calendar', 'Tell us on a free 30-minute discovery call. If we can help, you get a clear plan. If we can’t, we’ll say so.'),
  write: f('book.write', 'Under the calendar', 'Rather write?'),
  link: f('book.link', 'Link to the Contact page', 'Send a message'),
  reply: f('book.reply', 'After the link', 'and we’ll reply within one business day.'),
}

part('foot', 'Footer')
group('Footer', 'Shown at the bottom of every page.')
export const FOOT = { about: f('foot.about', 'About PAWS', 'Professional Allied Workforce Services. We set up, fix and look after GoHighLevel accounts and Shopify stores for businesses overseas.') }
export const SLOT = raw ? '' : '%%testimonials%%'
export const PEOPLE = raw ? '' : '%%people%%'
