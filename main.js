/* Onda · web. Sin librerías. Las escenas 3D están renderizadas con Remotion (studio/) en secuencias WebP con
   transparencia, y aquí las mueve el scroll. Las versiones, tamaños y notas se leen de lo publicado. */
const REPO = 'acrazymaninformatic-art/onda-releases'
const RAW = `https://raw.githubusercontent.com/${REPO}/main`
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)]
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const root = document.documentElement
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches
if (CALM) root.classList.add('calm')
root.classList.toggle('on-pc', /Windows/.test(navigator.userAgent))

/* ───────────── idioma: el del visitante, con un botón. El español es el que está escrito en index.html ───────────── */
const EN = {
  title: 'Onda: all your music, no ads. For Android and Windows', skip: 'Skip to content', nav: 'Sections',
  navFeatures: 'Features', navWindows: 'Windows', navNews: 'What’s new', navFaq: 'FAQ', get: 'Download',
  kickNew: 'New', kicker: 'Onda 2 for Android, in beta', h1a: 'All your music,', h1b: 'no ads.',
  lead: 'Onda brings YouTube Music, radio, your podcasts and your own files together in one app. Free, on Android and Windows.',
  getApk: 'Download for Android', getWin: 'Download for Windows', fine: 'Free · No ads · Doesn’t sell your data',
  heroAlt: 'Onda on three phones: Now playing, Your wave and Explore',
  qTitleA: 'Everything you listen to,', qTitleB: 'in one queue.',
  qText: 'A song, your local radio station, Tuesday’s podcast or an MP3 on your phone: Onda lines them up and plays them one after another.',
  q1: 'Songs and videos', q1d: 'The whole YouTube Music catalogue.', q2: 'Live radio', q2d: 'Thousands of stations from around the world.',
  q3: 'Podcasts', q3d: 'Faster, or with a sleep timer.', q4: 'Your files', q4d: 'The music on your phone, offline too.',
  qAlt: 'Onda’s queue with a song, a radio station, a podcast and a file',
  fTitleA: 'Made for listening', fTitleB: 'all day long.',
  djModes: 'DJ modes', djFlow: 'Flow', djNew: 'Discover', djOld: 'Memories', djMix: 'How much new music',
  djKnown: 'Familiar', djBal: 'Balanced', djFresh: 'New', djTitle: 'Onda’s DJ',
  djText: 'Endless stations made from what you play. They start at once and learn from every song you skip.',
  lyTitle: 'Lyrics that follow the song', lyText: 'Line by line, full screen. Tap a line to jump to it, or translate it into your language.',
  mLabel: 'Go from one song to the other', mOut: 'The one ending', mIn: 'The one coming in', mTitle: 'Crossfade between songs',
  mText: 'Onda measures the tempo and key of both songs and decides where they cross. Drag to try it.',
  roomCode: 'Room', you: 'You', ask: 'Leo wants to join', accept: 'Accept', tTitle: 'Listen together',
  tText: 'Make a room, share the code and everyone hears the same song at the same second, each on their own phone. Whoever joins asks first, and you decide.',
  tv: 'Living room TV', speaker: 'Kitchen speaker', cTitle: 'Chromecast', cText: 'Send the music to your TV or a speaker from Now playing.',
  minutes: 'minutes this week', sTitle: 'Your stats and your year', sText: 'Minutes, artists and streaks, ready to share.',
  iTitle: 'Bring your playlists', iText: 'Import them from Spotify or YouTube Music in a moment.',
  specTitle: 'And all this too',
  sp1: 'For listening', sp1a: 'Crossfade as long as you like', sp1b: 'Equaliser and even volume', sp1c: 'Speed and sleep timer', sp1d: 'Keeps playing with the screen off',
  sp2: 'For discovering', sp2a: 'Your daily mix, new every morning', sp2b: 'Genres and moments: reggaeton, chill, workout…', sp2c: 'The DJ, with a voice', sp2d: 'A listening history you can search',
  sp3: 'Always with you', sp3a: 'Widget and lock-screen controls', sp3b: 'Your library, the same on phone and PC', sp3c: 'Synced to your own Google Drive', sp3d: 'Two columns on tablets and in landscape',
  sp4: 'Security', sp4a: 'Signed updates: it only installs its author’s', sp4b: 'Doesn’t sell or share your data', sp4c: 'No ads, no ad tracking',
  colTitleA: 'Make it', colTitleB: 'your colour.', colText: 'Pick the app’s colour in Settings and the buttons, the player and the details take it at once.',
  ember: 'Ember', sea: 'Sea', violet: 'Violet', green: 'Green', colAlt: 'Onda in green, one of its colours',
  wTitleA: 'On your', wTitleB: 'PC too.', wText: 'Onda for Windows has your same library: what you save on your phone shows up on your computer, synced to your own Google Drive.',
  wAlt: 'Onda for Windows on a laptop, next to the phone',
  nTitle: 'What’s new', nSub: 'Onda is updated often. This is the latest.', android: 'Android', windowsName: 'Windows',
  notesLoading: 'Loading the release notes…', notesEs: 'Release notes are written in Spanish.', allVersions: 'All versions on GitHub',
  gTitleA: 'Start', gTitleB: 'listening.', needApk: 'Android 8 or later', dlApk: 'Download APK',
  apk1: 'Open the file on your phone.', apk2: 'If asked, allow installing apps from your browser.', apk3: 'Later versions reach you inside Onda.',
  copy: 'Copy', copied: 'Copied', needWin: 'Windows 10 and 11', dlWin: 'Download installer',
  win1: 'Open the Onda installer.', win2: 'If Windows says it doesn’t know the app, choose “More info” and then “Run anyway”.', win3: 'Onda tells you when there’s a new version.',
  pTitle: 'Frequently asked questions',
  fq1: 'Is Onda free?', fa1: 'Yes. It has no ads and no subscription, on Android or on Windows.',
  fq2: 'What is signing in with Google for?', fa2: 'For syncing. Onda keeps a copy of your library, settings and history in a private folder of your Google Drive that only it can see, so you have the same on your phone and your PC. It can’t see or touch any other file in your Drive.',
  fq3: 'What does Onda do with my data?', fa3: 'Your library and settings are kept on your device. Onda doesn’t sell or share your data and doesn’t use it for advertising.', fa3l: 'Privacy policy',
  fq4: 'How does it update?', fa4: 'New versions arrive inside the app itself. They are signed: Onda only installs updates signed by its author.',
  fq5: 'Why does Windows say it doesn’t know the app?', fa5: 'Windows warns like this about apps it doesn’t know yet. Choose “More info” and then “Run anyway” to install it.',
  fq6: 'Is Onda made by YouTube or Spotify?', fa6: 'No. Onda is an independent app and is not affiliated with YouTube, Google or Spotify.',
  fq7: 'I found a bug. Where do I report it?', fa7: 'Open an issue on GitHub and we’ll look into it.', fa7l: 'Report a problem',
  footAbout: 'A free music player with no ads for Android and Windows.', footNav: 'Footer', colProduct: 'Product', colHelp: 'Help', colLegal: 'Legal',
  all: 'All versions', privacy: 'Privacy', legal: 'Onda is not affiliated with YouTube, Google or Spotify.', miniText: 'Free for Android and Windows',
}
const ES = { title: document.title, copied: 'Copiado', notesEs: '' }
for (const e of $$('[data-t]')) ES[e.dataset.t] ??= e.textContent.trim()
for (const e of $$('[data-t-label]')) ES[e.dataset.tLabel] ??= e.getAttribute('aria-label')
for (const e of $$('[data-t-alt]')) ES[e.dataset.tAlt] ??= e.alt
let lang = 'es'
try { lang = localStorage.getItem('onda.web.lang') || '' } catch { /* ventana privada */ }
if (!lang) lang = /^(es|ca|gl|eu)\b/i.test(navigator.language) ? 'es' : 'en'
const T = () => (lang === 'es' ? ES : EN)
function speak() {
  const w = T()
  root.lang = lang
  document.title = w.title
  for (const e of $$('[data-t]')) if (w[e.dataset.t] != null) e.textContent = w[e.dataset.t]
  for (const e of $$('[data-t-label]')) e.setAttribute('aria-label', w[e.dataset.tLabel])
  for (const e of $$('[data-t-alt]')) e.alt = w[e.dataset.tAlt]
  const b = $('.lang')
  b.textContent = lang === 'es' ? 'EN' : 'ES'
  b.lang = lang === 'es' ? 'en' : 'es'
  b.setAttribute('aria-label', lang === 'es' ? 'Switch to English' : 'Cambiar a español')
  dj.render(); versions.render(); colorName()
}
$('.lang').onclick = () => {
  lang = lang === 'es' ? 'en' : 'es'
  try { localStorage.setItem('onda.web.lang', lang) } catch { /* ventana privada */ }
  speak()
}

