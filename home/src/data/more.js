// Words for the combined home page (/new). Problems, steps and questions are the ones from the current site.
export const PROBLEMS = [
  { say: 'Leads go quiet before I get back to them.', fix: 'An instant reply, then follow-up that stops when they answer',
    more: 'New leads get a text or email right away, whatever form, ad or page they came from. If they don’t answer, the system checks in again over the next days. As soon as they reply or book, it stops.' },
  { say: 'People book a call, then don’t show up.', fix: 'Reminders, easy rescheduling and a second chance',
    more: 'Each booking gets reminders by email and text, with a link to move it. If someone misses the call, they get a friendly message to pick a new time.' },
  { say: 'I miss calls while I’m working.', fix: 'A text goes back to the caller straight away',
    more: 'The caller gets a message asking what they need, and a link to book. If you have a team, bookings can be shared between them in turn.' },
  { say: 'I answer the same questions all day.', fix: 'An AI agent for the common ones, and you for the rest',
    more: 'We set up chat and voice agents in GoHighLevel using your own answers. When a question needs a person, the conversation is passed to you.' },
  { say: 'Shoppers fill a cart and leave.', fix: 'Cart follow-up, order emails and the right apps for your store',
    more: 'We build your Shopify order emails and abandoned cart follow-up, and set up the apps your store needs. We also handle bulk product updates, variants and inventory data.' },
  { say: 'Our GoHighLevel accounts are a mess.', fix: 'Whole sub-accounts, set up properly and looked after',
    more: 'Custom fields, pipelines, calendars, snapshots, workflows, domains, email setup and A2P registration for texting. We can clean up one account or manage several.' },
  { say: 'I copy the same details from one tool to another.', fix: 'Your tools pass the details along themselves',
    more: 'We connect GoHighLevel, Shopify and the other tools you use with webhooks, Zapier or Make, so a new lead or order shows up where you need it.' },
]

export const STEPS = [
  ['A free discovery call', '30 minutes. Tell us what eats your week, and show us your setup if you have one.'],
  ['You get a proposal', 'It’s in writing: your options, what each one covers and what it costs. Nothing starts until you approve it.'],
  ['We build and test it', 'We send test leads through every step before your real customers see it.'],
  ['We keep it running', 'If you want us to stay on, a monthly retainer covers fixes, changes and new work.'],
]

export const QUESTIONS = [
  ['How much does it cost?', 'The discovery call is free. After that you choose: one project at a fixed price, or a monthly retainer with the same set fee every month for ongoing work. Either way you get a written proposal, and nothing starts until you approve it.'],
  ['What if I don’t know what I need?', 'That’s fine. Tell us what takes up your time or where you lose people. We’ll come back with a few options, the good and bad of each, and what they cost.'],
  ['Can you fix an account someone else built?', 'Yes. We start with an audit: a list of what’s wrong, the most important first, with a price for each fix.'],
  ['Who will do the work?', 'Someone from our team runs your project and stays with it. If it needs more hands, we ask you first, then introduce the specialist who’ll help. You can talk to them directly.'],
  ['Will our working hours match?', 'We’re in the Philippines (GMT+8) and work hours that overlap the US and Australia. Solar backup keeps us online when the power goes out.'],
]

// The chat that plays at the top, at night, before the day starts. m = minutes from midnight (negative: the evening before)
// who: 'them' (the lead), 'us' (a message the system sends), 'note' (something that happens in the account)
export const NIGHT = {
  coach: { steps: [
    ['9:47 PM', -133, 'note', 'Maya fills in the form on your page.'],
    ['9:47 PM', -133, 'us', 'Hi Maya, thanks for reaching out! What would you like to work on first?'],
    ['9:49 PM', -131, 'them', 'Getting steadier clients.'],
    ['9:50 PM', -130, 'us', 'That makes sense. Here are some open times for a call.'],
    ['9:52 PM', -128, 'note', 'Maya books a call. Her reminders are set.'],
  ], end: 'You were already asleep.' },
  store: { steps: [
    ['9:10 PM', -170, 'note', 'Sam adds a jacket to the cart, then closes the tab.'],
    ['10:10 PM', -110, 'us', 'Hi Sam, your jacket is still in your cart. Any questions before you order?'],
    ['10:32 PM', -88, 'them', 'Does it run small?'],
    ['10:33 PM', -87, 'us', 'A little, so most people size up. Here is the size guide.'],
    ['10:40 PM', -80, 'note', 'Sam orders. The other reminders stop.'],
  ], end: 'You were already asleep.' },
  service: { steps: [
    ['8:05 PM', -235, 'note', 'You miss a call from a new number.'],
    ['8:05 PM', -235, 'us', 'Sorry we missed you! What can we help with?'],
    ['8:07 PM', -233, 'them', 'I need a quote for a leaking roof.'],
    ['8:08 PM', -232, 'us', 'We can take a look. Pick a time that suits you here.'],
    ['8:12 PM', -228, 'note', 'The visit is booked, and it’s in your calendar.'],
  ], end: 'You were having dinner.' },
  agency: { steps: [
    ['9:20 PM', -160, 'note', 'Someone asks your client, a dental clinic, for a price.'],
    ['9:20 PM', -160, 'us', 'Hi Omar, thanks for asking! Is this for a check-up or something else?'],
    ['9:23 PM', -157, 'them', 'A check-up, some time next week.'],
    ['9:24 PM', -156, 'us', 'Of course. Pick the time that suits you here.'],
    ['9:27 PM', -153, 'note', 'Omar is booked in the clinic’s own account.'],
  ], end: 'Your client was closed, and so were you.' },
}
