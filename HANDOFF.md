# PAWS Team Site — handoff for Claude Code

> This file is the project handoff. Rename it to `CLAUDE.md` if your tooling
> auto-loads that name (the repo's `CLAUDE.md` is protected and was not written
> here).

## What this is

PAWS (Professional Allied Workforce Services) team site. Vite + React SPA,
deployed to Vercel at `https://paws-temp.vercel.app`. Every member has a
portfolio page rendered from a standalone HTML replica embedded in an iframe.

## ⚠️ Read this first: branch state

- **Current branch: `jobops-card`** (same commit as `main`: `a86618f`).
- Uncommitted work exists on it — a per-member JobOps project card plus
  `keepMemberOnly` template filtering. It was committed locally on
  `jobops-card` before this doc was added. Do not `git checkout main` or
  `git pull --rebase` from a clean `main` expecting to keep it.
- The `feat/member-portfolio` branch is fully contained in `main` — nothing
  only exists there.
- Nothing has been pushed to `origin` for `jobops-card` as of handoff.

Verify before you start:
```bash
git status --short
git log --oneline -5
```

## Stack

- React 18 + Vite, plain JSX (no TypeScript), no CSS framework — all styling
  in `src/index.css` plus `paws-brand.css` for the portfolio iframe.
- Supabase (Postgres + Auth + Storage) for data.
- Vercel for hosting; `api/generate-avatar-proxy.js` is a serverless function.
- Fonts: Space Grotesk (display), IBM Plex Sans (body), IBM Plex Mono (mono).

`src/App.jsx` is a 1-line stub. **The router is `src/main.jsx`.** Do not edit
`App.jsx` expecting routing changes.

## Routes (`src/main.jsx`)

| Path | Component | Purpose |
|---|---|---|
| `/` | `Home` | Public site, static team grid |
| `/about`, `/mission`, `/vision` | `About`, `Mission`, `Vision` | Marketing pages |
| `/projects` | `Projects` | Project showcase |
| `/contact`, `/discovery` | `Contact`, `Discovery` | Contact / sales pipeline |
| `/portal` | `Portal` | "My profile" — member dashboard + inline portfolio editor |
| `/login` | `Login` | Auth |
| `/admin` | `Admin` | Admin dashboard |
| `/portfolio/:slug/:page` | `PortfolioPage` | Public read-only portfolio page |
| `/portfolio/:slug` | `PortfolioPage` | Portfolio landing |
| `*` | `NotFound` | **Required** — without it unknown URLs render blank |

Pages live in `src/pages/`: `Home`, `Admin`, `Portal`, `About`, `Contact`,
`Discovery`, `Projects`, `Login`. There is **no** `TeamMember.jsx` — that page
was removed. Member detail lives at `/portfolio/:slug/:page`.

## Architecture: member portfolios

The design source is a standalone HTML replica. PAWS renders it inside an
`iframe` with `srcDoc` so the replica's own CSS/JS run untouched.

```
public/portfolio-assets/
  templates/<page>.html   replica HTML, data-pf-key / data-pf-type on editable els
  regions/<page>.json     { regions: [{key, selector, type, label, section}] }
  content/<page>.json     default content, used to seed members
  jobops/                 JobOps card assets (webp/png)
  icons/  icons/ai/       SVG sources for the sprite
  portfolio.css  paws-brand.css  portfolio.js
src/portfolio/
  portfolio.js            pageSrcdoc, applyContent, railOf, keepMemberOnly, rewritePageLinks
  icons-sprite.js         generated ICONS + ICON_SPRITE
```

Source replica: `C:/Users/ALOF/portfolio-replica/paws-member-portfolio-<page>.html`.
Regenerate with `scripts/portfolio-extract.py` (writes templates/regions/content).
Backups: `C:/Users/ALOF/portfolio-replica-backups/<label>_<timestamp>/`.

Data flow:
1. `/portal` (editor) — full-screen, no header, no page-tab strip. The replica's
   own rail switches pages; the portal intercepts that message and maps it to
   internal page state. Floating cluster: Details / Edit (Done) / Save.
2. Edits post `{type:'paws:portfolio-change', key, value}` to the parent; the
   parent updates content and marks the page dirty.