/* ───────────── secuencias 3D: un fotograma por paso, el más cercano que ya esté cargado ───────────── */
const SAVE = !!navigator.connection?.saveData
class Seq {
  constructor(canvas, name, frames) {
    Object.assign(this, { canvas, name, n: frames, pics: new Array(frames + 1), shown: -1, want: 1, at: 1, raf: 0, prev: 0, started: false, loaded: 0 })
    this.ctx = canvas.getContext('2d')
    this.glide = this.glide.bind(this)
    new ResizeObserver(() => this.paint(true)).observe(canvas)
  }
  /** `first`: los fotogramas 1..first van antes que el resto (la entrada del inicio no espera a la película entera). */
  load(first = 0) {
    if (this.started) return
    this.started = true
    // el primero, luego de grueso a fino: si el scroll corre, siempre hay algo cerca
    const all = Array.from({ length: this.n }, (_, i) => i + 1).filter((i) => !SAVE || i % 2 === 1 || i === this.n)
    const coarse = (list) => [16, 8, 4, 2, 1].flatMap((s) => list.filter((i) => i % s === 0))
    const order = [...new Set([1, ...coarse(all.filter((i) => i <= first)), this.n, ...coarse(all)])]
    let next = 0
    const pump = () => {
      if (next >= order.length) return
      const i = order[next++], img = new Image()
      img.decoding = 'async'
      img.src = `media/seq/${this.name}/${String(i).padStart(3, '0')}.webp`
      img.decode().then(() => {
        this.pics[i] = img; this.loaded++
        const here = Math.round(this.at)
        if (this.shown < 0 || Math.abs(i - here) < Math.abs(this.shown - here)) this.paint(true)
      }, () => {}).finally(pump)
    }
    for (let k = 0; k < 6; k++) pump()
  }
  near(i) {
    for (let d = 0; d <= this.n; d++) { if (this.pics[i - d]) return i - d; if (this.pics[i + d]) return i + d }
    return -1
  }
  paint(force) {
    const i = this.near(Math.round(this.at))
    if (i < 0 || (i === this.shown && !force)) return
    this.shown = i
    const c = this.canvas, d = Math.min(2, devicePixelRatio || 1), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d)
    if (!w || !h) return
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h }
    const img = this.pics[i], k = Math.min(w / img.naturalWidth, h / img.naturalHeight), iw = img.naturalWidth * k, ih = img.naturalHeight * k
    this.ctx.clearRect(0, 0, w, h)
    this.ctx.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih)
  }
  /** Va hacia el fotograma `f` un poco por detrás del scroll, para que una rueda a saltos se lea como un solo movimiento. */
  to(f) {
    this.want = clamp(f, 1, this.n)
    if (!this.raf) { this.prev = performance.now(); this.raf = requestAnimationFrame(this.glide) }
  }
  glide(now) {
    const dt = Math.min(0.05, (now - this.prev) / 1000)
    this.prev = now
    this.at += (this.want - this.at) * (1 - Math.exp(-dt * 12))
    if (Math.abs(this.want - this.at) < 0.02) { this.at = this.want; this.raf = 0 } else this.raf = requestAnimationFrame(this.glide)
    this.paint(false)
  }
}

