/**
 * Onda: the scroll is the stylus.
 * One field of particles plays the whole page: a vinyl that unrolls into a ribbon, the ribbon ripples
 * as a sound wave, two waves meet (the DJ blend), the wave stands up and its particles take the colours
 * of the real app (Windows), then fold into a phone (Android), and finally wind back into the record.
 * Every particle keeps one (u, v) for its whole life, so each shape is the same grid seen differently.
 */
import * as THREE from 'three'

const { gsap, ScrollTrigger, Lenis } = window
gsap.registerPlugin(ScrollTrigger)
// the address bar coming and going on phones is not a resize worth re-measuring the page for
ScrollTrigger.config({ ignoreMobileResize: true })

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const small = () => innerWidth <= 760
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches
const REPO = 'acrazymaninformatic-art/onda-releases'

/* ---------------------------------------------------------------- smooth scroll */
let lenis = null
if (!reduce) {
  lenis = new Lenis({ lerp: 0.09, smoothWheel: true, syncTouch: false })
  lenis.on('scroll', ScrollTrigger.update)
  window.__lenis = lenis
  gsap.ticker.add((t) => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
}
for (const a of document.querySelectorAll('a[href^="#"]')) {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href')
    const el = id === '#top' ? 0 : document.querySelector(id)
    if (el === null) return
    e.preventDefault()
    if (lenis) lenis.scrollTo(el, { duration: 1.8 })
    else if (el === 0) scrollTo(0, 0)
    else el.scrollIntoView()
  })
}

/* ---------------------------------------------------------------- the scene */
const STATES = {
  //            shape                                                   camera (relative)           look            shift
  hero:           { unroll: 0, wave: 0, blend: 0, screen: 0, phone: 0, dim: 0,    cx: 0,    cy: 3.6, cz: 6.2, lx: 0,    ly: -0.2, lz: 0, ox: 2.3, my: 2.6, five: 0, bars: 0, spin: 1, play: 0, decks: 0 },
  what:           { unroll: 0, wave: 0, blend: 0, screen: 0, phone: 0, dim: 0,    cx: -1.6, cy: 0.9, cz: 7.4, lx: 0,    ly: 0.2,    lz: 0, ox: 2.7, my: 1.6, five: 0, bars: 0, spin: 0.45, play: 1, decks: 0 },
  sources:        { unroll: 1, wave: 0.8, blend: 0, screen: 0, phone: 0, dim: 0,  cx: -1.2, cy: 3.4, cz: 7.6, lx: 0.6,  ly: 0,    lz: 0, ox: -2.3, my: 1.5, five: 1, bars: 0, spin: 0, play: 0, decks: 0 },
  dj:             { unroll: 1, wave: 1, blend: 0.5, screen: 0, phone: 0, dim: 0,  cx: 1.4,  cy: 2.6, cz: 8.4, lx: 0, ly: 0.2,  lz: 0, ox: 1.8, my: 1.5, five: 0, bars: 0, spin: 0, play: 0, decks: 1 },
  features:       { unroll: 1, wave: 0, blend: 1, screen: 0, phone: 0, dim: 0.62, cx: 0,  cy: 3.2, cz: 7.6, lx: 0,    ly: 1.5,    lz: 0, ox: 0, my: 0, five: 0, bars: 1, spin: 0, play: 0, decks: 0 },
  desktop:        { unroll: 1, wave: 0, blend: 1, screen: 1, phone: 0, dim: 0,    cx: 0,    cy: 0.2, cz: 10.4, lx: 0,    ly: 2,    lz: 0, ox: 2.7, my: 0.5, five: 0, bars: 0, spin: 0, play: 0, decks: 0 },
  desktopGallery: { unroll: 1, wave: 0, blend: 1, screen: 1, phone: 0, dim: 0.96,  cx: 0,    cy: 0,   cz: 12,  lx: 0,    ly: 2,    lz: 0, ox: 0, my: 0, five: 0, bars: 0, spin: 0, play: 0, decks: 0 },
  mobile:         { unroll: 1, wave: 0, blend: 1, screen: 1, phone: 1, dim: 0,    cx: 0.6,  cy: 0.1, cz: 6.6, lx: 0,    ly: 2,    lz: 0, ox: -1.9, my: 0.2, five: 0, bars: 0, spin: 0, play: 0, decks: 0 },
  mobileGallery:  { unroll: 1, wave: 0, blend: 1, screen: 1, phone: 1, dim: 0.96,  cx: 0,    cy: 0,   cz: 9,   lx: 0,    ly: 2,    lz: 0, ox: 0, my: 0, five: 0, bars: 0, spin: 0, play: 0, decks: 0 },
  end:            { unroll: 0, wave: 0, blend: 0, screen: 0, phone: 0, dim: 0.55, cx: 0,    cy: 6.6, cz: 2.4, lx: 0,    ly: 0,    lz: 0, ox: 0, my: 0.4, five: 0, bars: 0, spin: 2.6, play: 0, decks: 0 },
}
const FIELDS = Object.keys(STATES.hero)

