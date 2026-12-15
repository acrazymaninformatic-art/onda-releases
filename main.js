/* Onda's web. No libraries: the story is rendered with Remotion (intro/web.sh) and played here by the scroll. */
const REPO = 'acrazymaninformatic-art/onda-releases'
const $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)]

/* ---- language: the visitor's, with a switch. Spanish is the one written in index.html ---- */
const EN = {
  title: 'Onda: all your music, no ads', skip: 'Skip to content', nav: 'Sections', navMix: 'The mix', navPhone: 'On your phone', navColor: 'Your colour', get: 'Download',
  h1: 'Tap a song and it’s already playing.', sub: 'Music with no ads and no subscription, on your phone and your PC. Your playlists go with you.',
  getApk: 'Download for Android', getWin: 'Download for Windows', hint: 'Scroll',
  qTitle: 'One wave for everything you listen to', qText: 'Songs, your local radio, podcasts and your own files, in the same queue.',
  mTitle: 'The DJ mixes for you', mText: 'Onda measures the tempo and the key of both songs and decides where they cross. Drag and do the mix yourself.', mLabel: 'Go from one song to the other', mOut: 'The one ending', mIn: 'The one coming in',
  pTitle: 'Made anew for your phone', pText: 'Glass, gestures that follow your finger and everything within reach of your thumb. It keeps playing with the screen off, and your library is kept in your own Google Drive.',
  cTitle: 'Make it your colour', cText: 'The app’s buttons are whatever colour you say.',
  ember: 'Ember', sea: 'Sea', violet: 'Violet', green: 'Green',
  bTitle: 'One leaves, the next arrives', bText: 'At the end of every song, the next one weaves into it. No silences, no jumps in volume.',
  sTitle: 'It never stops', sText: 'With the screen off, from the widget or with your phone locked: the music keeps playing.',
  tTitle: 'Hear the same thing, at once', tText: 'Make a room, share the code and everyone hears the same song at the same second, each on their own phone. Whoever joins asks first, and you decide.',
  fTitle: 'And also',
  listen: 'For listening',
  listen0: 'Lyrics that follow the song', listen0d: 'Line by line, and translated into your language if you like.',
  listen1: 'Crossfade between songs', listen1d: 'A fade as long as you like; the DJ matches the beat of both.',
  listen2: 'Equaliser and even volume', listen2d: 'Every song plays at the same level, no jumps between them.',
  listen3: 'Speed and sleep timer', listen3d: 'Faster podcasts, and music that stops when you fall asleep.',
  discover: 'For discovering',
  discover0: 'The DJ, with a voice', discover0d: 'Endless stations: Flow, Discover and Memories. You choose how much is new.',
  discover1: 'Your daily mix', discover1d: 'A new playlist every morning, made from what you play.',
  discover2: 'Genres and moments', discover2d: 'Reggaeton, chill, workout, focus… for every moment.',
  discover3: 'Radio and podcasts', discover3d: 'Thousands of live stations from all over the world, and your podcasts.',
  yours: 'Always with you',
  yours0: 'Widget and quick controls', yours0d: 'On your home screen, in quick settings and with the phone locked.',
  yours1: 'Listen together', yours1d: 'A room with friends: everyone hears the same thing at once.',
  yours2: 'Bring your playlists', yours2d: 'Import them from Spotify or YouTube Music.',
  yours3: 'Your files', yours3d: 'The music you keep on your phone, offline too.',
  yours4: 'Your stats and your year', yours4d: 'Minutes, artists and streaks, ready to share.',
  yours5: 'On your phone and your PC', yours5d: 'Your library, the same on both, kept in your Google Drive.',
  gTitle: 'Press play', needApk: 'Android 8 or later', needWin: 'Windows 10 and 11',
  helpApk: 'Open the file on your phone and allow installing apps from your browser. Later versions reach you inside Onda.', helpWin: 'If Windows says it doesn’t know the app, choose “More info” and then “Run anyway”.',
  legal: 'Onda is not affiliated with YouTube, Google or Spotify.', privacy: 'Privacy', all: 'All versions'
}
const ES = { title: document.title, ember: 'Brasa', sea: 'Mar', violet: 'Violeta', green: 'Verde' }
for (const e of $$('[data-t]')) ES[e.dataset.t] = e.textContent
for (const e of $$('[data-t-label]')) ES[e.dataset.tLabel] = e.getAttribute('aria-label')
for (const e of $$('[data-t-alt]')) ES[e.dataset.tAlt] = e.alt
let saved = null
try { saved = localStorage.getItem('onda.web.lang') } catch { /* private window */ }
let lang = saved ?? (/^(es|ca|gl|eu)\b/i.test(navigator.language) ? 'es' : 'en')
const build = {}
function speak() {
  const w = lang === 'es' ? ES : EN
  document.documentElement.lang = lang
  document.title = w.title
  for (const e of $$('[data-t]')) e.textContent = w[e.dataset.t]
  for (const e of $$('[data-t-label]')) e.setAttribute('aria-label', w[e.dataset.tLabel])
  for (const e of $$('[data-t-alt]')) e.alt = w[e.dataset.tAlt]
  const b = $('.lang')
  b.textContent = lang === 'es' ? 'English' : 'Español'
  b.lang = lang === 'es' ? 'en' : 'es'
  meta()
  if (toneNow >= 0) { tone(0, true); scrolled() }
}
$('.lang').onclick = () => {
  lang = lang === 'es' ? 'en' : 'es'
  try { localStorage.setItem('onda.web.lang', lang) } catch { /* private window */ }
  speak()
}
document.documentElement.classList.toggle('on-pc', /Windows/.test(navigator.userAgent))

