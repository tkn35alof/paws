# The home page

The home page (`/`) is plain, ready-made HTML so it opens fast. It's made with Astro in the folder `paws-astro`, next to this one;
`src/` here is a copy of that source, for safekeeping.

To change it: edit `src/pages/new.astro` (and its data, styles and script) in `paws-astro`, then run `npm run to-site` there.
That writes `home/page.html`, `home/text.json` and `public/_astro/` in this project. Don't edit those by hand.

The wording is edited in HQ (Website). `page.html` has a marker for each text, `text.json` lists the texts with their original wording,
and `site/plugin.js` fills them in with what was published whenever the site is built. Texts of the other pages are in `site/pages.js`.

All other pages are the React app in `app.html`. The menu for signed-in members is `src/member-menu.js`.
The design before this one is on the git branch `first-design`.