const seqs = {}
const FRAMES = { hero: 100, sources: 150, colors: 120, windows: 110 }
const HERO_INTRO = 42
if (!CALM) {
  for (const c of $$('canvas.seq')) seqs[c.dataset.seq] = new Seq(c, c.dataset.seq, FRAMES[c.dataset.seq])
  seqs.hero.load(HERO_INTRO)
  // las demás empiezan a cargar cuando se acercan
  const near = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { seqs[e.target.dataset.seq]?.load(); near.unobserve(e.target) } }, { rootMargin: '150% 0px' })
  $$('canvas.seq').forEach((c) => near.observe(c))
}

/* el inicio: los móviles suben solos al cargar (fotogramas 1 a 42); después el scroll los abre en abanico */
const hero = $('.hero')
let introAt = 1, introDone = CALM
function heroFrame() {
  const p = clamp(scrollY / (hero.offsetHeight * 0.85))
  return HERO_INTRO + p * (FRAMES.hero - HERO_INTRO)
}
if (!CALM) {
  const t0 = performance.now()
  const ready = () => {
    const s = seqs.hero, enough = s.pics.slice(1, HERO_INTRO + 1).filter(Boolean).length >= HERO_INTRO * 0.5
    if ((enough && s.pics[1]) || performance.now() - t0 > 2600) play(); else setTimeout(ready, 80)
  }
  const play = () => {
    const start = performance.now(), D = 1500
    const step = (now) => {
      const t = clamp((now - start) / D), e = 1 - Math.pow(1 - t, 3)
      introAt = 1 + e * (HERO_INTRO - 1)
      const s = seqs.hero
      s.at = s.want = Math.max(introAt, scrollY > 4 ? heroFrame() : 0)
      s.paint(false)
      if (t < 1 && scrollY < 40) requestAnimationFrame(step); else { introDone = true; scrolled() }
    }
    requestAnimationFrame(step)
  }
  ready()
}