/* ---- the mix: two songs on one beat, drawn only when something changes ---- */
const deck = $('.deck canvas'), slide = $('.deck input')
const SEA = '#5fd0de'
const rnd = (s) => { const x = Math.sin(s * 127.1) * 43758.5; return x - Math.floor(x) }
let pos = +slide.value, aim = pos, ticking = 0, last = 0
function draw() {
  const r = deck.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), c = deck.getContext('2d')
  if (deck.width !== Math.round(r.width * d) || deck.height !== Math.round(r.height * d)) { deck.width = Math.round(r.width * d); deck.height = Math.round(r.height * d) }
  c.setTransform(d, 0, 0, d, 0, 0)
  c.clearRect(0, 0, r.width, r.height)
  const step = Math.max(7, r.width / 130), n = Math.floor(r.width / step), x0 = Math.min(r.width - 14, Math.max(14, (pos / 100) * r.width)), mid = r.height / 2
  const word = getComputedStyle(document.documentElement).getPropertyValue('--word')
  c.lineCap = 'round'
  c.lineWidth = step * 0.5
  for (let i = 0; i < n; i++) {
    const x = i * step + step / 2, k = Math.min(1, Math.max(0, 0.5 + (x - x0) / (r.width * 0.3)))
    const a = (i % 8 === 0 ? 1 : i % 4 === 0 ? 0.74 : 0.3 + 0.3 * rnd(i)) * Math.cos((k * Math.PI) / 2)
    const b = (i % 8 === 0 ? 1 : 0.25 + 0.5 * rnd(i + 500)) * Math.sin((k * Math.PI) / 2)
    for (const [v, col, up] of [[a, word, -1], [b, SEA, 1]]) {
      if (v < 0.02) continue
      c.strokeStyle = col
      c.globalAlpha = 0.35 + 0.65 * v
      c.beginPath()
      c.moveTo(x, mid + up * step * 0.55)
      c.lineTo(x, mid + up * (step * 0.55 + v * (mid - step * 1.4)))
      c.stroke()
    }
  }
  c.globalAlpha = 1
  c.strokeStyle = c.fillStyle = '#f2f4f7'
  c.lineWidth = 2
  c.beginPath(); c.moveTo(x0, 8); c.lineTo(x0, r.height - 8); c.stroke()
  c.beginPath(); c.roundRect(x0 - 14, mid - 28, 28, 56, 14); c.fill()
  c.strokeStyle = '#0b0d10'
  for (const o of [-4, 4]) { c.beginPath(); c.moveTo(x0 + o, mid - 8); c.lineTo(x0 + o, mid + 8); c.stroke() }
}
function follow(now) {
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  pos += (aim - pos) * (1 - Math.exp(-dt * 26))
  if (Math.abs(aim - pos) < 0.05) { pos = aim; ticking = 0 } else ticking = requestAnimationFrame(follow)
  draw()
}
slide.oninput = () => {
  aim = +slide.value
  if (!ticking) { last = performance.now(); ticking = requestAnimationFrame(follow) }
}
new ResizeObserver(draw).observe(deck)

