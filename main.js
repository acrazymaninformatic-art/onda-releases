/* Onda's web. No libraries: sound.js plays the songs, wave.js draws the wave, and this joins them to the page. */
import { SONGS, lasts, player } from './sound.js'
import { wave } from './wave.js'

const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)]
const T = JSON.parse($('#data').textContent), root = document.documentElement
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const store = { get(k) { try { return localStorage.getItem(k) } catch { return null } }, set(k, v) { try { localStorage.setItem(k, v) } catch { /* private window */ } } }
root.classList.toggle('on-pc', /Windows/.test(navigator.userAgent))

/* ---- language: each one has its address; if the browser speaks the other, the page says so once ---- */
const mine = /^(es|ca|gl|eu)\b/i.test(navigator.language) ? 'es' : 'en'
if (mine !== root.lang && !store.get('onda.web.lang')) $('.offer').hidden = false
$('.offer button').onclick = () => { $('.offer').hidden = true; store.set('onda.web.lang', root.lang) }
for (const a of $$('.lang, .offer a')) a.addEventListener('click', () => store.set('onda.web.lang', a.closest('[lang]').lang))

/* ---- the player: the phone, the bar at the bottom, the mix and the lyrics are all the same one ---- */
const sound = player(show)
const phone = $('.phone'), now = $('.now'), home = $('.home'), dock = $('.dock')
let demoSeen = true
function show(s) {
  const song = T.songs[Math.max(0, s.song)]
  root.classList.toggle('playing', s.playing)
  for (const e of $$('[data-cover]')) if (e.getAttribute('src') !== song.cover) e.src = song.cover
  for (const e of $$('[data-title]')) e.textContent = song.title
  for (const e of $$('[data-artist]')) e.textContent = song.artist
  for (const e of $$('[data-label]')) e.setAttribute('aria-label', s.playing ? T.pause : T.play)
  for (const e of $$('[data-play]')) e.setAttribute('aria-current', String(+e.dataset.play === s.song))
  $('#mixplay').classList.toggle('on', s.mixing)
  $('#mixplay span').textContent = s.mixing ? T.mixStop : T.mixPlay
  $('#lyrplay').classList.toggle('on', s.playing && !s.mixing && s.song === 2)
  docking()
  frame()
}
function docking() {
  const up = sound.state.song >= 0 && !demoSeen
  dock.classList.toggle('up', up)
  dock.inert = !up
}
function sheet(open) {
  phone.classList.toggle('open', open)
  now.inert = !open
  home.inert = open
}
for (const b of $$('[data-play]')) b.onclick = () => { sound.play(+b.dataset.play); setTimeout(() => { sheet(true); $('[data-close]').focus({ preventScroll: true }) }, calm ? 0 : 260) }
for (const b of $$('[data-toggle]')) b.onclick = () => sound.toggle()
for (const b of $$('[data-skip]')) b.onclick = () => sound.skip(+b.dataset.skip)
$('[data-open]').onclick = () => { sheet(true); $('[data-close]').focus({ preventScroll: true }) }
$('[data-close]').onclick = () => { sheet(false); $('[data-open]').focus({ preventScroll: true }) }
now.addEventListener('keydown', (e) => { if (e.key === 'Escape') $('[data-close]').click() })
new IntersectionObserver(([e]) => { demoSeen = e.isIntersecting; docking() }, { threshold: 0.15 }).observe(phone)

