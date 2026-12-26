/* =====================================================================
   PAWS portfolio interactions
   The replica templates were captured as static HTML, so their buttons and
   cards lost the behaviour of the live site they were modelled on. This
   file puts it back, built from what is ON each card, so whatever a member
   edits on a card is what its pop-up shows:

   - Projects: every card opens a viewer styled as a browser window
       workflows / apps  -> large gallery of the card's screenshots
       funnels           -> rotating 3D carousel of the card's photos
       ai                -> showcase of the card's tools and agent chips
       plan / build      -> the member's page (data-pf-href) in a frame,
                            or the card's own write-up until one is set
   - Menu: Free resources panel. Home: intro video (when one is set)
   - Testimonials: picker switches the cover; cover plays a set video
   - Contact: FAQ accordion, one answer open at a time; the form sends to
     the member's inbox in PAWS HQ

   Nothing here runs while the member is editing (body.paws-editing).
   ===================================================================== */
(function () {
  'use strict';

  var doc = document;
  function editing() { return doc.body.classList.contains('paws-editing'); }
  function $(sel, root) { return (root || doc).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); }
  function el(tag, cls, html) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function text(node) { return node ? node.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function uniqueSrcs(imgs) {
    var seen = {}, out = [];
    imgs.forEach(function (i) {
      var s = i.getAttribute('src');
      if (s && !seen[s]) { seen[s] = 1; out.push({ src: s, alt: i.getAttribute('alt') || '' }); }
    });
    return out;
  }

  // Pictures and short videos both show in the pop-ups
  var MOVIE = /\.(mp4|webm|mov|m4v)(\?|#|$)/i;
  function shot(src, alt, attrs) {
    return MOVIE.test(src)
      ? '<video src="' + esc(src) + '" autoplay muted loop playsinline' + (alt ? ' aria-label="' + esc(alt) + '"' : '') + '></video>'
      : '<img src="' + esc(src) + '" alt="' + esc(alt) + '" ' + (attrs || 'decoding="async"') + ' draggable="false">';
  }
  /* A video file plays as it is; YouTube, Vimeo, Loom and Google Drive links play in their own player. */
  function player(src, cls) {
    var m, url = '';
    if ((m = src.match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{6,})/i))) url = 'https://www.youtube-nocookie.com/embed/' + m[1] + '?autoplay=1&rel=0';
    else if ((m = src.match(/^https:\/\/(?:www\.)?vimeo\.com\/(\d+)(?:\/(\w+))?/i))) url = 'https://player.vimeo.com/video/' + m[1] + '?autoplay=1' + (m[2] ? '&h=' + m[2] : '');
    else if ((m = src.match(/^https:\/\/(?:www\.)?loom\.com\/(?:share|embed)\/(\w+)/i))) url = 'https://www.loom.com/embed/' + m[1] + '?autoplay=1';
    else if ((m = src.match(/^https:\/\/drive\.google\.com\/file\/d\/([\w-]+)/i))) url = 'https://drive.google.com/file/d/' + m[1] + '/preview';
    var v = el(url ? 'iframe' : 'video', cls);
    v.src = url || src;
    if (url) { v.title = 'Video'; v.allow = 'autoplay; fullscreen; picture-in-picture'; v.allowFullscreen = true; v.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin'); }
    else { v.controls = true; v.autoplay = true; v.playsInline = true; }
    return v;
  }
  /* What the member listed for this card's pop-up. Until then it shows the samples. */
  function ownList(card) {
    try { return JSON.parse(card.getAttribute('data-pf-items') || '[]'); } catch (e) { return []; }
  }
  function webLink(u) { return /^https?:\/\//i.test(u || '') ? u : ''; }

  /* ------------------------------------------------------------------
     Viewer (one at a time)
     ------------------------------------------------------------------ */
  var CLOSE_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var open = null;

  function closeViewer() {
    if (!open) return;
    var o = open; open = null;
    o.root.classList.remove('is-in');
    doc.documentElement.classList.remove('pv-lock');
    doc.removeEventListener('keydown', onKey, true);
    setTimeout(function () { o.root.remove(); }, 220);
    if (o.opener && o.opener.focus) o.opener.focus({ preventScroll: true });
  }

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); closeViewer(); return; }
    if (e.key === 'Tab' && open) {
      var f = $$('a[href],button:not([disabled]),iframe,video,[tabindex]:not([tabindex="-1"])', open.root)
        .filter(function (n) { return n.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }

  /** opts: { title, bar (address-bar text), body (Node), wide, bare, opener } */
  function openViewer(opts) {
    closeViewer();
    var root = el('div', 'pv' + (opts.wide ? ' pv--wide' : '') + (opts.tall ? ' pv--tall' : '') + (opts.bare ? ' pv--bare' : ''));
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', opts.title || 'Details');
    var shade = el('div', 'pv__shade');
    var close = el('button', 'pv__close', CLOSE_SVG);
    close.type = 'button';
    close.setAttribute('aria-label', 'Close');
    var frame = el('div', 'pv__frame');
    if (!opts.bare) {
      frame.appendChild(el('div', 'pv__bar',
        '<span class="pv__dots" aria-hidden="true"><i></i><i></i><i></i></span>' +
        '<span class="pv__addr">' + esc(opts.bar || opts.title || '') + '</span>'));
    }
    var body = el('div', 'pv__body');
    body.appendChild(opts.body);
    frame.appendChild(body);
    frame.appendChild(close);
    root.appendChild(shade);
    root.appendChild(frame);
    doc.body.appendChild(root);
    shade.addEventListener('click', closeViewer);
    close.addEventListener('click', closeViewer);
    doc.addEventListener('keydown', onKey, true);
    doc.documentElement.classList.add('pv-lock');
    open = { root: root, opener: opts.opener };
    requestAnimationFrame(function () { root.classList.add('is-in'); close.focus({ preventScroll: true }); });
    return root;
  }

  function header(kicker, title, desc) {
    return '<header class="pv__head">' +
      (kicker ? '<p class="pv__kicker">' + esc(kicker) + '</p>' : '') +
      (title ? '<h2 class="pv__title">' + esc(title) + '</h2>' : '') +
      (desc ? '<p class="pv__desc">' + esc(desc) + '</p>' : '') +
      '</header>';
  }

  /* ------------------------------------------------------------------
     Projects cards
     Pop-up contents come from the card itself plus showcase/reference.json.
     Entries marked source "template" are temporary samples from the
     site this portfolio is modelled on, kept as a pattern to follow: they
     carry a visible "Sample" label and link to the original.
     ------------------------------------------------------------------ */
  var ASSETS = '/portfolio-assets';
  var refData = null;
  function loadRef() {
    if (!refData) refData = fetch(ASSETS + '/showcase/reference.json').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; });
    return refData;
  }
  if ($('button.bento__card')) loadRef();

  function memberSlug() {
    var a = $('a.rail__link[href^="/portfolio/"]');
    var m = a && a.getAttribute('href').match(/^\/portfolio\/([^/]+)/);
    if (!m) try { m = window.parent.location.pathname.match(/^\/portfolio\/([^/]+)/); } catch (e) { /* not on the site */ } // the whole menu can be hidden
    return m ? decodeURIComponent(m[1]) : '';
  }
  function forMember(list) {
    var slug = memberSlug();
    return (list || []).filter(function (x) { return !x.only || x.only === slug; });
  }

  var TOOL_ICONS = {
    'claude': '/icons/ai/claude-color.svg', 'claude code': '/icons/claude-code-logo.png', 'codex': '/icons/ai/codex.svg',
    'cursor': '/icons/ai/cursor.svg', 'hermes': '/icons/ai/hermes.svg', 'nous hermes': '/icons/ai/hermes.svg',
    'slack': '/icons/ai/slack-color.svg', 'gohighlevel': '/icons/gohighlevel.png', 'openai whisper': '/icons/openai.svg',
    'openai': '/icons/openai.svg', 'python': '/icons/ai/python.svg', 'react': '/icons/ai/react.svg', 'n8n': '/icons/ai/n8n.svg',
    'zapier': '/icons/ai/zapier.svg', 'github': '/icons/ai/github.svg', 'cloudflare': '/icons/ai/cloudflare.svg'
  };
  function toolMark(name) {
    var src = TOOL_ICONS[String(name).toLowerCase()];
    return src
      ? '<span class="pv-mark"><img src="' + ASSETS + src + '" alt="" width="22" height="22"></span>'
      : '<span class="pv-mark pv-mark--text" aria-hidden="true">' + esc(String(name).replace(/[^A-Za-z0-9]/g, '').slice(0, 2)) + '</span>';
  }
  var ARROW = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg>';

  function sampleNote() {
    return '<p class="pv-sample"><span class="pv-sample__tag">Template</span>A sample that shows the pattern. My own work goes here.</p>';
  }

  function cardInfo(card) {
    return {
      kicker: text($('.bento__kicker', card)),
      title: text($('.bento__title, .bento__build-title', card)),
      desc: text($('.bento__desc, .bento__build-desc', card)),
      href: card.getAttribute('data-pf-href') || ''
    };
  }

  /* Automations: a floating strip of framed screenshots that scrolls by
     itself forever (the list is doubled so the loop has no seam). */
  function workflowsBody(card, info) {
    var shots = uniqueSrcs($$('.bento__media img, .bento__media video', card));
    var wrap = el('div', 'pv-wfs');
    wrap.innerHTML = header('Workflow screenshots', info.title, info.desc);
    var track = el('div', 'pv-wfs__track');
    function frame(s, i, dup) {
      var f = el('figure', 'pv-wfs__frame',
        '<span class="pv-wfs__bar" aria-hidden="true"><i></i><i></i><i></i></span>' +
        shot(s.src, dup ? '' : s.alt || (info.title + ' screenshot ' + (i + 1))));
      if (dup) f.setAttribute('aria-hidden', 'true');
      return f;
    }
    shots.forEach(function (s, i) { track.appendChild(frame(s, i, false)); });
    shots.forEach(function (s, i) { track.appendChild(frame(s, i, true)); });
    track.style.setProperty('--pv-wfs-dur', Math.max(24, shots.length * 9) + 's');
    var strip = el('div', 'pv-wfs__strip');
    strip.appendChild(track);
    wrap.appendChild(strip);
    if (!shots.length) wrap.appendChild(el('p', 'pv__empty', 'No screenshots yet.'));
    return wrap;
  }

  /* Funnels and sites: rotating 3D ring of sample sites; click one to open it. */
  function funnelsBody(card, info, ref) {
    var own = ownList(card);
    var f = own.length ? {} : ref.funnels || {};
    var sites = (f.sites || []).map(function (s) { return { name: s.name, kind: s.kind, thumb: s.thumb, url: (f.base || '') + s.file, source: f.source }; });
    if (own.length) sites = own.map(function (s) { return { name: s.name || '', kind: s.kind, thumb: s.img, url: webLink(s.url) }; });
    if (!sites.length) sites = uniqueSrcs($$('.bento__media img, .bento__media video', card)).map(function (s) { return { name: '', thumb: s.src }; });
    var wrap = el('div', 'pv-ring');
    wrap.innerHTML = header('', info.title, info.desc) + (f.source === 'template' ? sampleNote() : '');
    var stage = el('div', 'pv-ring__stage');
    var ring = el('div', 'pv-ring__ring');
    var n = Math.max(sites.length, 1), step = 360 / n;
    var radius = Math.round(Math.max(300, n * 44));
    sites.forEach(function (s, i) {
      var item = el(s.url ? 'a' : 'figure', 'pv-ring__item' + (s.thumb ? '' : ' pv-ring__item--text'));
      if (s.url) { item.href = s.url; item.target = '_blank'; item.rel = 'noopener noreferrer'; item.setAttribute('aria-label', 'Open ' + s.name + ' (' + (s.kind || 'site') + ') in a new tab'); item.draggable = false; }
      item.style.transform = 'rotateY(' + (i * step) + 'deg) translateZ(' + radius + 'px)';
      item.innerHTML = (s.thumb ? shot(s.thumb, '') : '<span class="pv-ring__mono">' + esc(initialsOf(s.name)) + '</span>') +
        (s.name ? '<span class="pv-ring__label"><b>' + esc(s.name) + '</b>' + (s.kind ? '<small>' + esc(s.kind) + '</small>' : '') + '</span>' : '');
      ring.appendChild(item);
    });
    stage.appendChild(ring);
    wrap.appendChild(stage);
    wrap.appendChild(el('p', 'pv-ring__hint', 'Drag to spin' + (sites[0] && sites[0].url ? ' · click a page to open it' : '')));
    var angle = 0, drag = null, moved = 0, last = 0;
    function paint() { ring.style.transform = 'translateZ(' + (-radius) + 'px) rotateY(' + angle + 'deg)'; }
    function tick(t) {
      if (!wrap.isConnected) return;
      if (!drag && !matchMedia('(prefers-reduced-motion: reduce)').matches) angle -= (t - (last || t)) * 0.01;
      last = t; paint(); requestAnimationFrame(tick);
    }
    stage.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, a: angle }; moved = 0; });
    stage.addEventListener('pointermove', function (e) { if (drag) { moved = Math.abs(e.clientX - drag.x); angle = drag.a + (e.clientX - drag.x) * 0.35; } });
    function end() { drag = null; }
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointerleave', end);
    stage.addEventListener('pointercancel', end);
    // a drag is not a click
    stage.addEventListener('click', function (e) { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
    requestAnimationFrame(tick);
    return wrap;
  }

  /* AI agents: header with "Built with" tools, then groups of agent cards. */
  function aiBody(card, info, ref) {
    var ai = ref.ai, own = ownList(card);
    if (own.length) ai = { eyebrow: info.title, title: info.desc, groups: [{ cards: own.map(function (a) {
      return { name: a.name, status: a.status, what: a.what, tools: String(a.tools || '').split(',').map(function (t) { return t.trim(); }).filter(Boolean) };
    }) }] };
    var wrap = el('div', 'pv-aig');
    if (!ai) {
      // no showcase data: fall back to what the card lists
      var seen = {}, chips = [];
      $$('.bento__chip', card).forEach(function (c) { var nm = text(c); if (nm && !seen[nm]) { seen[nm] = 1; chips.push({ name: nm, status: c.getAttribute('data-status') || '' }); } });
      ai = { eyebrow: info.title, title: info.desc, built: [], groups: [{ title: '', cards: chips }] };
    }
    var built = (ai.built || []).map(function (b) { return '<span class="pv-aig__chip">' + toolMark(b) + esc(b) + '</span>'; }).join('');
    var html = '<header class="pv-aig__head"><div><p class="pv__kicker">' + esc(ai.eyebrow || info.title) + '</p>' +
      '<h2 class="pv-aig__title">' + esc(ai.title || info.desc) + '</h2></div>' +
      (built ? '<div class="pv-aig__built"><span class="pv-aig__built-label">Built with</span>' + built + '</div>' : '') + '</header>';
    if (ai.source === 'template') html += sampleNote();
    (ai.groups || []).forEach(function (g) {
      html += '<section class="pv-aig__group">' +
        (g.title ? '<div class="pv-aig__group-head"><h3>' + esc(g.title) + '</h3>' + (g.what ? '<p>' + esc(g.what) + '</p>' : '') + '</div>' : '') +
        '<ul class="pv-aig__cards">' + (g.cards || []).map(function (c) {
          var live = /live/i.test(c.status || '');
          return '<li class="pv-aig__card"><div class="pv-aig__marks">' + (c.tools || []).slice(0, 4).map(toolMark).join('') +
            (c.status ? '<span class="pv-aig__status' + (live ? ' is-live' : '') + '">' + esc(c.status) + '</span>' : '') + '</div>' +
            '<h4 class="pv-aig__name">' + esc(c.name) + '</h4>' +
            (c.what ? '<p class="pv-aig__what">' + esc(c.what) + '</p>' : '') +
            (c.stack ? '<p class="pv-aig__stack">' + esc(c.stack) + '</p>' : '') +
            ((c.tools || []).length ? '<ul class="pv-aig__tools">' + c.tools.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '') +
            '</li>';
        }).join('') + '</ul></section>';
    });
    wrap.innerHTML = html;
    return wrap;
  }

  /* Apps and extensions: app cards (screenshot, badge, tagline, stats),
     then browser-extension cards in a small browser frame. */
  function appsBody(card, info, ref) {
    var own = ownList(card);
    var a = own.length ? { eyebrow: 'Apps', items: own } : ref.apps || {};
    var apps = forMember(a.items), exts = forMember(a.extensions);
    var wrap = el('div', 'pv-apps');
    var anySample = apps.concat(exts).some(function (x) { return x.source === 'template'; });
    var html = header('', info.title, info.desc) + (anySample ? sampleNote() : '');
    if (!apps.length && !exts.length) {
      html += '<div class="pv-apps__grid">' + uniqueSrcs($$('.bento__media img, .bento__media video', card)).map(function (s) {
        return '<article class="pv-app"><div class="pv-app__img"><img src="' + esc(s.src) + '" alt="" loading="lazy"></div></article>';
      }).join('') + '</div>';
    }
    if (apps.length) {
      html += '<p class="pv-apps__eyebrow">' + esc(a.eyebrow || 'Apps') + '</p><ul class="pv-apps__grid">' + apps.map(function (p) {
        return '<li class="pv-app' + (p.source === 'own' ? ' is-own' : '') + '"><div class="pv-app__img">' +
          (p.img ? shot(p.img, (p.name || 'App') + ' screenshot', 'loading="lazy"') : '') +
          (p.badge ? '<span class="pv-app__badge">' + esc(p.badge) + '</span>' : '') + '</div>' +
          '<div class="pv-app__body"><h3 class="pv-app__name">' + esc(p.name) + '</h3>' +
          (p.tagline ? '<p class="pv-app__tagline">' + esc(p.tagline) + '</p>' : '') +
          (p.desc ? '<p class="pv-app__desc">' + esc(p.desc) + '</p>' : '') +
          (webLink(p.url) ? '<a class="pv-res__btn pv-app__open" href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer">Open it</a>' : '') +
          ((p.stats || []).length ? '<ul class="pv-app__stats">' + p.stats.map(function (s) { return '<li><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></li>'; }).join('') + '</ul>' : '') +
          '</div></li>';
      }).join('') + '</ul>';
    }
    if (exts.length) {
      html += '<p class="pv-apps__eyebrow">' + esc(a.extEyebrow || 'Browser extensions') + '</p><ul class="pv-exts">' + exts.map(function (x) {
        return '<li class="pv-ext"><div class="pv-ext__window"><span class="pv-ext__chrome" aria-hidden="true"><i></i><i></i><i></i><em></em></span>' +
          '<div class="pv-ext__stage">' + (x.img ? '<img src="' + esc(x.img) + '" alt="" loading="lazy" draggable="false">' : '<span class="pv-ext__mono">' + esc(initialsOf(x.name)) + '</span>') + '</div></div>' +
          '<div class="pv-ext__body"><span class="pv-ext__badge">Chrome extension</span><h3 class="pv-ext__name">' + esc(x.name) + '</h3>' +
          (x.desc ? '<p class="pv-ext__desc">' + esc(x.desc) + '</p>' : '') + '</div></li>';
      }).join('') + '</ul>';
    }
    wrap.innerHTML = html;
    return wrap;
  }

  /* The build plan and the three build cards: a full page. The member's own
     page (data-pf-href) shows inside the window; a sample page from the
     template site can't be shown inside another site (it blocks that),
     so it opens in a new tab. */
  function pageBody(card, info, ref, key) {
    if (/^https?:\/\//i.test(info.href)) {
      var f = el('iframe', 'pv-page__frame');
      f.src = info.href; f.title = info.title; f.loading = 'lazy';
      f.setAttribute('referrerpolicy', 'no-referrer');
      f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-forms');
      return f;
    }
    var page = (ref.pages || {})[key];
    var wrap = el('div', 'pv-page');
    wrap.innerHTML = header(info.kicker, info.title, info.desc);
    var docPrev = $('.bento__doc', card);
    if (docPrev) {
      var clone = docPrev.cloneNode(true);
      clone.removeAttribute('aria-hidden');
      clone.className = 'bento__doc pv-page__doc';
      $$('[data-pf-key]', clone).forEach(function (n) { n.removeAttribute('data-pf-key'); n.removeAttribute('data-pf-type'); });
      wrap.appendChild(clone);
    }
    if (page && page.url) {
      var box = el('div', 'pv-page__ref');
      box.innerHTML = sampleNote() +
        '<a class="pv-res__btn" href="' + esc(page.url) + '" target="_blank" rel="noopener noreferrer">Open the template: ' + esc(page.label || info.title) + ARROW + '</a>';
      wrap.appendChild(box);
    } else {
      wrap.appendChild(el('p', 'pv-page__soon', 'The full write-up for this project is coming soon.'));
    }
    return wrap;
  }

  function openCard(card) {
    var id = card.getAttribute('data-id') || (card.classList.contains('bento__card--build') ? 'build' : '');
    var info = cardInfo(card);
    loadRef().then(function (ref) {
      ref = ref || {};
      var body, wide = false, tall = false, bare = false;
      if (id === 'workflows') { body = workflowsBody(card, info); wide = true; }
      else if (id === 'apps') { body = appsBody(card, info, ref); wide = true; tall = true; }
      else if (id === 'funnels') { body = funnelsBody(card, info, ref); wide = tall = true; }
      else if (id === 'ai') { body = aiBody(card, info, ref); wide = tall = true; }
      else { body = pageBody(card, info, ref, id === 'plan' ? 'plan' : card.getAttribute('data-page') || info.title); wide = tall = !!info.href; }
      var bar = info.href ? info.href.replace(/^https?:\/\//, '').replace(/\?.*$/, '') : info.title;
      var root = openViewer({ title: info.title || 'Project', bar: bar, body: body, wide: wide, tall: tall, bare: bare, opener: card });
    });
  }

  function initialsOf(name) {
    var w = String(name || '').trim().split(/\s+/).filter(Boolean);
    return ((w[0] || '?')[0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase();
  }

  /* ------------------------------------------------------------------
     Free resources (menu item on every page), intro video
     ------------------------------------------------------------------ */
  function openResources(btn) {
    var name = text($('.rail__name'));
    var slugLink = $('a.rail__link[href*="/projects"]');
    var contactHref = slugLink ? slugLink.getAttribute('href').replace(/\/projects\/?$/, '/contact') : '';
    var body = el('div', 'pv-res');
    var soon = header('Free resources', 'Things I built, free to use',
      (name ? name + ' is' : 'I am') + ' putting together templates, tools and guides to share. They will appear here as soon as they are ready.');
    body.innerHTML = soon + '<div class="pv-res__actions">' +
      (slugLink ? '<a class="pv-res__btn" href="' + esc(slugLink.getAttribute('href')) + '">See my projects</a>' : '') +
      (contactHref ? '<a class="pv-res__btn pv-res__btn--ghost" href="' + esc(contactHref) + '">Ask me for one</a>' : '') +
      '</div>';
    // links inside the viewer navigate the PAWS app like the rail does
    $$('a', body).forEach(function (a) { a.addEventListener('click', closeViewer); });
    openViewer({ title: 'Free resources', body: body, bare: true, opener: btn });
    // the courses this person has switched on in PAWS HQ; without any, the text above stays
    var slug = memberSlug();
    if (!slug || !window.fetch) return;
    fetch('/api/public/courses?m=' + encodeURIComponent(slug)).then(function (r) { return r.ok ? r.json() : []; }).then(function (list) {
      list = (Array.isArray(list) ? list : []).filter(function (c) { return /^https?:\/\//.test(c.link); });
      if (!list.length) return;
      var head = $('.pv__head', body), ul = el('ul', 'pv-res__list');
      head.outerHTML = header('Free resources', 'Free to use', 'Pick one and start. It opens in a new tab.');
      ul.innerHTML = list.map(function (c) {
        return '<li><a href="' + esc(c.link) + '" target="_blank" rel="noopener"><strong>' + esc(c.name) + '</strong><span>' + esc(c.about) + '</span><em>Free course · ' + c.lessons + (c.lessons === 1 ? ' lesson' : ' lessons') + '</em></a></li>';
      }).join('');
      body.insertBefore(ul, $('.pv-res__actions', body));
    }).catch(function () { /* the text above stays */ });
  }

  function playVideo(src, title, opener) {
    var v = player(src, 'pv-video');
    openViewer({ title: title || 'Video', body: v, bare: true, wide: true, opener: opener });
  }

  /* ------------------------------------------------------------------
     Testimonials
     ------------------------------------------------------------------ */
  function selectPick(pick) {
    var picks = $$('.tgrid__pick');
    var i = picks.indexOf(pick);
    picks.forEach(function (p) {
      var on = p === pick;
      p.classList.toggle('is-active', on);
      p.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var cover = $('.tgrid__cover');
    if (!cover) return;
    var stage = cover.parentNode;
    var vid = $('.tgrid__video', stage); if (vid) vid.remove();
    cover.hidden = false;
    var thumb = $('.tgrid__pick-thumb img', pick);
    var coverImg = $('.tgrid__cover-img', cover);
    var still = thumb && thumb.getAttribute('src');
    if (coverImg && still) { coverImg.setAttribute('src', still); coverImg.removeAttribute('data-pf-none'); }
    else if (coverImg) { coverImg.removeAttribute('src'); coverImg.setAttribute('data-pf-none', ''); }
    var kicker = text($('.tgrid__pick-kicker', pick));
    var meta = text($('.tgrid__pick-meta', pick));
    var ck = $('.tgrid__cover-kicker', cover);
    var cs = $('.tgrid__cover-sub', cover);
    if (ck) ck.textContent = kicker;
    if (cs) cs.textContent = (meta ? meta + ' \u00b7 ' : '') + 'Tap to play';
    cover.setAttribute('aria-label', 'Play client testimonial ' + (i + 1) + (meta ? ', ' + meta : ''));
    var v = pick.getAttribute('data-pf-video');
    if (v) cover.setAttribute('data-pf-video', v); else cover.removeAttribute('data-pf-video');
  }

  function playCover(cover) {
    var src = cover.getAttribute('data-pf-video');
    if (!src) { cover.classList.add('is-nudge'); setTimeout(function () { cover.classList.remove('is-nudge'); }, 600); return; }
    var v = player(src, 'tgrid__video');
    cover.hidden = true;
    cover.parentNode.appendChild(v);
    v.focus();
  }

  /* ------------------------------------------------------------------
     Contact FAQ
     ------------------------------------------------------------------ */
  function toggleFaq(q) {
    var item = q.closest('.cgrid__faq');
    var wasOpen = item.classList.contains('is-open');
    $$('.cgrid__faq').forEach(function (it) {
      var b = $('.cgrid__faq-q', it), a = $('.cgrid__faq-a', it);
      it.classList.remove('is-open');
      if (b) b.setAttribute('aria-expanded', 'false');
      if (a) a.hidden = true;
    });
    if (!wasOpen) {
      item.classList.add('is-open');
      q.setAttribute('aria-expanded', 'true');
      var a = $('.cgrid__faq-a', item); if (a) a.hidden = false;
    }
  }

  /* Side menu footer: "All rights reserved." on its own line. The text itself
     is unchanged (the editor reads textContent), only wrapped for layout. */
  (function splitCopy() {
    var c = $('.rail__copy');
    if (!c || $('.rail__copy-line', c)) return;
    var t = c.textContent, i = t.search(/all rights reserved/i);
    if (i <= 0) return;
    var head = doc.createTextNode(t.slice(0, i));
    var line = el('span', 'rail__copy-line', esc(t.slice(i).trim()));
    while (c.firstChild) c.removeChild(c.firstChild);
    c.appendChild(head); c.appendChild(line);
  })();

  /* ------------------------------------------------------------------
     One click handler for everything
     ------------------------------------------------------------------ */
  doc.addEventListener('click', function (e) {
    if (editing() || !e.target || !e.target.closest) return;
    var t = e.target;
    var card = t.closest('button.bento__card[aria-haspopup="dialog"]');
    if (card) { e.preventDefault(); openCard(card); return; }
    var res = t.closest('[data-pf-resources]');
    if (res) { e.preventDefault(); e.stopPropagation(); openResources(res); return; }
    var intro = t.closest('.intro-tile');
    if (intro) {
      e.preventDefault();
      var src = intro.getAttribute('data-pf-video');
      if (src && !intro.classList.contains('is-placeholder')) playVideo(src, 'Intro video', intro);
      return;
    }
    var pick = t.closest('.tgrid__pick');
    if (pick) { e.preventDefault(); selectPick(pick); return; }
    var cover = t.closest('.tgrid__cover');
    if (cover) { e.preventDefault(); playCover(cover); return; }
    var q = t.closest('.cgrid__faq-q');
    if (q) { e.preventDefault(); toggleFaq(q); return; }
  });

  /* ------------------------------------------------------------------
     Contact form
     ------------------------------------------------------------------ */
  function say(form, message) {
    var box = $('.cgrid__problem', form);
    if (!box) {
      box = el('p', 'cgrid__problem');
      box.setAttribute('role', 'alert');
      form.insertBefore(box, $('.cgrid__actions', form));
    }
    box.textContent = message;
    box.hidden = !message;
  }
  function check(form) {
    var bad = null, message = '';
    $$('input[required],textarea[required]', form).forEach(function (f) {
      var empty = !f.value.trim(), wrong = !empty && f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.value.trim());
      if (empty || wrong) f.setAttribute('aria-invalid', 'true'); else f.removeAttribute('aria-invalid');
      if ((empty || wrong) && !bad) { bad = f; message = wrong ? 'Please check your email address.' : 'Please fill in every box so I can get back to you.'; }
    });
    say(form, message);
    if (bad) bad.focus();
    return !bad;
  }
  function sent(form, name) {
    var done = el('div', 'cgrid__done',
      '<span class="cgrid__done-mark" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>' +
      '<h2 class="cgrid__done-title" tabindex="-1">Message sent</h2>' +
      '<p class="cgrid__done-body">Thank you' + (name ? ', ' + esc(name) : '') + '. I\'ll reply by email.</p>' +
      '<button type="button" class="cgrid__again">Send another message</button>');
    form.hidden = true;
    form.parentNode.appendChild(done);
    $('.cgrid__done-title', done).focus();
    $('.cgrid__again', done).addEventListener('click', function () {
      done.remove();
      form.hidden = false;
      form.elements.message.value = '';
      form.elements.message.focus();
    });
  }
  doc.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form.classList || !form.classList.contains('cgrid__form')) return;
    e.preventDefault();
    if (editing() || form.getAttribute('data-busy') || !check(form)) return;
    var slug = memberSlug();
    if (!slug) { say(form, "Your message wasn't sent. Please reload the page and try again."); return; }
    var button = $('.cgrid__submit', form), body = {}, stop = new AbortController(), timer = setTimeout(function () { stop.abort(); }, 20000);
    new FormData(form).forEach(function (v, k) { body[k] = v; });
    try { body.page = window.parent.location.href; } catch (err) { /* no page to name */ }
    form.setAttribute('data-busy', '1');
    button.disabled = true;
    button.classList.add('is-sending');
    fetch('/api/public/contact?m=' + encodeURIComponent(slug), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: stop.signal })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (r.ok && j.ok) return sent(form, String(body.firstName || '').trim());
          say(form, (r.status === 400 || r.status === 429) && typeof j.detail === 'string' ? j.detail : "Your message wasn't sent. Please try again in a few minutes.");
        });
      })
      .catch(function () { say(form, "Your message wasn't sent. Check your connection and try again."); })
      .then(function () {
        clearTimeout(timer);
        form.removeAttribute('data-busy');
        button.disabled = false;
        button.classList.remove('is-sending');
      });
  });

  // the first testimonial's video (if any) belongs to the cover from the start
  var firstPick = $('.tgrid__pick.is-active');
  var cover0 = $('.tgrid__cover');
  if (firstPick && cover0 && firstPick.getAttribute('data-pf-video')) cover0.setAttribute('data-pf-video', firstPick.getAttribute('data-pf-video'));
})();