3. Save upserts into `portfolio_pages` (`member_id`, `page_key`, `content` jsonb).
   RLS: members read/insert/update their own rows (`member_id = auth.uid()`);
   owner has full access.
4. `/portfolio/:slug/:page` (public preview) builds a standalone document from
   template + regions + saved content and renders it via iframe `srcDoc`. No
   edit affordances, no dashed borders.

### Shared left rail

`rail__*` keys (name, copy, visits, socials, nav links) are stored once per page
but describe ONE rail. An edit must update every cached page immediately
(`syncRailCache`) AND be written to all six `portfolio_pages` rows on save.
Guard the write — skip any page whose content is not in the cache, or a save
would replace that page's content with just the rail.

### Per-member sections (`data-pf-only`)

Templates are shared by every member. Elements marked `data-pf-only="slug1,slug2"`
belong to those members' portfolios only and are removed from everyone else's by
`keepMemberOnly(doc, slug)` in `src/portfolio/portfolio.js`. The JobOps card
uses this.

### Uploads

Public `portfolio-media` bucket (migration 019). Members write only into
`storage.foldername(name)[1] === auth.uid()`; reads are public. The iframe has
no Supabase credentials, so uploads go through the parent: the popover posts
`paws:portfolio-upload`, the portal opens a file picker and uploads, then posts
`paws:portfolio-upload-done` with the public URL. Uploading on an icon region
replaces the inline SVG with `<img>`; value becomes `{src, alt}`.

### Performance

Templates are ~400 KB each (six pages). Never fetch one per page switch.
`fetchTemplate`/`fetchRegions` memoize in module-level Maps; `preloadPages()`
warms all six in parallel once the member is known. Saved content is cached per
member+page, warmed with ONE query (`select page_key, content where
member_id=...`) instead of one query per page. Commit `page` + `regions` +
`content` in the same batch — separately makes the iframe build an empty doc
then rebuild (two full loads per click).

Measured live: ~600–1400 ms per switch before, ~140–320 ms after.
Both `/portal` and `/portfolio/:slug/:page` need this — separate components,
separate data effects.

## Brand kit

Single source of truth: `brand/paws-brand-kit.json` (144 tokens). Also live in
Supabase `public.brand_kit` (same 144 rows). Do not hand-edit the migration.

```bash
npm run brand:generate        # JSON -> supabase/migrations/007_brand_kit.sql
npm run brand:push            # migration -> Supabase
npm run brand:verify -- --with-remote   # JSON <-> CSS <-> Supabase parity
```

From JS:
```js
import { brandKit, brandKitValue } from './brand/brand-kit.js'
brandKit.color.accent.pink.value            // '#ff5a8a'
brandKitValue('radius.pill')                // '999px'
```

Core tokens:

| Token | Value | Use |
|---|---|---|
| `--paws-void` | `#07070d` | Page background |
| `--paws-surface` | `#0e0e18` | Nav / primary surface |
| `--paws-surface-2` | `#14141f` | Cards, containers |
| `--paws-line` | `#25253a` | Primary borders |
| `--paws-pink` | `#ff5a8a` | **Primary accent only** |
| `--paws-pink-deep` | `#e03d6a` | Pink hover/active |
| `--paws-pink-glow` | `rgba(255,90,138,0.35)` | Button glow |
| `--paws-cyan` | `#38e8d0` | Kicker labels |
| `--paws-ink` / `-2` / `-3` | `#f5f5f8` / `#a0a0b8` / `#6a6a82` | text tiers |

Rules: never invent a PAWS hex — read it from the kit. Pink accent only (the
`--paws-blue` token exists but is deliberately unused). Dark theme only.
`src/index.css` `:root` must stay identical to `brandKitToCssVars()` output.

## Avatar pipeline (status: NOT proven end-to-end)

Chain: member photo → Supabase Edge Function `generate-avatar` → Vercel proxy
`/api/generate-avatar` → Hugging Face `stabilityai/stable-fast-3d` → GLB → `avatars`
bucket → `members.generated_avatar_url`.

The Edge Function is a **relay**, not a direct caller: Supabase Edge Functions
have a DNS sandbox that blocks multi-hyphen subdomains including
`api-inference.huggingface.co`. The function posts the signed photo URL to the
Vercel proxy, which calls HF directly.