/* ---- the mix: two songs on one beat ---- */
const deck = $('.deck canvas'), cross = $('#cross'), tempo = $('.tempo b')
const A = 0, B = 3
let other = '#5fd0de' // the second thread
const rnd = (s) => { const x = Math.sin(s * 127.1) * 43758.5; return x - Math.floor(x) }
/** How tall a song's bar is on each step: taken from what its drums and bass really play. */
const tall = (song, n) => {
  const i = ((n % 16) + 16) % 16
  return Math.min(1, 0.2 + (song.kick[i] === 'x' ? 0.55 : 0) + (song.snare[i] === 'x' ? 0.42 : 0) + (song.bass[i] === 'x' ? 0.16 : 0) + (song.stab[i] === 'x' ? 0.1 : 0) + 0.1 * rnd(n))
}
let x = 0.38, auto = 0
const brush = (cv) => {
  const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), c = cv.getContext('2d')
  if (cv.width !== Math.round(r.width * d) || cv.height !== Math.round(r.height * d)) { cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d) }
  c.setTransform(d, 0, 0, d, 0, 0)
  c.clearRect(0, 0, r.width, r.height)
  return [c, r.width, r.height]
}
let word = '#ff8f4d'
function drawMix() {
  const [c, w, h] = brush(deck)
  if (!w) return
  const gap = Math.max(8, w / 120), mid = h / 2, x0 = Math.min(w - 16, Math.max(16, x * w)), run = sound.state.mixing ? sound.steps() : 64
  const first = Math.floor(run) - 40, off = (run % 1) * gap
  c.lineCap = 'round'
  c.lineWidth = gap * 0.52
  for (let i = -1; i * gap - off < w + gap; i++) {
    const px = i * gap - off + gap / 2, k = Math.min(1, Math.max(0, 0.5 + (px - x0) / (w * 0.42)))
    for (const [v, col, up] of [[tall(SONGS[A], first + i) * Math.cos((k * Math.PI) / 2), word, -1], [tall(SONGS[B], first + i) * Math.sin((k * Math.PI) / 2), other, 1]]) {
      if (v < 0.03) continue
      c.strokeStyle = col
      c.globalAlpha = 0.3 + 0.7 * v
      c.beginPath()
      c.moveTo(px, mid + up * gap * 0.5)
      c.lineTo(px, mid + up * (gap * 0.5 + v * (mid - gap * 1.3)))
      c.stroke()
    }
  }
  c.globalAlpha = 1
  c.strokeStyle = c.fillStyle = '#f2f4f7'
  c.lineWidth = 2
  c.beginPath(); c.moveTo(x0, 6); c.lineTo(x0, h - 6); c.stroke()
  c.beginPath(); c.roundRect(x0 - 16, mid - 32, 32, 64, 16); c.fill()
  c.strokeStyle = '#0b0d10'
  for (const o of [-4, 4]) { c.beginPath(); c.moveTo(x0 + o, mid - 9); c.lineTo(x0 + o, mid + 9); c.stroke() }
}
function slide(v) {
  x = v
  sound.slide(x)
  const bpm = String(Math.round(SONGS[A].bpm + (SONGS[B].bpm - SONGS[A].bpm) * x))
  if (tempo.textContent !== bpm) tempo.textContent = bpm
  cross.setAttribute('aria-valuetext', `${Math.round(x * 100)} %, ${bpm} ${T.bpm}`)
  drawMix()
}
cross.oninput = () => { auto = 0; slide(cross.value / 100) }
$('#mixplay').onclick = () => { auto = 0; if (sound.state.mixing) sound.pause(); else sound.mix(A, B, x) }
$('#mixauto').onclick = () => {
  cross.value = 0
  slide(0)
  sound.mix(A, B, 0)
  auto = performance.now()
}
new ResizeObserver(drawMix).observe(deck)