const VERT = /* glsl */ `
  uniform float uTime, uIntro, uUnroll, uWave, uBlend, uScreen, uPhone, uDim, uScale, uSpin, uGX, uFog, uFive, uBars, uPlay, uDecks;
  attribute vec2 aUV;
  attribute float aRand;
  attribute vec3 aColA;
  attribute vec3 aColB;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vSquare;
  const float PI = 3.14159265;

  // each particle starts a change a little after its neighbours: shapes flow instead of popping
  float stage(float s, float d) { float t = clamp(s * 1.6 - d * 0.6, 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }

  vec3 disc(vec2 uv) {
    // each particle slides along its ring, so the rings read as grooves rather than spokes
    float a = (uv.x + (fract(aRand * 13.7) - 0.5) / uGX) * 2.0 * PI + uSpin;
    float r = mix(0.55, 2.7, uv.y) + sin(uv.y * 280.0) * 0.008;
    return vec3(cos(a) * r, (aRand - 0.5) * 0.03, sin(a) * r);
  }
  vec3 sheet(vec2 uv, out float crest) {
    float x = (uv.x - 0.5) * 9.0;
    float z = (uv.y - 0.5) * 5.0;
    float calm = smoothstep(4.6, 1.6, abs(x));
    float wA = sin(x * 1.15 + uTime * 1.3) * 0.42 + sin(z * 1.9 - uTime * 0.9) * 0.14 + sin((x * 0.7 + z) * 1.4 + uTime * 0.6) * 0.1;
    float wB = sin(x * 2.4 - uTime * 1.9) * 0.3 * cos(z * 0.9 + uTime * 0.4) + sin(x * 0.55 + uTime * 0.5) * 0.32;
    // the DJ blend: one wave splits into two songs (lanes), then they meet in a single line
    float lane = uv.y < 0.5 ? -1.0 : 1.0;
    float apart = sin(clamp(uBlend, 0.0, 1.0) * PI);
    float own = lane < 0.0 ? wA : wB;
    float y = mix(wA, mix(own, (wA + wB) * 0.5, smoothstep(0.5, 1.0, uBlend)), smoothstep(0.0, 0.3, uBlend));
    y *= uWave * (0.3 + 0.7 * calm);
    z += lane * apart * 0.85;
    // five sources: five thin ribbons, each with its own rhythm, that join into a single queue
    float l5 = floor(uv.y * 5.0);
    float join = smoothstep(-4.2, 2.6, x);
    float own5 = sin(x * (0.9 + l5 * 0.33) + uTime * (0.9 + l5 * 0.25) + l5 * 1.7) * 0.32 + (l5 - 2.0) * 0.55 * (1.0 - join);
    float y5 = mix(own5, sin(x * 1.1 + uTime * 1.2) * 0.3, join);
    float z5 = mix((l5 - 2.0) * 1.25 + (fract(uv.y * 5.0) - 0.5) * 0.45, (uv.y - 0.5) * 0.9, join);
    y = mix(y, y5 * mix(1.0, 0.4 + 0.6 * calm, join), uFive);
    z = mix(z, z5, uFive);
    crest = clamp(y * 2.2, 0.0, 1.0);
    return vec3(x, y, z);
  }
  // "Un reproductor, nada más": the record folds into a play button, nested triangles like grooves, beating
  vec3 play(vec2 uv) {
    float e = uv.x * 3.0;
    float i = floor(e), f = fract(e);
    vec2 A = vec2(1.75, 0.0), B = vec2(-1.05, 1.62), C = vec2(-1.05, -1.62);
    vec2 P = i < 1.0 ? mix(A, B, f) : (i < 2.0 ? mix(B, C, f) : mix(C, A, f));
    float beat = pow(abs(sin(uTime * 2.2)), 8.0);
    float s = mix(0.16, 1.0, uv.y) * (1.0 + beat * 0.05 * uv.y);
    float tilt = sin(uTime * 0.4) * 0.35;
    vec3 q = vec3(P * s, (fract(aRand * 7.31) - 0.5) * 0.36 * (1.2 - uv.y));
    return vec3(q.x * cos(tilt) + q.z * sin(tilt), q.y + 0.15, -q.x * sin(tilt) + q.z * cos(tilt));
  }
  // "Mezcla como un DJ": two decks spinning against each other, a bridge of sound jumping between them
  vec3 decks(vec2 uv, out float label) {
    float lane = uv.y < 0.5 ? -1.0 : 1.0;
    float v = fract(uv.y * 2.0);
    label = step(v, 0.14);
    float a = (uv.x + (fract(aRand * 13.7) - 0.5) / uGX) * 6.2831853 + uTime * (lane < 0.0 ? 1.3 : -0.95);
    float r = mix(0.2, 1.3, v) + sin(v * 140.0) * 0.006;
    vec3 d = vec3(cos(a) * r, 0.0, sin(a) * r);
    // tipped toward the camera a little, as if on a booth
    d = vec3(d.x, -d.z * 0.8, d.z * 0.6);
    d.x += lane * 1.55;
    // the outermost groove of each deck flies across in an arc: the mix
    float bridge = step(0.93, v) * step(0.6, fract(aRand * 3.7));
    float k = fract(uTime * 0.45 + aRand);
    vec3 arc = vec3(mix(lane * 1.55, -lane * 1.55, k), sin(k * 3.14159) * (1.1 + aRand * 0.4), (fract(aRand * 5.1) - 0.5) * 0.3);
    return mix(d, arc, bridge);
  }
  // "Lo que trae": a spectrum waterfall; the front row is the music now, older moments roll back into the dark
  vec3 bars(vec2 uv, out float top) {
    float n = 30.0, m = 14.0;
    float col = floor(uv.x * n);
    float row = floor(uv.y * m);
    float t = uTime * 1.6 - row * 0.32;
    float c = col / n;
    float h = 0.12 + 1.9 * pow(abs(sin(t * (0.9 + fract(col * 0.37) * 1.3) + col * 0.7)), 2.0) * (0.35 + 0.65 * exp(-pow((c - 0.3 - 0.15 * sin(t * 0.3)) * 3.2, 2.0)));
    h *= 1.0 - row / m * 0.45;
    float f = fract(aRand * 7.77);
    top = 1.0 - f;
    return vec3((col - n * 0.5 + 0.5) * 0.27 + (fract(uv.x * n) - 0.5) * 0.12, f * h - 0.9, 1.6 - row * 0.42 + (fract(uv.y * m) - 0.5) * 0.1);
  }
  vec3 screen(vec2 uv) { return vec3((uv.x - 0.5) * 6.4, 2.0 + (0.5 - uv.y) * 4.0, 0.0); }
  // the phone is the same grid turned on its side: columns become rows
  vec3 phone(vec2 uv) { return vec3((uv.y - 0.5) * 1.95, 2.0 + (0.5 - uv.x) * 4.23, 0.0); }

  void main() {
    float crest;
    float tU = stage(uUnroll, aUV.x);
    float tS = stage(uScreen, 1.0 - aUV.y);
    float tP = stage(uPhone, aRand);
    vec3 p = mix(disc(aUV), sheet(aUV, crest), tU);
    p.y += sin(tU * PI) * (0.7 + aRand * 0.9);
    float tPl = stage(uPlay, aRand);
    p = mix(p, play(aUV), tPl);
    p += sin(tPl * PI) * vec3(0.0, aRand - 0.4, fract(aRand * 3.3) - 0.5) * 1.2;
    float label;
    float tD = stage(uDecks, fract(aRand * 1.9));
    p = mix(p, decks(aUV, label), tD);
    p.y += sin(tD * PI) * (aRand - 0.2) * 1.4;
    float barTop;
    float tB = stage(uBars, aRand);
    p = mix(p, bars(aUV, barTop), tB);
    p = mix(p, screen(aUV), tS);
    p.z += sin(tS * PI) * (aRand - 0.3) * 1.6;
    p = mix(p, phone(aUV), tP);
    p.x += sin(tP * PI) * (aRand - 0.5) * 2.4;
    p.z += sin(tP * PI) * 1.2;

    // arrival: the record gathers out of scattered dust
    float tI = stage(uIntro, aRand);
    vec3 dust = normalize(vec3(aRand - 0.5, fract(aRand * 7.31) - 0.5, fract(aRand * 3.17) - 0.5) + 0.0001) * (7.0 + aRand * 7.0);
    p = mix(dust, p, tI);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float gap = mix(0.036, 9.0 / uGX, tU);
    gap = mix(gap, 0.034, tB);
    gap = mix(gap, 0.03, max(tPl, tD));
    gap = mix(gap, 6.4 / uGX, tS);
    gap = mix(gap, 4.23 / uGX, tP);
    // never smaller than two pixels: a 1-pixel point snaps from pixel to pixel as it moves and the field
    // shimmers while you scroll; a smaller one is drawn at two pixels and fainter instead (same light)
    float px = gap * 1.08 * uScale / -mv.z;
    gl_PointSize = clamp(px, 2.0, 48.0);
    float sub = clamp(px / 2.0, 0.0, 1.0);

    vec3 bone = vec3(0.925, 0.92, 0.894);
    vec3 lime = vec3(0.831, 0.878, 0.624);
    vec3 c = bone * (0.62 + aRand * 0.3);
    c = mix(c, lime, (1.0 - tU) * step(aUV.y, 0.07));
    c = mix(c, lime, crest * tU * (1.0 - tS) * (1.0 - tB));
    c = mix(c, mix(bone * 0.7, lime, 1.0 - barTop), tB);
    c = mix(c, lime * (0.85 + aRand * 0.2), tPl * smoothstep(0.75, 1.0, aUV.y));
    c = mix(c, lime, tD * label);
    c = mix(c, aColA, tS);
    c = mix(c, aColB, tP);
    vColor = c;
    vSquare = max(tS, tP);
    float fog = smoothstep(18.0 * uFog, 6.0 * uFog, -mv.z);
    vAlpha = mix(0.82, 1.0, vSquare) * fog * (1.0 - uDim * 0.82) * mix(0.0, 1.0, tI) * sub * sub;
  }
`
const FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vSquare;
  void main() {
    vec2 q = gl_PointCoord - 0.5;
    float round_ = smoothstep(0.5, 0.34, length(q));
    float square = 1.0 - smoothstep(0.44, 0.5, max(abs(q.x), abs(q.y)));
    float m = mix(round_, square, vSquare);
    if (m * vAlpha < 0.01) discard;
    gl_FragColor = vec4(vColor, vAlpha * m);
  }