- Edge: `supabase/functions/generate-avatar/index.ts`
- Proxy: `api/generate-avatar-proxy.js` (4 attempts, 10 s warm-up, 120 s abort)
- HF endpoint (the only real one): `https://api-inference.huggingface.co/models/stabilityai/stable-fast-3d`

Do NOT use `hf.costabilityai`, `hf.co`, or `huggingface.co` as inference
endpoints — none of them serve inference.

The `avatars` bucket exists but is empty: the pipeline has not been proven to
produce a GLB in a live test. If you touch this, test one member end to end
before claiming it works.

## Supabase facts

- Project: `snqupfxdrbwwxmmytynb` (ap-southeast-2). Older ref used:
  `vctkkncihraxsmcpsrdu`.
- **Migration history was empty while the schema existed.** `001` contains
  `delete from` dedupe guards and bare `create policy` statements, so a blind
  `db push` would have aborted or damaged data. It was repaired with
  `supabase migration repair --remote=<ref> --status applied 001 002 006 --yes`.
- `007_brand_kit.sql` is the brand kit seed. `003` was renamed to `007` because
  it sorted before already-applied `006`.
- New migrations must sort AFTER the highest existing number, or `db push` fails
  with `DbPushMissingRemoteError`.
- `supabase/.temp/` must stay gitignored (CLI state).
- If `db push` hangs on the pooler temp-role login, fall back to the Management
  API query endpoint with the CLI token from Windows Credential Manager
  (`Supabase CLI:supabase`). Build the JSON body in Python, not PowerShell.

## Hard-won gotchas

- `?devmock=1` returns early from the member effect — mirror any warm-up on the
  devmock path or local tests will lie. Saves fail under devmock with an RLS
  error (`member_id = auth.uid()` is null when anonymous); expected.
- Never put a regex literal (or any backslash escape) inside the `pageSrcdoc`
  template literal. `\/` collapses to `/`, corrupting `/^\/portfolio(\/|$)/`
  into a syntax error that silently kills the whole srcdoc script. Use
  `indexOf` string checks there.
- The link popover must fit the viewport (28-icon grid is ~440 px tall); flip it
  above the anchor or clamp it. `.paws-pop` caps at `calc(100vh - 16px)`.
- The popover must survive clicks inside it — close it only when the click
  starts a *different* edit, or URL editing becomes impossible. Verify with real
  coordinate clicks, not `dispatchEvent`.
- Do not rebuild the srcdoc while editing — it destroys the caret and any open
  popover.
- Container links must not carry a label (their `text_content()` concatenates
  children and gets written back into the card).
- External links (`http`, `//`, `mailto:`, `tel:`) must open a new tab; PAWS
  links inside the iframe must post `paws:portfolio-nav` instead of navigating.
- The status/unsaved-changes pill goes top-left (`top:22; left:22`) and must
  never float over the viewport bottom. Use `textShadow` for readability; the
  unsaved pill uses `var(--paws-ink)`, not `var(--paws-muted)`.
- The hero CTA (`.home__cta`) belongs on the `.home__headline` row, centred
  vertically and right-aligned. Putting it on its own line was rejected twice.

## Environment

- Credentials: `.env` / `.env.local` (both gitignored). Never commit or echo
  keys. `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `HF_TOKEN`.
- Supabase CLI is authenticated (token in Windows Credential Manager as
  `Supabase CLI:supabase`) and can run `db push` / `migration repair` without a
  service-role key.
- No Vercel CLI token in this environment.

## Known gaps / open questions

1. `TeamMember.jsx` was removed; the metric badge / video iframe / featured
   project CTA from that page are not on any route. Confirm whether that is
   intended or whether a dedicated member page is wanted again.
2. Avatar pipeline not live-tested end to end (bucket empty).
3. Repo HEAD is dated 2026-11-13 while the current date is 2026-12-18 — verify
   the deployed site matches `main` before assuming otherwise.
4. `jobops-card` work (JobOps card + per-member filtering) is local-only.

## Start here

```bash
npm run build          # must pass
npm run brand:verify -- --with-remote   # brand parity incl. Supabase
git status --short     # see uncommitted work before switching branches
```