/* ---- lyrics: eight lines, two bars each, over the third song ---- */
const lines = $$('.lines button'), LINE = 32
let lit = -1
function sing() {
  const s = sound.state, n = s.song === 2 && !s.mixing ? Math.floor((sound.steps() % (LINE * 8)) / LINE) : 0
  if (n === lit) return
  lit = n
  lines.forEach((b, i) => { b.classList.toggle('on', i === n); b.classList.toggle('past', i < n); if (i === n) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current') })
}
lines.forEach((b, i) => { b.onclick = () => sound.play(2, i * LINE) })
$('#lyrplay').onclick = () => { if (sound.state.song === 2 && !sound.state.mixing) sound.toggle(); else sound.play(2) }
$('#translate').onchange = (e) => $('.lines').classList.toggle('translated', e.target.checked)

/* ---- the room: everyone's line is at the same second ---- */
const people = $$('.sala li'), born = performance.now()
function together() {
  const s = sound.state, t = s.song >= 0 ? sound.seconds() : calm ? 21 : ((performance.now() - born) / 1000) % 78, song = SONGS[Math.max(0, s.song)], whole = lasts(Math.max(0, s.song))
  for (const li of people) {
    if (li.hidden) continue
    const [c, w, h] = brush($('canvas', li)), gap = 6, x0 = (t / whole) * w
    c.lineCap = 'round'; c.lineWidth = 3
    for (let i = 0; i * gap < w - 3; i++) {
      const px = i * gap + 2, v = tall(song, i) * (0.55 + 0.45 * rnd(i + 40)) * h * 0.42
      c.strokeStyle = px <= x0 ? li.style.getPropertyValue('--c') : '#3a424e'
      c.beginPath(); c.moveTo(px, h / 2 - v); c.lineTo(px, h / 2 + v); c.stroke()
    }
    const e = $('time', li), v = clock(t)
    if (e.textContent !== v) e.textContent = v
  }
}
const knock = $('.knock')
const answer = (yes) => { $('#dani').hidden = !yes; $('p', knock).textContent = yes ? T.joined : T.left; for (const b of $$('button', knock)) b.hidden = true; together() }
$('[data-allow]').onclick = () => answer(true)
$('[data-deny]').onclick = () => answer(false)

/* ---- your colour: the buttons, the wave and the page's own light ---- */
const film = wave($('.wave'), { beat: sound.beat, still: calm })
const dot = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
const rgb = (v) => { dot.fillStyle = v; dot.fillRect(0, 0, 1, 1); return [...dot.getImageData(0, 0, 1, 1).data] }
const hue = $('#hue')
function paint(h) {
  // greens and blues can't be as vivid as reds on a screen: ask them for less
  const c = h > 170 && h < 250 ? 0.12 : h > 110 && h <= 170 ? 0.14 : 0.17
  const fill = h === 48 ? '#f0722b' : `oklch(0.7 ${c} ${h})`, lit = h === 48 ? '#ff8f4d' : `oklch(0.79 ${c * 0.85} ${h})`
  root.style.setProperty('--fill', fill)
  root.style.setProperty('--word', lit)
  const [r, g, b] = rgb(lit)
  word = `rgb(${r} ${g} ${b})`
  // two threads of the same colour would read as one: near the sea, the other turns to ember
  other = h > 165 && h < 250 ? '#ff8f4d' : '#5fd0de'
  film?.colour(...[fill, other].map((v) => rgb(v).slice(0, 3).map((n) => n / 255)))
  const p = $$('[data-hue]').find((e) => +e.dataset.hue === h)
  for (const e of $$('[data-hue]')) e.setAttribute('aria-pressed', String(e === p))
  hue.setAttribute('aria-valuetext', p ? p.textContent : `${T.custom}, ${h}°`)
  drawMix()
}
hue.oninput = () => paint(+hue.value)
for (const b of $$('[data-hue]')) b.onclick = () => { hue.value = b.dataset.hue; paint(+hue.value) }

/* ---- one wave: four threads meet and go into the queue, as far as the scroll has come ---- */
const one = $('.one'), join = $('.join'), svg = $('.threads')
const HUES = ['#ff8f4d', '#5fd0de', '#b79bff', '#57d394']
let paths = []
function weave() {
  const box = join.getBoundingClientRect(), q = $('.queue').getBoundingClientRect(), wide = innerWidth > 860
  const from = $$('.from li').map((li) => { const r = $('.i', li).getBoundingClientRect(), t = li.getBoundingClientRect(); return wide ? [t.right - box.left + 14, r.top + r.height / 2 - box.top] : [r.left + r.width / 2 - box.left, t.bottom - box.top + 6] })
  const to = wide ? [q.left - box.left, q.top + q.height / 2 - box.top] : [q.left + q.width / 2 - box.left, q.top - box.top]
  const meet = wide ? [from[0][0] + (to[0] - from[0][0]) * 0.66, to[1]] : [to[0], from.at(-1)[1] + (to[1] - from.at(-1)[1]) * 0.62]
  svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`)
  const d = from.map(([a, b], i) => {
    const o = (i - 1.5) * 5
    return wide
      ? `M${a} ${b}C${a + (meet[0] - a) * 0.55} ${b} ${a + (meet[0] - a) * 0.5} ${meet[1] + o} ${meet[0]} ${meet[1] + o}L${to[0]} ${to[1] + o}`
      : `M${a} ${b}C${a} ${b + (meet[1] - b) * 0.6} ${meet[0] + o} ${b + (meet[1] - b) * 0.4} ${meet[0] + o} ${meet[1]}L${to[0] + o} ${to[1]}`
  })
  svg.innerHTML = d.map((p, i) => `<path d="${p}" pathLength="1" style="stroke:${HUES[i]}" class="halo"/><path d="${p}" pathLength="1" style="stroke:${HUES[i]}"/>`).join('')
  paths = $$('path', svg)
  gather()
}
function gather() {
  const r = one.getBoundingClientRect(), k = calm ? 1 : Math.min(1, Math.max(0, one.classList.contains('pinned') ? -r.top / (r.height - innerHeight) * 1.25 + 0.12 : (innerHeight * 0.75 - join.getBoundingClientRect().top) / (innerHeight * 0.55)))
  paths.forEach((p, i) => { const v = Math.min(1, Math.max(0, (k - Math.floor(i / 2) * 0.07) / 0.62)); p.style.strokeDashoffset = 1 - v; p.style.opacity = v > 0 ? '' : 0 })
  $$('.queue li').forEach((li, i) => li.classList.toggle('in', k > 0.6 + i * 0.09))
}
const pin = () => { one.classList.remove('pinned'); one.classList.toggle('pinned', !calm && $('.hold').scrollHeight + 156 <= innerHeight); weave() }
let wide = 0
addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; pin() } })
addEventListener('scroll', gather, { passive: true })
// holding this part still makes the page longer: a link straight to a section has to be followed again
const land = () => { pin(); if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }) }
document.fonts.ready.then(land)

/* ---- one clock for everything that moves, and only while it can be seen ---- */
const seen = new Set()
const eye = new IntersectionObserver((list) => { for (const e of list) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target) } if (seen.size) frame() }, { rootMargin: '10% 0px' })
const mixing = $('.mix'), room = $('.sala')
for (const e of [mixing, room]) eye.observe(e)
let raf = 0
function frame() {
  if (raf) return
  raf = requestAnimationFrame((t) => {
    raf = 0
    const s = sound.state
    if (auto) {
      // eight seconds of the DJ's own hand
      const k = Math.min(1, Math.max(0, (t - auto - 900) / 8000)), v = k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2
      cross.value = v * 100
      slide(v)
      if (k === 1 || !s.mixing) auto = 0
    } else if (s.mixing && seen.has(mixing)) drawMix()
    if (seen.has(room)) together()
    sing()
    if (s.song >= 0) {
      const at = sound.seconds(), whole = lasts(s.song)
      for (const e of $$('[data-prog]')) e.style.transform = `scaleX(${at / whole})`
      $('[data-now]').textContent = clock(at)
      $('[data-left]').textContent = `-${clock(whole - at)}`
    }
    if (s.playing || (seen.has(room) && !calm && s.song < 0)) frame()
  })
}
paint(48)
slide(x)
sing()
together()

/* ---- downloads: always the newest build. versions.json is rewritten whenever a release is published ---- */
const REPO = 'acrazymaninformatic-art/onda-releases'
const json = (u) => fetch(u, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null)
async function latest() {
  const v = (await json(new URL('versions.json', import.meta.url))) ?? (await json(`https://raw.githubusercontent.com/${REPO}/main/versions.json`))
  for (const [k, b, need] of [['apk', v?.android, T.needApk], ['win', v?.windows, T.needWin]]) {
    if (!b?.url) continue
    for (const a of $$(`[data-dl=${k}]`)) a.href = b.url
    $(`[data-meta=${k}]`).textContent = `${need} · ${T.version} ${b.version}${b.size ? `, ${Math.round(b.size / 1048576)} MB` : ''}`
  }
}
latest()
document.addEventListener('visibilitychange', () => { if (!document.hidden) { latest(); frame() } })