/* escenas fijadas: avance 0 cuando se queda fija, 1 cuando se suelta */
const scenes = $$('[data-scene]').map((el) => ({ el, sticky: $('.sticky', el), name: el.dataset.scene }))
const progress = (s) => { const r = s.el.getBoundingClientRect(), span = r.height - s.sticky.offsetHeight; return span > 0 ? clamp(-r.top / span) : 0 }
// en qué fotograma encaja cada tarjeta de la cola (studio/src/scenes/Sources.tsx: 30 + 24·i + 22) y cuándo cambia el color (Colors.tsx)
const LANDS = [52, 76, 100, 124], TONE_AT = [39, 64, 89], TONES = ['ember', 'sea', 'violet', 'green']
const steps = $$('.sources .steps li'), swatches = $$('.swatches li')
let tone = 0
function colorName() { swatches.forEach((li, i) => li.classList.toggle('on', i === tone)) }
function scrolled() {
  if (CALM) return
  if (introDone && scrollY < hero.offsetHeight * 1.2) seqs.hero.to(heroFrame())
  for (const s of scenes) {
    const p = progress(s), f = 1 + p * (FRAMES[s.name] - 1)
    seqs[s.name]?.to(f)
    if (s.name === 'sources') steps.forEach((li, i) => li.classList.toggle('on', f - 1 >= LANDS[i] - 2))
    if (s.name === 'colors') { const n = TONE_AT.filter((x) => f - 1 >= x).length; if (n !== tone) { tone = n; colorName() } }
  }
}
// los enlaces a una escena fijada llevan al momento en que ya se ve entera
addEventListener('scroll', scrolled, { passive: true })
addEventListener('resize', scrolled)