/* ---- downloads: always the newest build. versions.json is rewritten whenever a release is published ---- */
const RAW = `https://raw.githubusercontent.com/${REPO}/main`
function meta() {
  const need = lang === 'es' ? ES : EN, word = lang === 'es' ? 'Versión' : 'Version'
  for (const [k, v, t] of [['apk', build.android, need.needApk], ['win', build.windows, need.needWin]]) {
    if (v?.url) for (const a of $$(`[data-dl=${k}]`)) a.href = v.url
    $(`[data-meta=${k}]`).textContent = v?.version ? `${t} · ${word} ${v.version}${v.size ? `, ${Math.round(v.size / 1048576)} MB` : ''}` : t
  }
}
const json = (u) => fetch(u, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null)
async function latest() {
  Object.assign(build, await json(`${RAW}/versions.json?t=${Date.now()}`))
  if (!build.android) {
    const m = await json(`${RAW}/mobile.json?t=${Date.now()}`)
    if (m?.apk) build.android = { version: m.version, url: m.apk }
  }
  if (!build.windows) {
    const w = await json(`https://api.github.com/repos/${REPO}/releases/latest`), exe = w?.assets?.find((a) => /\.exe$/i.test(a.name))
    if (exe) build.windows = { version: w.tag_name.replace(/^v/, ''), url: exe.browser_download_url, size: exe.size }
  }
  meta()
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) latest() })

