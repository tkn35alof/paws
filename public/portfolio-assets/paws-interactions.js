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
   - Home: Free resources panel; intro video (when one is set)
   - Testimonials: picker switches the cover; cover plays a set video
   - Contact: FAQ accordion, one answer open at a time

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
     ------------------------------------------------------------------ */
  function cardInfo(card) {
    return {
      kicker: text($('.bento__kicker', card)),
      title: text($('.bento__title, .bento__build-title', card)),
      desc: text($('.bento__desc, .bento__build-desc', card)),
      href: card.getAttribute('data-pf-href') || ''
    };
  }

  function galleryBody(card, info, style) {
    var shots = uniqueSrcs($$('.bento__media img', card));
    var wrap = el('div', 'pv-gal pv-gal--' + style);
    wrap.innerHTML = header('', info.title, info.desc);
    var list = el('div', 'pv-gal__list');
    shots.forEach(function (s, i) {
      var fig = el('figure', 'pv-gal__item');
      fig.innerHTML = '<img src="' + esc(s.src) + '" alt="' + esc(s.alt || (info.title + ' screenshot ' + (i + 1))) + '" loading="lazy" decoding="async">';
      fig.addEventListener('click', function () { fig.classList.toggle('is-zoom'); });
      list.appendChild(fig);
    });
    if (!shots.length) list.appendChild(el('p', 'pv__empty', 'No screenshots yet.'));
    wrap.appendChild(list);
    return wrap;
  }

  function carouselBody(card, info) {
    var shots = uniqueSrcs($$('.bento__media img', card));
    // a ring needs enough cards to look full: repeat short sets
    var base = shots.slice();
    while (base.length && shots.length < 8) shots = shots.concat(base);
    var wrap = el('div', 'pv-ring');
    wrap.innerHTML = header('', info.title, info.desc);
    var stage = el('div', 'pv-ring__stage');
    var ring = el('div', 'pv-ring__ring');
    var n = Math.max(shots.length, 1);
    var step = 360 / n;
    var radius = Math.round(Math.max(300, n * 52));
    shots.forEach(function (s, i) {
      var f = el('figure', 'pv-ring__item');
      f.style.transform = 'rotateY(' + (i * step) + 'deg) translateZ(' + radius + 'px)';
      f.innerHTML = '<img src="' + esc(s.src) + '" alt="' + esc(s.alt) + '" decoding="async">';
      ring.appendChild(f);
    });
    stage.appendChild(ring);
    wrap.appendChild(stage);
    var hint = el('p', 'pv-ring__hint', 'Drag to spin');
    wrap.appendChild(hint);
    // drag / swipe to spin; otherwise it turns slowly by itself
    var angle = 0, drag = null, last = 0;
    function paint() { ring.style.transform = 'translateZ(' + (-radius) + 'px) rotateY(' + angle + 'deg)'; }
    function tick(t) {
      if (!wrap.isConnected) return;
      if (!drag && !matchMedia('(prefers-reduced-motion: reduce)').matches) angle -= (t - (last || t)) * 0.012;
      last = t; paint(); requestAnimationFrame(tick);
    }
    stage.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, a: angle }; stage.setPointerCapture(e.pointerId); });
    stage.addEventListener('pointermove', function (e) { if (drag) angle = drag.a + (e.clientX - drag.x) * 0.35; });
    stage.addEventListener('pointerup', function () { drag = null; });
    stage.addEventListener('pointercancel', function () { drag = null; });
    requestAnimationFrame(tick);
    return wrap;
  }

  function chipsBody(card, info) {
    var logos = uniqueSrcs($$('.bento__logos img', card));
    var seen = {}, chips = [];
    $$('.bento__chip', card).forEach(function (c) {
      var name = text(c);
      if (name && !seen[name]) { seen[name] = 1; chips.push({ name: name, status: c.getAttribute('data-status') || '' }); }
    });
    var wrap = el('div', 'pv-ai');
    var built = logos.length
      ? '<div class="pv-ai__built"><span class="pv__kicker">Built with</span>' +
        logos.map(function (l) { return '<span class="pv-ai__logo"><img src="' + esc(l.src) + '" alt="" width="22" height="22"></span>'; }).join('') + '</div>'
      : '';
    wrap.innerHTML = header('', info.title, info.desc) + built;
    var grid = el('div', 'pv-ai__grid');
    chips.forEach(function (c) {
      grid.appendChild(el('article', 'pv-ai__card',
        '<span class="pv-ai__status' + (/live/i.test(c.status) ? ' is-live' : '') + '">' + esc(c.status || 'Project') + '</span>' +
        '<h3 class="pv-ai__name">' + esc(c.name) + '</h3>'));
    });
    if (!chips.length) grid.appendChild(el('p', 'pv__empty', 'No agents listed yet.'));
    wrap.appendChild(grid);
    return wrap;
  }

  function pageBody(card, info) {
    if (/^https?:\/\//i.test(info.href)) {
      var f = el('iframe', 'pv-page__frame');
      f.src = info.href;
      f.title = info.title;
      f.loading = 'lazy';
      f.setAttribute('referrerpolicy', 'no-referrer');
      f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-forms');
      return f;
    }
    // No page yet: show the card's own write-up, larger.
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
    wrap.appendChild(el('p', 'pv-page__soon', 'The full write-up for this project is coming soon.'));
    return wrap;
  }

  function openCard(card) {
    var id = card.getAttribute('data-id') || (card.classList.contains('bento__card--build') ? 'build' : '');
    var info = cardInfo(card);
    var body, wide = false, tall = false;
    if (id === 'workflows') { body = galleryBody(card, info, 'row'); wide = true; }
    else if (id === 'apps') { body = galleryBody(card, info, 'grid'); wide = true; }
    else if (id === 'funnels') { body = carouselBody(card, info); wide = true; tall = true; }
    else if (id === 'ai') { body = chipsBody(card, info); }
    else { body = pageBody(card, info); wide = tall = !!info.href; }
    var bar = info.href ? info.href.replace(/^https?:\/\//, '').replace(/\?.*$/, '') : info.title;
    openViewer({ title: info.title || 'Project', bar: bar, body: body, wide: wide, tall: tall, opener: card });
  }

  /* ------------------------------------------------------------------
     Home: Free resources, intro video
     ------------------------------------------------------------------ */
  function openResources(btn) {
    var name = text($('.rail__name'));
    var slugLink = $('a.rail__link[href*="/projects"]');
    var contactLink = $('a.rail__link[href*="/contact"]');
    var body = el('div', 'pv-res');
    body.innerHTML = header('Free resources', 'Things I built, free to use',
      (name ? name + ' is' : 'I am') + ' putting together templates, tools and guides to share. They will appear here as soon as they are ready.') +
      '<div class="pv-res__actions">' +
      (slugLink ? '<a class="pv-res__btn" href="' + esc(slugLink.getAttribute('href')) + '">See my projects</a>' : '') +
      (contactLink ? '<a class="pv-res__btn pv-res__btn--ghost" href="' + esc(contactLink.getAttribute('href')) + '">Ask me for one</a>' : '') +
      '</div>';
    // links inside the viewer navigate the PAWS app like the rail does
    $$('a', body).forEach(function (a) { a.addEventListener('click', closeViewer); });
    openViewer({ title: 'Free resources', body: body, bare: true, opener: btn });
  }

  function playVideo(src, title, opener) {
    var v = el('video', 'pv-video');
    v.src = src; v.controls = true; v.autoplay = true; v.playsInline = true;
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
    var vid = $('video', stage); if (vid) vid.remove();
    cover.hidden = false;
    var thumb = $('.tgrid__pick-thumb img', pick);
    var coverImg = $('.tgrid__cover-img', cover);
    if (thumb && coverImg) coverImg.setAttribute('src', thumb.getAttribute('src'));
    var kicker = text($('.tgrid__pick-kicker', pick));
    var meta = text($('.tgrid__pick-meta', pick));
    var ck = $('.tgrid__cover-kicker', cover);
    var cs = $('.tgrid__cover-sub', cover);
    if (ck) ck.textContent = kicker.replace(/^Testimonial/i, 'Client testimonial');
    if (cs) cs.textContent = (meta ? meta + ' \u00b7 ' : '') + 'Tap to play';
    cover.setAttribute('aria-label', 'Play client testimonial ' + (i + 1) + (meta ? ', ' + meta : ''));
    var v = pick.getAttribute('data-pf-video');
    if (v) cover.setAttribute('data-pf-video', v); else cover.removeAttribute('data-pf-video');
  }

  function playCover(cover) {
    var src = cover.getAttribute('data-pf-video');
    if (!src) { cover.classList.add('is-nudge'); setTimeout(function () { cover.classList.remove('is-nudge'); }, 600); return; }
    var v = el('video', 'tgrid__video');
    v.src = src; v.controls = true; v.autoplay = true; v.playsInline = true;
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

  /* ------------------------------------------------------------------
     One click handler for everything
     ------------------------------------------------------------------ */
  doc.addEventListener('click', function (e) {
    if (editing() || !e.target || !e.target.closest) return;
    var t = e.target;
    var card = t.closest('button.bento__card[aria-haspopup="dialog"]');
    if (card) { e.preventDefault(); openCard(card); return; }
    var cta = t.closest('.home__cta');
    if (cta) { e.preventDefault(); openResources(cta); return; }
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

  // the first testimonial's video (if any) belongs to the cover from the start
  var firstPick = $('.tgrid__pick.is-active');
  var cover0 = $('.tgrid__cover');
  if (firstPick && cover0 && firstPick.getAttribute('data-pf-video')) cover0.setAttribute('data-pf-video', firstPick.getAttribute('data-pf-video'));
})();
