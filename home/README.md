# The home page

The home page (`/`) is plain, ready-made HTML so it opens fast. It's made with Astro in the folder `paws-astro`, next to this one;
`src/` here is a copy of that source, for safekeeping.

To change it: edit `src/pages/new.astro` (and its data, styles and script) in `paws-astro`, then run `npm run to-site` there.
That writes `public/index.html` and `public/_astro/` in this project. Don't edit those two by hand.

All other pages are the React app in `app.html`. The menu for signed-in members is `src/member-menu.js`.
The design before this one is on the git branch `first-design`.
