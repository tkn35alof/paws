// The sections the owner adds to the home page in HQ (Website, "Add a section"). One place draws them: the site's build
// (site/plugin.js) and the preview in HQ's editor (public/edit.js). Every text is escaped, and only known players load.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const lines = (s) => String(s || '').split(/\n\s*\n/).filter((p) => p.trim()).map((p) => `<p>${esc(p.trim()).replace(/\n/g, '<br>')}</p>`).join('')
const picture = (s) => (/^img:[\w-]+$/.test(s || '') ? '/p/img/' + s.slice(4) : '')
const PLAYER = /^https:\/\/(www\.youtube-nocookie\.com\/embed|www\.loom\.com\/embed|player\.vimeo\.com\/video)\/[\w-]+$/
const GOES = /^(https?:\/\/|\/(?!\/)|#|mailto:|tel:)/i

export function section(x) {
  const src = picture(x.image), title = x.title ? `<h2>${esc(x.title)}</h2>` : ''
  const button = x.button && GOES.test(x.link || '') ? `<p class="acts"><a class="btn" href="${esc(x.link)}">${esc(x.button)}</a></p>` : ''
  const items = (x.items || []).filter((i) => i.a || i.b)
  if (x.kind === 'words') {
    if (!title && !x.text && !src) return ''
    if (src) return `<section class="inner block own-two"><div>${title}<div class="own-text">${lines(x.text)}</div>${button}</div><img src="${src}" alt="${esc(x.alt)}" loading="lazy"></section>`
    return `<section class="inner block pair">${title || '<span></span>'}<div class="own-text">${lines(x.text)}${button}</div></section>`
  }
  const head = title || x.text ? `<div class="head">${title}${lines(x.text)}</div>` : ''
  if (x.kind === 'cards') return head || items.length ? `<section class="inner block">${head}<ul class="own-cards">${items.map((i) => `<li>${i.a ? `<h3>${esc(i.a)}</h3>` : ''}${i.b ? `<p>${esc(i.b)}</p>` : ''}</li>`).join('')}</ul>${button}</section>` : ''
  if (x.kind === 'numbers') return items.length ? `<section class="own-band"><div class="inner block">${head}<ul class="own-numbers">${items.map((i) => `<li><b>${esc(i.a)}</b><span>${esc(i.b)}</span></li>`).join('')}</ul>${button}</div></section>` : ''
  if (x.kind === 'video') return PLAYER.test(x.video || '') ? `<section class="inner block own-film">${head}<details><summary${src ? ` style="background-image:url(${src})"` : ''}><span>Play the video</span></summary><iframe src="${esc(x.video)}" title="${esc(x.title || 'Video')}" loading="lazy" allow="fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe></details>${button}</section>` : ''
  return ''
}