`

function sample(src, w, h) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const c = document.createElement('canvas')
      c.width = w; c.height = h
      const g = c.getContext('2d', { willReadFrequently: true })
      g.imageSmoothingQuality = 'high'
      g.drawImage(img, 0, 0, w, h)
      resolve(g.getImageData(0, 0, w, h).data)
    }
    img.onerror = () => resolve(null)
    img.src = src
  })
}

async function startScene() {
  const canvas = document.getElementById('scene')
  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' })
  } catch {
    document.documentElement.classList.add('no-gl')
    return null
  }
  renderer.setClearColor(0x0d0e0b, 1)

  const GX = small() ? 144 : 192
  const GY = small() ? 90 : 120
  const N = GX * GY
  const [desk, phone] = await Promise.all([sample('img/desk-inicio.webp', GX, GY), sample('img/phone-inicio.webp', GY, GX)])

  const uv = new Float32Array(N * 2)
  const rand = new Float32Array(N)
  const colA = new Float32Array(N * 3)
  const colB = new Float32Array(N * 3)
  for (let i = 0; i < N; i++) {
    const gx = i % GX
    const gy = (i / GX) | 0
    uv[i * 2] = (gx + 0.5) / GX
    uv[i * 2 + 1] = (gy + 0.5) / GY
    rand[i] = Math.random()
    const a = (gy * GX + gx) * 4
    // phone grid is transposed: its column is our row
    const b = (gx * GY + gy) * 4
    for (let k = 0; k < 3; k++) {
      colA[i * 3 + k] = desk ? Math.pow(desk[a + k] / 255, 1.05) : 0.5
      colB[i * 3 + k] = phone ? Math.pow(phone[b + k] / 255, 1.05) : 0.5
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3))
  geo.setAttribute('aUV', new THREE.BufferAttribute(uv, 2))
  geo.setAttribute('aRand', new THREE.BufferAttribute(rand, 1))
  geo.setAttribute('aColA', new THREE.BufferAttribute(colA, 3))
  geo.setAttribute('aColB', new THREE.BufferAttribute(colB, 3))

  const uniforms = {
    uTime: { value: 0 }, uIntro: { value: reduce ? 1 : 0 }, uUnroll: { value: 0 }, uWave: { value: 0 }, uBlend: { value: 0 },
    uScreen: { value: 0 }, uPhone: { value: 0 }, uDim: { value: 0 }, uScale: { value: 1 }, uSpin: { value: 0 }, uGX: { value: GX }, uFog: { value: 1 }, uFive: { value: 0 }, uBars: { value: 0 }, uPlay: { value: 0 }, uDecks: { value: 0 },
  }
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, transparent: true, depthWrite: false, depthTest: false })
  const points = new THREE.Points(geo, mat)
  points.frustumCulled = false
  const group = new THREE.Group()
  group.add(points)
  const scene = new THREE.Scene()
  scene.add(group)
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60)

  // Phones resize the page every time the address bar slides in or out (each change of scroll direction):
  // rebuilding the scene then made it flash. Only a new width (turning the phone) or a real change of
  // height counts; the canvas is sized for the tallest the screen gets (100lvh).
  let sized = { w: 0, h: 0 }
  const resize = () => {
    const touch = matchMedia('(pointer: coarse)').matches
    if (touch && innerWidth === sized.w && Math.abs(innerHeight - sized.h) < 180) return
    sized = { w: innerWidth, h: Math.max(innerHeight, touch && innerWidth === sized.w ? sized.h : 0) }
    const dpr = Math.min(devicePixelRatio || 1, small() ? 1.5 : 1.75)
    renderer.setPixelRatio(dpr)
    renderer.setSize(sized.w, sized.h, false)
    camera.aspect = sized.w / sized.h
    camera.updateProjectionMatrix()
    uniforms.uScale.value = (sized.h * dpr) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))
  }
  resize()
  addEventListener('resize', resize)

  // scroll position -> state, through keyframes measured from the sections
  let keys = []
  const measure = () => {
    keys = []
    const vh = innerHeight
    for (const sec of document.querySelectorAll('[data-scene]')) {
      const top = sec.getBoundingClientRect().top + scrollY
      const hold = Math.max(0, sec.offsetHeight - vh * 0.95)
      const at = Math.max(0, top - vh * 0.3)
      keys.push({ at, s: STATES[sec.dataset.scene] }, { at: at + hold, s: STATES[sec.dataset.scene] })
    }
    keys.sort((a, b) => a.at - b.at)
  }
  ScrollTrigger.addEventListener('refresh', measure)
  measure()

  const target = { ...STATES.hero }
  const cur = { ...STATES.hero }
  const ease = (t) => t * t * (3 - 2 * t)
  const resolve = (y) => {
    if (y <= keys[0].at) return Object.assign(target, keys[0].s)
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i], b = keys[i + 1]
      if (y >= a.at && y <= b.at) {
        const t = b.at > a.at ? ease((y - a.at) / (b.at - a.at)) : 1
        for (const f of FIELDS) target[f] = a.s[f] + (b.s[f] - a.s[f]) * t
        return
      }
    }
    Object.assign(target, keys[keys.length - 1].s)
  }

  const pointer = { x: 0, y: 0, sx: 0, sy: 0 }
  if (finePointer) addEventListener('pointermove', (e) => { pointer.x = e.clientX / innerWidth - 0.5; pointer.y = e.clientY / innerHeight - 0.5 })

  const look = new THREE.Vector3()
  let last = performance.now()
  let visible = true
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; last = performance.now() })
  const frame = (now) => {
    requestAnimationFrame(frame)
    if (!visible) return
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    resolve(lenis ? lenis.animatedScroll : scrollY)
    const k = reduce ? 1 : 1 - Math.exp(-dt * 3.2)
    for (const f of FIELDS) cur[f] += (target[f] - cur[f]) * k
    pointer.sx += (pointer.x - pointer.sx) * (1 - Math.exp(-dt * 2.5))
    pointer.sy += (pointer.y - pointer.sy) * (1 - Math.exp(-dt * 2.5))

    if (!reduce) {
      uniforms.uTime.value += dt
      const scratch = lenis ? Math.max(-60, Math.min(60, lenis.velocity)) * 0.012 : 0
      uniforms.uSpin.value += (dt * 0.35 * cur.spin + scratch) * (1 - cur.unroll)
    }
    uniforms.uFive.value = cur.five
    uniforms.uBars.value = cur.bars
    uniforms.uPlay.value = cur.play
    uniforms.uDecks.value = cur.decks
    uniforms.uUnroll.value = cur.unroll
    uniforms.uWave.value = cur.wave
    uniforms.uBlend.value = cur.blend
    uniforms.uScreen.value = cur.screen
    uniforms.uPhone.value = Math.min(cur.phone, cur.screen)
    uniforms.uDim.value = cur.dim

    // portrait screens: no side shift, the object rides in the upper half above the words, and the camera backs off
    const narrow = small()
    const aspect = camera.aspect
    const back = aspect < 1 ? Math.min(2.2, 0.82 / aspect) : 1
    const lift = narrow ? cur.my : 0
    uniforms.uFog.value = back
    group.position.x = narrow ? 0 : cur.ox
    look.set(cur.lx, cur.ly - lift, cur.lz)
    // the camera keeps its place; only where it looks drops, so on phones the object sits higher
    camera.position.set(
      cur.lx + (cur.cx + pointer.sx * 0.9) * back,
      cur.ly + (cur.cy - pointer.sy * 0.5) * back,
      cur.lz + cur.cz * back
    )
    camera.lookAt(look)
    renderer.render(scene, camera)
  }
  requestAnimationFrame(frame)
  return uniforms
}

/* ---------------------------------------------------------------- words */
// headings: a stylus crosses the line and leaves the words behind it
for (const h of document.querySelectorAll('.reveal-title')) {
  const ink = document.createElement('span')
  ink.className = 'ink'
  ink.append(...h.childNodes)
  const stylus = document.createElement('span')
  stylus.className = 'stylus'
  stylus.setAttribute('aria-hidden', 'true')
  h.append(ink, stylus)
  if (reduce) continue
  ink.style.display = 'inline-block'
  gsap.timeline({ scrollTrigger: { trigger: h, start: 'top 82%', once: true } })
    .set(stylus, { opacity: 1, x: 0 })
    .to(stylus, { x: () => ink.offsetWidth, duration: 0.95, ease: 'power2.inOut' }, 0)
    .fromTo(ink, { clipPath: 'inset(-0.2em 100% -0.2em 0)' }, { clipPath: 'inset(-0.2em 0% -0.2em 0)', duration: 0.95, ease: 'power2.inOut' }, 0)
    .to(stylus, { opacity: 0, duration: 0.25, ease: 'power1.in' }, 0.9)
}

// the five sources fly in from their own lanes and line up in one queue
if (!reduce) {
  gsap.from('.source-list li', {
    x: (i) => [-140, 90, -60, 130, -110][i % 5], y: (i) => [-50, 40, -30, 60, 20][i % 5], rotation: (i) => [-8, 6, -4, 9, -6][i % 5],
    opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.09,
    scrollTrigger: { trigger: '.source-list', start: 'top 85%', once: true },
  })
}

// needle drop: a play-head runs along each track of the list, its number spins like a counter before it lands
const SCRAMBLE = 'AB1234'
for (const [i, li] of [...document.querySelectorAll('.tracklist li')].entries()) {
  if (reduce) break
  const dot = document.createElement('span')
  dot.className = 'tl-dot'
  dot.setAttribute('aria-hidden', 'true')
  li.append(dot)
  const num = li.querySelector('.tl-n')
  const final = num.textContent
  const played = { v: 0 }
  gsap.set(li, { opacity: 0.25 })
  gsap.timeline({ scrollTrigger: { trigger: '.tracklist', start: 'top 78%', once: true }, delay: (i % 4) * 0.14 + (i >= 4 ? 0.07 : 0) })
    .to(li, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 0)
    .set(dot, { opacity: 1 }, 0)
    .to(played, { v: 1, duration: 0.9, ease: 'power2.inOut', onUpdate: () => {
      li.style.setProperty('--played', String(played.v))
      dot.style.transform = `translateX(${played.v * li.offsetWidth}px)`
    } }, 0)
    .to(dot, { opacity: 0, duration: 0.25 }, 0.8)
    .to(li, { '--played': 0, duration: 0.6, ease: 'power1.in' }, 1.1)
    .to({}, { duration: 0.45, onUpdate: function () {
      num.textContent = this.progress() < 1 ? SCRAMBLE[(Math.random() * 2) | 0] + SCRAMBLE[2 + ((Math.random() * 4) | 0)] : final
    }, onComplete: () => { num.textContent = final } }, 0)
}

// the closing title jumps like the bars of an equalizer, a few beats at 120 bpm, then rests
{
  const h = document.querySelector('.eq-title')
  const text = h.textContent
  h.textContent = ''
  for (const ch of text) {
    const span = document.createElement('span')
    span.className = 'ch'
    span.setAttribute('aria-hidden', 'true')
    span.textContent = ch === ' ' ? ' ' : ch
    h.append(span)
  }
  if (!reduce) {
    const chars = h.querySelectorAll('.ch')
    gsap.timeline({ scrollTrigger: { trigger: h, start: 'top 80%', once: true } })
      .from(chars, { scaleY: 0.08, opacity: 0, duration: 0.9, ease: 'elastic.out(1, 0.5)', stagger: { each: 0.035, from: 'center' } })
      .to(chars, { scaleY: () => 0.72 + Math.random() * 0.5, duration: 0.25, ease: 'power2.out', yoyo: true, repeat: 5, stagger: { each: 0.02, from: 'random' } }, 0.7)
      .to(chars, { scaleY: 1, duration: 0.3, ease: 'power2.out' })
  }
}

// galleries: a pinned shelf on wide screens (each capture turns toward you as it passes the centre),
// a swipeable row on phones
const shelves = []
function coverflow(g) {
  const vw = innerWidth
  for (const s of g.querySelectorAll('.shot')) {
    const r = s.getBoundingClientRect()
    const d = Math.max(-1.6, Math.min(1.6, (r.left + r.width / 2 - vw / 2) / (vw * 0.55)))
    const a = Math.abs(d)
    s.style.transform = `rotateY(${-d * 24}deg) translateZ(${-a * 180}px) scale(${1 - a * 0.06})`
    s.style.opacity = String(1 - Math.min(0.55, a * 0.4))
  }
}
const mm = gsap.matchMedia()
mm.add({ wide: '(min-width: 761px)', narrow: '(max-width: 760px)' }, (ctx) => {
  const { wide } = ctx.conditions
  const undo = []
  for (const g of document.querySelectorAll('.gallery')) {
    const pin = g.querySelector('.gallery-pin')
    const track = g.querySelector('.gallery-track')
    if (wide) {
      const dist = () => Math.max(0, track.scrollWidth - innerWidth)
      gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: pin, pin: true, start: 'top top', end: () => '+=' + dist() * 1.15, scrub: reduce ? true : 0.8, invalidateOnRefresh: true },
      })
      shelves.push(g)
    } else {
      const onScroll = () => coverflowNarrow(pin)
      pin.addEventListener('scroll', onScroll, { passive: true })
      onScroll()
      undo.push(() => pin.removeEventListener('scroll', onScroll))
    }
  }
  return () => { undo.forEach((f) => f()); shelves.length = 0; for (const s of document.querySelectorAll('.shot')) { s.style.transform = ''; s.style.opacity = '' } }
})
function coverflowNarrow(pin) {
  const vw = innerWidth
  for (const s of pin.querySelectorAll('.shot')) {
    const r = s.getBoundingClientRect()
    const a = Math.min(1, Math.abs(r.left + r.width / 2 - vw / 2) / vw)
    s.style.transform = `scale(${1 - a * 0.12})`
    s.style.opacity = String(1 - a * 0.5)
  }
}
gsap.ticker.add(() => { for (const g of shelves) { const r = g.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) coverflow(g) } })

// header: away while reading down, back when scrolling up; its ring is how far through the record you are
const bar = document.getElementById('bar')
// it only changes its mind after a real stretch of scrolling one way (smooth scrolling moves in tiny steps)
let lastY = 0
let dir = 0
let anchor = 0
const onScroll = () => {
  const y = lenis ? lenis.animatedScroll : scrollY
  const max = document.documentElement.scrollHeight - innerHeight
  bar.style.setProperty('--p', String(Math.min(1, y / Math.max(1, max))))
  bar.classList.toggle('scrolled', y > 40)
  const d = y - lastY
  lastY = y
  if (d !== 0 && Math.sign(d) !== dir) { dir = Math.sign(d); anchor = y }
  if (y < innerHeight * 0.8) bar.classList.remove('away')
  else if (dir > 0 && y - anchor > 140) bar.classList.add('away')
  else if (dir < 0 && anchor - y > 50) bar.classList.remove('away')
}
if (lenis) lenis.on('scroll', onScroll)
else addEventListener('scroll', onScroll, { passive: true })

// buttons lean toward the cursor
if (finePointer && !reduce) {
  for (const el of document.querySelectorAll('.magnetic')) {
    const x = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' })
    const y = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' })
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect()
      x((e.clientX - r.left - r.width / 2) * 0.22)
      y((e.clientY - r.top - r.height / 2) * 0.3)
    })
    el.addEventListener('pointerleave', () => { gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.45)' }) })
  }
}

/* ---------------------------------------------------------------- downloads: always the newest build */
const mb = (b) => `${Math.round(b / 1048576)} MB`
function setDl(kind, href, meta) {
  for (const a of document.querySelectorAll(`[data-dl="${kind}"]`)) a.href = href
  for (const m of document.querySelectorAll(`[data-meta="${kind}"]`)) m.textContent = meta
}
/**
 * The versions to offer, always the newest: versions.json in onda-releases is rewritten by a workflow
 * every time a release is published (whoever publishes it). Read straight from the repository (no API
 * limits) with a cache-buster, and again whenever the page comes back to the front.
 */
const RAW = `https://raw.githubusercontent.com/${REPO}/main`
async function latest() {
  let v = null
  try {
    const r = await fetch(`${RAW}/versions.json?t=${Date.now()}`, { cache: 'no-store' })
    if (r.ok) v = await r.json()
  } catch { /* fall back below */ }
  if (!v?.windows || !v?.android) {
    // older fallback: the GitHub API (limited per visitor) and mobile.json
    v = { windows: v?.windows ?? null, android: v?.android ?? null }
    const [w, m] = await Promise.all([
      v.windows ? null : fetch(`https://api.github.com/repos/${REPO}/releases/latest`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      v.android ? null : fetch(`${RAW}/mobile.json?t=${Date.now()}`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null)
    ])
    const exe = w?.assets?.find((a) => /\.exe$/i.test(a.name))
    if (exe) v.windows = { version: w.tag_name.replace(/^v/, ''), url: exe.browser_download_url, size: exe.size }
    if (m?.apk) v.android = { version: m.version, url: m.apk, size: null }
  }
  if (v.windows) setDl('win', v.windows.url, `Versión ${v.windows.version}${v.windows.size ? `, ${mb(v.windows.size)}` : ''}`)
  else setDl('win', `https://github.com/${REPO}/releases/latest`, 'La última versión, en GitHub')
  if (v.android) setDl('apk', v.android.url, `Versión ${v.android.version}, ${v.android.size ? mb(v.android.size) : 'archivo .apk'}`)
  else setDl('apk', `https://github.com/${REPO}/releases`, 'Todas las versiones, en GitHub')
  const text = v.windows && v.android ? `Windows ${v.windows.version} y Android ${v.android.version}, recién salidas` : null
  const chip = document.getElementById('chipText')
  if (text && chip.textContent !== text) {
    gsap.to(chip, { opacity: 0, duration: 0.2, onComplete: () => { chip.textContent = text; gsap.to(chip, { opacity: 1, duration: 0.35 }) } })
  }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) latest() })
latest()

/* ---------------------------------------------------------------- arrival */
const uniforms = await startScene()
const lines = document.querySelectorAll('.hero-title .line > span')
if (reduce) {
  if (uniforms) uniforms.uIntro.value = 1
} else {
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
  if (uniforms) tl.to(uniforms.uIntro, { value: 1, duration: 2.6, ease: 'power3.out' }, 0)
  tl.from(lines, { yPercent: 110, duration: 1.1, stagger: 0.12 }, 0.35)
    .from('.chip', { y: 14, opacity: 0, duration: 0.8 }, 0.25)
    .from('.hero-sub', { y: 18, opacity: 0, duration: 0.9 }, 0.6)
    .from('.hero-actions > *', { y: 18, opacity: 0, duration: 0.8, stagger: 0.08 }, 0.72)
    .from('.scroll-hint', { opacity: 0, duration: 0.8 }, 1.2)
}
ScrollTrigger.refresh()