/* ───────────── barra clara sobre lo claro, mini reproductor y entradas ───────────── */
const nav = $('.nav'), mini = $('[data-mini]'), lights = $$('[data-light]')
const hideMini = [$('#descargar'), $('footer')]
function chrome() {
  nav.classList.toggle('light', lights.some((el) => { const r = el.getBoundingClientRect(); return r.top <= 36 && r.bottom >= 36 }))
  const pastHero = hero.getBoundingClientRect().bottom < innerHeight * 0.35
  const nearEnd = hideMini.some((el) => el && el.getBoundingClientRect().top < innerHeight)
  // en el móvil, mientras una escena ocupa la pantalla, el mini taparía su texto
  const inScene = innerWidth < 860 && scenes.some((s) => { const r = s.el.getBoundingClientRect(); return r.top <= 1 && r.bottom >= innerHeight - 1 })
  const show = pastHero && !nearEnd && !inScene
  mini.classList.toggle('show', show)
  mini.setAttribute('aria-hidden', String(!show))
  $('a', mini).tabIndex = show ? 0 : -1
  const doc = document.documentElement
  mini.style.setProperty('--played', `${Math.round(clamp(scrollY / (doc.scrollHeight - innerHeight)) * 100)}%`)
}
addEventListener('scroll', chrome, { passive: true })
chrome()

const io = new IntersectionObserver((list) => {
  for (const e of list) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); e.target.dispatchEvent(new Event('in')) }
}, { threshold: 0.2, rootMargin: '0px 0px -6% 0px' })
$$('.reveal').forEach((el) => io.observe(el))
const waves = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { e.target.classList.add('drawn'); waves.unobserve(e.target) } }, { threshold: 0.8 })
$$('.wave').forEach((el) => waves.observe(el))

/* ───────────── DJ: los tres modos y cuánto de lo nuevo ───────────── */
const dj = {
  mode: 0,
  ES: ['Tus favoritas y canciones que suenan parecido.', 'Solo artistas que aún no escuchas.', 'Canciones que te encantaban y hace tiempo que no pones.'],
  EN: ['Your favourites and songs that sound like them.', 'Only artists you don’t listen to yet.', 'Songs you used to love and haven’t played in a while.'],
  render() {
    $$('.tabs button').forEach((b, i) => b.setAttribute('aria-selected', String(i === this.mode)))
    $('[data-dj-desc]').textContent = this[lang === 'es' ? 'ES' : 'EN'][this.mode]
    const v = +$('[data-dj-range]').value, w = T()
    $('[data-dj-val]').textContent = v < 34 ? w.djKnown : v > 66 ? w.djFresh : w.djBal
  },
}
$$('.tabs button').forEach((b) => { b.onclick = () => { dj.mode = +b.dataset.mode; dj.render() } })
$('.tabs').addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
  dj.mode = (dj.mode + (e.key === 'ArrowRight' ? 1 : 2)) % 3
  dj.render(); $$('.tabs button')[dj.mode].focus()
})
$('[data-dj-range]').oninput = () => dj.render()

/* ───────────── letras: la línea que suena, en el centro ───────────── */
{
  const ol = $('[data-lyrics]'), lines = $$('li', ol)
  let i = 0, timer = 0
  const show = () => {
    lines.forEach((li, k) => { li.classList.toggle('now', k === i); li.classList.toggle('past', k < i) })
    const li = lines[i]
    ol.style.setProperty('--y', `${ol.clientHeight / 2 - li.offsetTop - li.offsetHeight / 2}px`)
  }
  show()
  if (!CALM) new IntersectionObserver(([e]) => {
    clearInterval(timer)
    if (e.isIntersecting) timer = setInterval(() => { i = (i + 1) % lines.length; show() }, 2400)
  }).observe(ol)
}

