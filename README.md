# paws

deploy trigger
force deploy
// Force build Wed, Sep 30, 2026  9:04:20 AM

## The portfolio editor

`/portal` is a member's own portfolio in the editor (PAWS HQ shows it under Setup, My portfolio). `/portfolio/<name>` is what clients see.

- `src/portfolio/parts.js`: the parts of a page that can be hidden, moved and added, and how a member's choices are applied.
- `src/portfolio/fields.js`: the fields the side panel shows for each part.
- `src/portfolio/Editor.jsx`, `Picker.jsx`, `media.js`: the editor, the picture and video picker, and uploads (bucket `portfolio-media`).
- `src/portfolio/draft.js`: unpublished changes, in the private table `portfolio_drafts` (migration 025). Until that has been run, drafts stay in the browser.

The contact form on a portfolio posts to `/api/public/contact?m=<name>`, which `vercel.json` passes on to PAWS HQ. It lands in that member's Inbox there, so the member needs a PAWS HQ account that is turned on.
