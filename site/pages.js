// Texts of the pages that aren't the home page, editable in HQ (Website). The app reads them with t('about.title').
// Don't rename a key: edits already made would be lost. The home page's texts are in home/text.json.
const page = (key, name, path, groups) => ({
  key, name, path, parts: [], edit: `${path}?edit=1`,
  groups: groups.map(([group, ...fields]) => ({ name: group, note: '', part: '', fields: fields.map(([k, label, text]) => ({ key: `${key}.${k}`, label, text })) })),
})

export const PAGES = [
  page('projects', 'Work', '/projects', [
    ['Top of the page', ['title', 'Heading', 'Our work'], ['lead', 'Text under it, once you show a project', 'Some of the work we’ve done for clients.']],
    ['While no project is shown',
      ['none.lead', 'Text under the heading', 'Much of what we build sits inside our clients’ private accounts, so we’d rather show you than post it here.'],
      ['none.text', 'Text', 'Book a free call and we’ll walk you through how we’d build something like it for you.'],
      ['none.book', 'Pink button', 'Book a free call'], ['none.day', 'Link beside it', 'See a day with it']],
  ]),
  page('about', 'About', '/about', [
    ['Top of the page', ['title', 'Heading', 'We do the work behind the work.'], ['lead', 'Text under it', 'PAWS is a small team in the Philippines that sets up, fixes and looks after GoHighLevel and Shopify for businesses overseas.']],
    ['Why we do this', ['why.title', 'Heading', 'Why we do this'],
      ['why.text', 'Text', 'Good businesses lose time and customers for small reasons. A workflow stops and nobody notices. A new account waits a week to be set up. An order detail never makes it to the next tool. That’s hard to stay on top of while you run the business, so we do it for you.']],
    ['Our team', ['who.title', 'Heading', 'Our team'],
      ['who.1', 'First paragraph', 'We’re a team of 7, plus a community of freelancers we can call on. Jhuriel Guerra founded PAWS and leads the team. We’ve worked on GoHighLevel for clients since 2023 and looked after around 15 sub-accounts, up to 7 of them for one client. That covers the whole account: custom fields, pipelines, workflows, calendars, texting registration and AI agents. We also set up Shopify stores and their automations.'],
      ['who.2', 'Second paragraph', 'One of us runs your project from start to finish. When it needs more hands, we ask you first, and you talk directly to the person who joins.']],
    ['What you can expect from us', ['expect.title', 'Heading', 'What you can expect from us'],
      ['expect.1', 'Point 1', 'We look at your setup before we suggest anything.'], ['expect.2', 'Point 2', 'You get options with the good and bad of each, so you can choose.'],
      ['expect.3', 'Point 3', 'You get a written proposal with the price before we start.'], ['expect.4', 'Point 4', 'If we’re not the right people for it, we tell you.']],
    ['Where we’re going', ['next.title', 'Heading', 'Where we’re going'],
      ['next.text', 'Text', 'We want PAWS to grow into something the whole team shares, with more of us leading projects of our own. We’ll add people only as fast as we can keep the quality up.']],
    ['Buttons at the end', ['book', 'Pink button', 'Book a free call'], ['fix', 'Link beside it', 'See what we fix']],
  ]),
  page('contact', 'Contact', '/contact', [
    ['Top of the page', ['title', 'Heading', 'Send us a message'], ['lead', 'Text under it', 'Tell us what’s slowing you down. We’ll reply within one business day.']],
    ['Under the form', ['talk', 'Text', 'Rather talk?'], ['book', 'Link to the calendar', 'Book a free call']],
  ]),
  page('discovery', 'Thanks for booking', '/discovery', [
    ['Top of the page', ['title', 'Heading', 'Thanks for booking. Here’s what happens next.'], ['lead', 'Text under it', 'The call takes about 30 minutes. You don’t need slides or a brief.']],
    ['On the call', ['call.title', 'Heading', 'On the call'],
      ['call.1', 'Step 1', 'You show us how a lead or an order moves through your business today.'],
      ['call.2', 'Step 2', 'We find where time or customers get lost, and which one to fix first.'],
      ['call.3', 'Step 3', 'We talk through the options. You get a written proposal afterwards, with a price for each.']],
    ['Helpful to have ready', ['ready.title', 'Heading', 'Helpful to have ready'],
      ['ready.1', 'Point 1', 'The tools you use, such as GoHighLevel, Shopify or your booking calendar'], ['ready.2', 'Point 2', 'One task you’d love to never do by hand again']],
    ['Buttons at the end', ['again', 'Pink button', 'Pick another time'], ['write', 'Link beside it', 'Send us a message']],
  ]),
]
