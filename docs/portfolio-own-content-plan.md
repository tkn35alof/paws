# Portfolio: replacing the inspiration samples with our own

The Projects pop-ups now work like the inspiration site (portfolio.brewedops.cloud). Where we
don't have our own work yet, they show **his** samples, each with a pink **Sample** label that
says it comes from the inspiration site. This plan is how we replace every sample with our own.

All pop-up content lives in one file: `public/portfolio-assets/showcase/reference.json`.
Every entry has `"source": "inspiration"` (his) or `"source": "own"` (ours). An entry with
`"only": "<member slug>"` shows on that member's page only. The Sample label goes away by
itself once a pop-up has no inspiration entries left.

## Before anything goes live: the template license

His template (`github.com/brewed-ops/portfolio-template`) is licensed for **one person's own
portfolio**. It says you may not build portfolio websites for other people. PAWS hosts several
members' portfolios on one layout modelled on his site, so ask him (brewedops@gmail.com) for
permission, or a commercial license, before PAWS portfolios go public. His sample pages (the
automation plan, the four blueprints, the 11 sample sites) are not part of the template at all.
That's why we link to them instead of copying them, and why each one must be replaced before
launch.

## What we have now

| Card | Now | Ours later |
|---|---|---|
| Automations | Our 4 ticketing-system screenshots, scrolling | More screenshots from our own builds |
| The build plan | Our card preview + link to his sample plan | Our own plan page |
| Support Ticketing System, Agentic Framework, End-to-End Workflow, KAPE Web Framework | Link to his blueprint pages | Our own blueprint pages |
| Funnels and sites | Ring of his 11 sample sites (link out) | Our own sample sites |
| AI agents and RAG chatbots | His agents, labelled Sample | Our agents and bots |
| Apps and extensions | **JobOps (ours, Jhuriel only)** + his apps and extensions | Our apps and extensions |

## Phase 1 — Our own build plan page

His sample plan is one long page that walks through an automation before it's built: the
goal, the trigger, each step with its wait and condition, the messages sent, and what success
looks like.

1. Pick a real automation one of us built (for example the JobOps job alerts: new post →
   score → Telegram alert).
2. Write it in that same order: goal → trigger → steps → messages → edge cases → results.
3. Build it as `public/portfolio-assets/pages/automation-plan.html`, in our pink style, light
   and dark.
4. Point the card to it with `data-pf-href`; because it's on our own site it opens **inside** the
   pop-up window, the way his does.

## Phase 2 — Our own blueprint pages (one per build card)

His four blueprints share one pattern: a hero with the result, the problem, the system drawn as
a diagram, each part explained, the tools used, and a short "what it changed". We make our own
in that pattern, for projects we actually did:

- **JobOps** (Jhuriel): finder → scoring → Telegram → CRM → invoices.
- One GoHighLevel system each member has built (pipeline, workflows, forms).
- A website or funnel case study.
- How we work: our own process from brief to launch.

Each page goes in `public/portfolio-assets/pages/<name>.html`. The card titles and descriptions
are already editable; the link becomes a new editable field (see Phase 6).

## Phase 3 — Our own sample sites (Funnels and sites)

His ring shows 11 one-page sample sites, each for a different kind of business. Plan for ours:

1. Choose 6–8 kinds of business we want as clients (for example: real estate, clinic or dental,
   restaurant, coach or course creator, home services, e-commerce store, law or accounting
   office, travel agency).
2. For each, build one page in `public/portfolio-assets/samples/<niche>.html`: hero, offer,
   proof, booking form, footer. Each has its own look, so the set shows range.
3. Take a tall screenshot of each for the ring thumbnail (`samples/thumbs/<niche>.jpeg`).
4. Swap the `funnels.sites` list in `reference.json` for ours, with `"source": "own"`.

## Phase 4 — Our own AI agents and chatbots

Same layout as now (groups of cards with logos, status, what it does, how it's built, tools).
Start with what we really run, for example:

- **JobOps AI assistant** — answers from our own job, client and deal data; Groq with Gemini
  backup, Tavily search. Live.
- **JobOps job scoring** — scores every new post 0–100 against our skills. Live.
- **Telegram alerts bot** — sends the best matches to the phone. Live.
- Any GoHighLevel AI or chatbot work the members have done.

Replace the `ai` block in `reference.json` and set `"source": "own"`.

## Phase 5 — Our own apps and extensions

JobOps is already in as our own. Add each member's real apps and extensions the same way
(screenshot, badge, tagline, description, three short stats), and remove his entries.

## Phase 6 — Editing it from the portfolio editor (the Hermes work)

Right now `reference.json` is edited by hand and is the same for every member. To finish
editing properly:

1. Move these pop-up contents into each member's saved content in Supabase, so each member
   has their own.
2. Add editor fields for: a card's link (`data-pf-href`), video files (intro and testimonials),
   app and agent entries (add, edit, remove), and sample sites.
3. Replace the remaining inspiration content listed earlier: social links, the Home profile
   card, the About text, the testimonial descriptions.

## Done when

- No pop-up shows the Sample label.
- No page links to brewedops.cloud.
- Every member's page shows only that member's own work.
- The license question is settled before going public.