/* ───────────── la mezcla: dos canciones a un mismo ritmo, dibujadas solo cuando algo cambia ───────────── */
{
  const deck = $('.deck canvas'), slide = $('.deck input'), SEA = '#5fd0de'
  const rnd = (s) => { const x = Math.sin(s * 127.1) * 43758.5; return x - Math.floor(x) }
  let pos = +slide.value, aim = pos, ticking = 0, last = 0
  const draw = () => {
    const r = deck.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), c = deck.getContext('2d')
    if (!r.width) return
    if (deck.width !== Math.round(r.width * d) || deck.height !== Math.round(r.height * d)) { deck.width = Math.round(r.width * d); deck.height = Math.round(r.height * d) }
    c.setTransform(d, 0, 0, d, 0, 0)
    c.clearRect(0, 0, r.width, r.height)
    const step = Math.max(6, r.width / 90), n = Math.floor(r.width / step), x0 = clamp((pos / 100) * r.width, 14, r.width - 14), mid = r.height / 2
    c.lineCap = 'round'; c.lineWidth = step * 0.5
    for (let i = 0; i < n; i++) {
      const x = i * step + step / 2, k = clamp(0.5 + (x - x0) / (r.width * 0.3))
      const a = (i % 8 === 0 ? 1 : i % 4 === 0 ? 0.74 : 0.3 + 0.3 * rnd(i)) * Math.cos((k * Math.PI) / 2)
      const b = (i % 8 === 0 ? 1 : 0.25 + 0.5 * rnd(i + 500)) * Math.sin((k * Math.PI) / 2)
      for (const [v, col, up] of [[a, '#ff8f4d', -1], [b, SEA, 1]]) {
        if (v < 0.02) continue
        c.strokeStyle = col; c.globalAlpha = 0.35 + 0.65 * v
        c.beginPath(); c.moveTo(x, mid + up * step * 0.55); c.lineTo(x, mid + up * (step * 0.55 + v * (mid - step * 1.4))); c.stroke()
      }
    }
    c.globalAlpha = 1; c.strokeStyle = c.fillStyle = '#f2f4f7'; c.lineWidth = 2
    c.beginPath(); c.moveTo(x0, 6); c.lineTo(x0, r.height - 6); c.stroke()
    c.beginPath(); c.roundRect(x0 - 13, mid - 26, 26, 52, 13); c.fill()
    c.strokeStyle = '#0b0d10'
    for (const o of [-4, 4]) { c.beginPath(); c.moveTo(x0 + o, mid - 8); c.lineTo(x0 + o, mid + 8); c.stroke() }
  }
  const follow = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now
    pos += (aim - pos) * (1 - Math.exp(-dt * 26))
    if (Math.abs(aim - pos) < 0.05) { pos = aim; ticking = 0 } else ticking = requestAnimationFrame(follow)
    draw()
  }
  slide.oninput = () => { aim = +slide.value; if (!ticking) { last = performance.now(); ticking = requestAnimationFrame(follow) } }
  new ResizeObserver(draw).observe(deck)
}

/* estadísticas: la cifra sube al llegar */
$('.card.stats').addEventListener('in', () => {
  const b = $('[data-count]'), to = +b.dataset.count
  if (CALM) return
  const t0 = performance.now()
  const tick = (now) => { const t = clamp((now - t0) / 1200); b.textContent = Math.round(to * (1 - Math.pow(1 - t, 3))); if (t < 1) requestAnimationFrame(tick) }
  requestAnimationFrame(tick)
})