/* ---- the story: the scroll plays the 3D film rendered with Remotion (intro/src/Story.tsx), one picture per step ---- */
const story = $('.story'), stage = $('.stage canvas'), bar = $('.loading'), chapters = $$('.chapter')
const N = 300
const thin = !!navigator.connection?.saveData // a lighter story: every second picture
let set = '', pics = [], shown = -1, want = 1, at = 1, raf = 0, prev = 0, gen = 0
function load() {
  const s = innerWidth / innerHeight < 0.8 ? 'tall' : 'wide'
  if (s === set) return
  set = s
  pics = new Array(N + 1)
  shown = -1
  const g = ++gen
  // the opening picture first, then coarse to fine, so a fast scroll always finds something close
  const all = Array.from({ length: N }, (_, i) => i + 1).filter((i) => !thin || i % 2 === 0 || i === 1)
  const order = [...new Set([1, ...[16, 8, 4, 2, 1].flatMap((step) => all.filter((i) => i % step === 0))])]
  let next = 0, done = 0
  bar.classList.remove('done')
  const pump = () => {
    if (g !== gen || next >= order.length) return
    const i = order[next++], img = new Image()
    img.decoding = 'async'
    img.src = `media/story/${s}/${String(i).padStart(3, '0')}.webp`
    img.decode().then(() => {
      if (g !== gen) return
      pics[i] = img
      const here = Math.round(at)
      if (shown < 0 || Math.abs(i - here) < Math.abs(shown - here)) paint(true)
    }, () => {}).finally(() => {
      if (g !== gen) return
      bar.style.transform = `scaleX(${++done / order.length})`
      if (done === order.length) bar.classList.add('done')
      pump()
    })
  }
  for (let k = 0; k < 6; k++) pump()
}
function near(i) {
  for (let d = 0; d <= N; d++) { if (pics[i - d]) return i - d; if (pics[i + d]) return i + d }
  return -1
}
function paint(force) {
  const i = near(Math.round(at))
  if (i < 0 || (i === shown && !force)) return
  shown = i
  const img = pics[i], d = Math.min(2, devicePixelRatio || 1), w = Math.round(stage.clientWidth * d), h = Math.round(stage.clientHeight * d)
  if (stage.width !== w || stage.height !== h) { stage.width = w; stage.height = h }
  const c = stage.getContext('2d'), k = Math.max(w / img.naturalWidth, h / img.naturalHeight)
  const iw = img.naturalWidth * k, ih = img.naturalHeight * k
  c.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih)
}
/** The picture follows the scroll a little behind it, so a jerky wheel still reads as one movement. */
function glide(now) {
  const dt = Math.min(0.05, (now - prev) / 1000)
  prev = now
  at += (want - at) * (1 - Math.exp(-dt * 14))
  if (Math.abs(want - at) < 0.02) { at = want; raf = 0 } else raf = requestAnimationFrame(glide)
  paint(false)
}
const TONES = [['ember', '#f0722b', '#ff8f4d', '#160a03'], ['sea', '#0fa3b5', '#4cc9d8', '#021214'], ['violet', '#8b5cf6', '#b79bff', '#0a0316'], ['green', '#2aa568', '#57d394', '#02140a']]
let toneNow = -1
/** The page takes the colour the phone in the film is showing. */
function tone(p, force) {
  const n = p < 0.785 ? 0 : p < 0.87 ? 1 : p < 0.95 ? 2 : 3
  if (n === toneNow && !force) return
  toneNow = n
  const [name, fill, word, on] = TONES[n], s = document.documentElement.style
  s.setProperty('--fill', fill)
  s.setProperty('--word', word)
  s.setProperty('--on', on)
  $('.tone span').textContent = (lang === 'es' ? ES : EN)[name]
  draw()
}
const span = () => story.offsetHeight - stage.clientHeight
let p = 0
function scrolled() {
  const top = -story.getBoundingClientRect().top
  p = Math.min(1, Math.max(0, top / span()))
  // the same film for everyone: it only moves when the visitor scrolls
  want = 1 + p * (N - 1)
  if (!raf) { prev = performance.now(); raf = requestAnimationFrame(glide) }
  for (const e of chapters) {
    const a = +e.dataset.from, b = +e.dataset.to, f = 0.045
    const v = Math.max(0, Math.min(1, e.hasAttribute('data-first') ? 1 : (p - a) / f, (b - p) / f))
    e.style.opacity = v
    e.style.visibility = v > 0 ? 'visible' : 'hidden'
    e.style.transform = `translateY(${(1 - v) * (p < (a + b) / 2 ? 28 : -28)}px)`
  }
  // the page keeps the colour the film ends on
  tone(p)
}
// the menu's links go to the moment of the story where their chapter is shown
for (const a of $$('a[href^="#"]')) {
  const e = $(a.getAttribute('href'))
  if (!e?.classList.contains('chapter')) continue
  a.onclick = (ev) => { ev.preventDefault(); scrollTo({ top: story.offsetTop + (+e.dataset.from + 0.06) * span(), behavior: 'smooth' }) }
}
addEventListener('scroll', scrolled, { passive: true })
// the browser's bar showing or hiding changes nothing here; only a real change of size (turning the phone, full screen) does
let size = stage.clientWidth + 'x' + stage.clientHeight
addEventListener('resize', () => {
  const s = stage.clientWidth + 'x' + stage.clientHeight
  if (s === size) return
  size = s
  const inside = p > 0 && p < 1, keep = p
  load(); paint(true)
  if (inside) scrollTo({ top: story.offsetTop + keep * span(), behavior: 'instant' })
  scrolled()
})
load()
scrolled()
speak()
latest()

/* ---- the loops: loaded when they come near, playing only while they can be seen ---- */
const loops = $$('.loop')
for (const v of loops) v.poster = v.dataset.src + '.webp'
const watch = new IntersectionObserver((list) => {
  for (const e of list) {
    const v = e.target
    if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src + '.mp4'; v.play().catch(() => { /* battery saver: the still stays */ }) } else v.pause()
  }
}, { rootMargin: '20% 0px' })
loops.forEach((v) => watch.observe(v))
const reveal = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { e.target.classList.add('seen'); reveal.unobserve(e.target) } }, { threshold: 0.25 })
$$('.scene').forEach((e) => reveal.observe(e))

/* ---- on an Android phone the page takes the whole screen at the first touch (browsers only allow it after one) ---- */
if (document.fullscreenEnabled && matchMedia('(pointer: coarse)').matches && /Android/i.test(navigator.userAgent)) {
  const whole = () => {
    removeEventListener('pointerup', whole)
    document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => { /* the browser said no: the page works the same */ })
  }
  addEventListener('pointerup', whole)
}
