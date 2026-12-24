// Everything that moves on the combined page. No libraries: CSS does the animating, this says when.
const root = document.documentElement
const $ = (s) => document.querySelector(s)
const all = (s) => [...document.querySelectorAll(s)]
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const mix = (a, b, t) => a + (b - a) * t
const hold = (n) => Math.min(1, Math.max(0, n))

/* The clock: follows the scroll through the day, and the chat's times while the top is on screen */
const wrap = $('.day-wrap'), scenes = all('[data-minutes]'), move = $('.clock-move')
const hour = $('.clock .hour'), minute = $('.clock .minute'), label = $('.clock-time')
let chatTime = -133, shown = -133, target = -133, framed = 0

function hands(m) {
  hour.style.transform = `rotate(${m / 2}deg)`
  minute.style.transform = `rotate(${m * 6}deg)`
  const d = ((Math.round(m) % 1440) + 1440) % 1440
  const text = `${Math.floor(d / 60) % 12 || 12}:${String(d % 60).padStart(2, '0')} ${d < 720 ? 'AM' : 'PM'}`
  if (label.textContent !== text) label.textContent = text
}
function draw() {
  framed = 0
  const mid = innerHeight / 2
  const at = scenes.map((s) => { const r = s.getBoundingClientRect(); return { top: r.top, y: r.top + r.height / 2, bottom: r.bottom, m: Number(s.dataset.minutes) } })
  at[0].m = chatTime
  at[0].y = Math.min(at[0].y, at[0].top + mid) // the clock waits for the scroll to start
  let i = at.findIndex((s) => s.bottom > mid)
  if (i < 0) i = at.length - 1
  const next = at.findIndex((s) => s.y > mid)
  const t = next > 0 ? (mid - at[next - 1].y) / (at[next].y - at[next - 1].y) : 0
  target = next < 0 ? at[at.length - 1].m : next === 0 ? at[0].m : calm.matches ? at[i].m : mix(at[next - 1].m, at[next].m, t)
  // Small above the chat at the top, full size beside the day, highest at midday like the sun
  const grow = next === 0 ? 0 : next === 1 ? hold(t * 1.25) : 1
  const day = hold((target - 430) / (1420 - 430))
  move.style.setProperty('--grow', grow.toFixed(3))
  move.style.setProperty('--sun', calm.matches ? 0 : Math.sin(day * Math.PI).toFixed(3))
  const now = i === 0 ? 'hero' : scenes[i].classList[1]
  if (wrap.dataset.now !== now) wrap.dataset.now = now
  root.classList.toggle('in-day', at[1].top < mid && at[at.length - 1].bottom > 120)
  const gap = target - shown
  shown = calm.matches || Math.abs(gap) < .4 ? target : shown + gap * .16
  hands(shown)
  if (shown !== target) ask()
}
const ask = () => { framed ||= requestAnimationFrame(draw) }
addEventListener('scroll', ask, { passive: true })
addEventListener('resize', ask)

/* The chat at the top plays when it's looked at, and the clock moves along with it */
const chats = $('.chats')
let timers = [], watched = false
function play() {
  timers.forEach(clearTimeout)
  const chat = $(`[data-chat="${root.dataset.biz}"]`)
  all('.chat').forEach((c) => c.classList.remove('playing'))
  void chat.offsetWidth // start its animation again
  chat.classList.add('playing')
  timers = [...chat.querySelectorAll('[data-m]')].map((li, i) => setTimeout(() => { chatTime = Number(li.dataset.m); ask() }, calm.matches ? 0 : 150 + i * 900))
}
function start() {
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); watched = true; play() } }, { rootMargin: '0px 0px -20% 0px' }).observe(chats)
}

/* Which business it's about; remembered for the next visit */
const picks = all('[data-pick]')
function pick(key) {
  root.dataset.biz = key
  picks.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pick === key)))
  try { localStorage.setItem('paws-business', key) } catch {}
}
let saved
try { saved = localStorage.getItem('paws-business') } catch {}
if (picks.some((b) => b.dataset.pick === saved)) pick(saved)
picks.forEach((b) => b.addEventListener('click', () => {
  pick(b.dataset.pick)
  if (watched) play()
  if (b.closest('[data-again]')) $('#day').scrollIntoView()
}))

/* Stories and steps come in once, when they're reached */
const seen = new IntersectionObserver((list) => list.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target) }
}), { rootMargin: '0px 0px -22% 0px' })
all('.scene, [data-see]').forEach((s) => seen.observe(s))

/* The loading effect ends by flying its clock onto the real one. Any click, key or scroll skips it. */
const cover = $('.intro-cover')
async function leave() {
  const from = $('.intro-clock').getBoundingClientRect(), to = $('.clock .dial').getBoundingClientRect()
  const onPage = matchMedia('(min-width: 861px)').matches && to.bottom > 0 && to.top < innerHeight
  const fly = onPage
    ? `translate(${to.left + to.width / 2 - from.left - from.width / 2}px, ${to.top + to.height / 2 - from.top - from.height / 2}px) scale(${to.width / from.width})`
    : 'scale(6)'
  const easing = 'cubic-bezier(.7, 0, .2, 1)'
  root.classList.add('leaving')
  await Promise.all([
    $('.intro-clock').animate({ transform: ['none', fly], opacity: [1, onPage ? 1 : 0] }, { duration: 650, easing, fill: 'forwards' }).finished,
    cover.animate({ backgroundColor: ['#100c26', '#100c2600'] }, { duration: 400, delay: 200, easing: 'ease-out', fill: 'forwards' }).finished,
  ])
}
function done() { root.classList.remove('intro', 'leaving'); start() }
if (root.classList.contains('intro')) {
  let over = false
  const finish = () => { if (!over) { over = true; done() } }
  ;['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach((e) => addEventListener(e, finish, { once: true, passive: true }))
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  // The effect's own length, counted from when the page first showed it
  const began = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? performance.now()
  Promise.all([wait(Math.max(0, began + 1500 - performance.now())), Promise.race([document.fonts.ready, wait(1500)])])
    .then(() => !over && leave()).then(finish, finish)
} else start()

/* The calendar comes from PAWS HQ: give it this page's look, and as much height as it asks for */
const cal = $('.hq')
function dress() {
  const doc = cal.contentDocument
  if (!doc?.querySelector('#book') || doc.querySelector('[href="/frame.css"]')) return
  const link = Object.assign(doc.createElement('link'), { rel: 'stylesheet', href: '/frame.css' })
  link.onload = link.onerror = () => cal.classList.add('ready')
  doc.head.append(link)
}
cal.addEventListener('load', () => { dress(); setTimeout(() => cal.classList.add('ready'), 1500) })
dress()
addEventListener('message', (e) => {
  if (e.origin === location.origin && e.source === cal.contentWindow && e.data?.book === 'size') cal.style.height = Math.min(3000, Math.max(120, Number(e.data.height) || 0)) + 'px'
})

/* Phone menu */
const menu = $('.menu')
menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.open = false })
document.addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.open = false })
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus() } })

/* A signed-in member gets their own menu. Visitors never download it. The main site makes the file. */
const memberMenu = '/assets/member-menu.js'
try {
  if (Object.keys(localStorage).some((k) => /^sb-.+-auth-token$/.test(k))) import(/* @vite-ignore */ memberMenu).then((m) => m.fill()).catch(() => {})
} catch {}

draw()