/* ───────────── descargas y novedades: siempre lo último publicado ───────────── */
const json = (u) => fetch(u, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null)
const versions = {
  win: null, apk: null, mobile: null, winRel: null, apkDate: null,
  mb: (b) => `${Math.round(b / 1048576)} MB`,
  date(iso) { return iso ? new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso)) : '' },
  notes(text) { return (text || '').split('\n').map((l) => l.replace(/^\s*[-*]\s*/, '').trim()).filter(Boolean) },
  render() {
    const w = T(), word = lang === 'es' ? 'Versión' : 'Version'
    for (const [k, v, need] of [['apk', this.apk, w.needApk], ['win', this.win, w.needWin]]) {
      if (v?.url) for (const a of $$(`[data-dl=${k}]`)) a.href = v.url
      const el = $(`[data-meta=${k}]`)
      el.textContent = v?.version ? `${need} · ${word} ${v.version}${v.size ? ` · ${this.mb(v.size)}` : ''}` : need
    }
    if (this.apk?.version) $('[data-kicker]').textContent = lang === 'es' ? `Versión ${this.apk.version} para Android` : `Version ${this.apk.version} for Android`
    const sha = this.mobile?.apkSig?.sha256
    if (sha && this.mobile.apkSig.version === this.apk?.version) { const h = $('[data-hash]'); h.hidden = false; $('code', h).textContent = sha }
    // notas de la versión (escritas en español)
    const fill = (k, version, name, date, lines) => {
      const el = $(`[data-rel=${k}]`)
      if (version) $('[data-rel-version]', el).textContent = version
      const tag = $('[data-rel-name]', el)
      if (tag) { tag.hidden = !name; tag.textContent = (name || '').replace(/BETA/, 'beta') }
      const t = $('time', el); t.textContent = this.date(date); if (date) t.dateTime = date
      const ul = $('[data-rel-notes]', el)
      if (lines.length) { ul.lang = 'es'; ul.replaceChildren(...lines.slice(0, 8).map((l) => Object.assign(document.createElement('li'), { textContent: l }))) }
      else if (this.loaded) ul.replaceChildren(Object.assign(document.createElement('li'), { textContent: lang === 'es' ? 'Mira las notas en GitHub.' : 'See the notes on GitHub.' }))
    }
    fill('android', this.apk?.version, this.mobile?.name, this.apkDate, this.notes(this.mobile?.notes))
    fill('windows', this.win?.version, '', this.win?.published || this.winRel?.published_at, this.notes(this.winRel?.body))
  },
  async load() {
    const v = (await json(`${RAW}/versions.json?t=${Date.now()}`)) || (await json('versions.json')) || {}
    this.win = v.windows; this.apk = v.android
    this.mobile = (await json(`${RAW}/mobile.json?t=${Date.now()}`)) || (await json('mobile.json'))
    if (!this.apk && this.mobile?.apk) this.apk = { version: this.mobile.version, url: this.mobile.apk }
    this.render()
    const [winRel, apkRel] = await Promise.all([
      json(`https://api.github.com/repos/${REPO}/releases/latest`),
      this.apk?.version ? json(`https://api.github.com/repos/${REPO}/releases/tags/mobile-v${this.apk.version}`) : null,
    ])
    this.winRel = winRel; this.apkDate = apkRel?.published_at
    if (!this.win && winRel) { const exe = winRel.assets?.find((a) => /\.exe$/i.test(a.name)); if (exe) this.win = { version: winRel.tag_name.replace(/^v/, ''), url: exe.browser_download_url, size: exe.size, published: winRel.published_at } }
    this.loaded = true
    this.render()
  },
}
$('[data-copy]').onclick = async (e) => {
  try { await navigator.clipboard.writeText($('[data-hash] code').textContent); e.target.textContent = T().copied; setTimeout(() => { e.target.textContent = T().copy }, 1600) } catch { /* sin permiso: el texto se puede seleccionar */ }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) versions.load() })

speak()
versions.load()
scrolled()

/* en un móvil Android la página ocupa toda la pantalla al primer toque (los navegadores solo lo dejan tras uno) */
if (document.fullscreenEnabled && matchMedia('(pointer: coarse)').matches && /Android/i.test(navigator.userAgent)) {
  const whole = () => {
    removeEventListener('pointerup', whole)
    root.requestFullscreen({ navigationUI: 'hide' }).catch(() => { /* el navegador ha dicho que no: la página funciona igual */ })
  }
  addEventListener('pointerup', whole)
}
