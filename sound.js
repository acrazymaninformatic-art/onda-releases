/* The music of this page: four invented songs, played by the browser itself (Web Audio). No audio files.
   All four live in the same family of keys (A minor / C major), so any two of them can be mixed. */

const hz = (n) => 440 * 2 ** ((n - 69) / 12) // MIDI note to frequency

/** 16 steps a bar. Drums are strings ("x" hits, "o" soft); chords last one bar; the lead is [step, note, length] over 4 bars. */
export const SONGS = [
  {
    bpm: 98, bars: 32, keys: 'ep', bright: 1500,
    chords: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 65]], roots: [45, 41, 36, 43],
    kick: 'x...x...x...x...', snare: '...x..x....x..x.', hat: 'x.o.x.o.x.o.x.oo', stab: '..x...x...x...x.', bass: 'x..x..x.x..x..x.',
    lead: [[0, 76, 3], [3, 74, 3], [6, 72, 4], [12, 69, 4], [16, 72, 3], [19, 71, 3], [22, 69, 6], [32, 67, 3], [35, 69, 3], [38, 72, 4], [44, 74, 4], [48, 74, 3], [51, 71, 3], [54, 67, 8]]
  },
  {
    bpm: 120, bars: 40, keys: 'saw', bright: 1900,
    chords: [[57, 60, 64, 71], [53, 60, 64, 69], [50, 57, 60, 65], [52, 59, 62, 67]], roots: [33, 29, 38, 40],
    kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...xo', stab: 'x..x..x...x..x..', bass: '..x...x...x..xx.',
    lead: [[0, 81, 2], [6, 79, 2], [12, 76, 2], [18, 76, 2], [22, 79, 4], [32, 77, 2], [38, 76, 2], [44, 74, 2], [50, 71, 2], [54, 74, 6]]
  },
  {
    bpm: 84, bars: 32, keys: 'ep', bright: 1100,
    chords: [[53, 57, 60, 64], [55, 59, 62, 64], [52, 55, 59, 62], [57, 60, 64, 67]], roots: [41, 43, 40, 45],
    kick: 'x......x..x.....', snare: '....x.......x...', hat: 'o.x.o.x.o.x.o.x.', stab: 'x.........o.....', bass: 'x......x..x.....',
    lead: [[2, 72, 4], [6, 76, 6], [14, 74, 6], [22, 71, 8], [34, 71, 4], [38, 74, 6], [46, 72, 6], [54, 69, 9]]
  },
  {
    bpm: 108, bars: 36, keys: 'saw', bright: 1600,
    chords: [[48, 55, 60, 64], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]], roots: [36, 43, 45, 41],
    kick: 'x.....x.x.......', snare: '....x.......x..o', hat: 'x.x.x.x.x.x.x.x.', stab: 'x...o...x..x..o.', bass: 'x.x.x.x.x.x.x.x.',
    lead: [[0, 79, 4], [4, 76, 4], [8, 72, 6], [16, 74, 4], [20, 71, 4], [24, 67, 6], [32, 72, 4], [36, 76, 4], [40, 81, 6], [48, 77, 4], [52, 76, 4], [56, 72, 8]]
  }
]
export const lasts = (i) => (SONGS[i].bars * 240) / SONGS[i].bpm

/** The instruments and the mixing desk, on any audio context (a live one here, an offline one in the tests). */
export function desk(ctx) {
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), nd = noise.getChannelData(0)
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1
  const room = ctx.createBuffer(2, ctx.sampleRate * 1.8, ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = room.getChannelData(c)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3
  }
  const main = ctx.createGain(), press = ctx.createDynamicsCompressor(), ear = ctx.createAnalyser(), verb = ctx.createConvolver(), wet = ctx.createGain()
  main.gain.value = 0.62
  press.threshold.value = -16; press.ratio.value = 4; press.attack.value = 0.004; press.release.value = 0.16
  verb.buffer = room; wet.gain.value = 0.5
  ear.fftSize = 256; ear.smoothingTimeConstant = 0.72
  verb.connect(wet).connect(main)
  main.connect(press).connect(ear).connect(ctx.destination)

  function deck(song) {
    const out = ctx.createGain(), cut = ctx.createBiquadFilter(), duck = ctx.createGain(), send = ctx.createGain()
    cut.type = 'highpass'; cut.frequency.value = 10
    send.gain.value = 0.3
    duck.connect(cut); duck.connect(send)
    cut.connect(out).connect(main)
    send.connect(verb)
    const env = (t, peak, a, len) => {
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(peak, t + a)
      g.gain.exponentialRampToValueAtTime(0.0001, t + a + len)
      return g
    }
    const osc = (type, f, t, len, to, detune = 0) => {
      const o = ctx.createOscillator()
      o.type = type; o.frequency.value = f; o.detune.value = detune
      o.connect(to); o.start(t); o.stop(t + len)
      return o
    }
    const hiss = (t, len, peak, type, f, q = 0.8) => {
      const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = env(t, peak, 0.001, len)
      s.buffer = noise; b.type = type; b.frequency.value = f; b.Q.value = q
      s.connect(b).connect(g).connect(cut)
      s.start(t, (t * 7.3) % 0.7); s.stop(t + len + 0.02)
    }
    const kick = (t) => {
      const g = env(t, 0.95, 0.002, 0.26), o = osc('sine', 150, t, 0.32, g)
      o.frequency.setValueAtTime(150, t)
      o.frequency.exponentialRampToValueAtTime(47, t + 0.1)
      g.connect(cut)
      duck.gain.cancelScheduledValues(t)
      duck.gain.setValueAtTime(0.45, t)
      duck.gain.linearRampToValueAtTime(1, t + 0.22)
    }
    const snare = (t, v) => { hiss(t, 0.15, 0.42 * v, 'bandpass', 1900); const g = env(t, 0.22 * v, 0.001, 0.08); osc('triangle', 190, t, 0.12, g); g.connect(cut) }
    const bass = (t, n, len) => {
      const g = env(t, 0.42, 0.006, len), f = ctx.createBiquadFilter()
      f.type = 'lowpass'; f.frequency.setValueAtTime(620, t); f.frequency.exponentialRampToValueAtTime(170, t + len)
      osc('sawtooth', hz(n), t, len + 0.05, f); osc('sine', hz(n), t, len + 0.05, g)
      f.connect(g).connect(duck)
    }
    const chord = (t, notes, len, v) => {
      const g = env(t, 0.13 * v, 0.008, len), f = ctx.createBiquadFilter()
      f.type = 'lowpass'; f.Q.value = 0.7
      f.frequency.setValueAtTime(song.bright * (0.7 + v), t); f.frequency.exponentialRampToValueAtTime(song.bright * 0.35, t + len)
      for (const n of notes) {
        if (song.keys === 'saw') { osc('sawtooth', hz(n), t, len + 0.05, f, -7); osc('sawtooth', hz(n), t, len + 0.05, f, 7) }
        else {
          // an electric piano: a sine bent by another one that dies away sooner
          const o = osc('sine', hz(n), t, len + 0.05, f), m = ctx.createGain()
          m.gain.setValueAtTime(hz(n) * 1.6, t); m.gain.exponentialRampToValueAtTime(1, t + len * 0.6)
          osc('sine', hz(n) * 2, t, len + 0.05, m); m.connect(o.frequency)
          osc('triangle', hz(n), t, len + 0.05, f, 4)
        }
      }
      f.connect(g).connect(duck)
    }
    const lead = (t, n, len) => {
      const g = env(t, 0.13, 0.012, len), f = ctx.createBiquadFilter()
      f.type = 'lowpass'; f.frequency.value = 2600
      const o = osc('triangle', hz(n), t, len + 0.05, f), w = ctx.createGain()
      osc('square', hz(n), t, len + 0.05, w, 5); w.gain.value = 0.22; w.connect(f)
      o.frequency.setTargetAtTime(hz(n) * 1.004, t + 0.12, 0.08)
      f.connect(g).connect(duck)
      const e = ctx.createGain(), d = ctx.createDelay(1)
      d.delayTime.value = Math.min(0.9, len * 0.75); e.gain.value = 0.3
      g.connect(d).connect(e).connect(duck)
    }
    /** Everything that sounds on one step (a sixteenth), `s` seconds long. */
    function step(n, t, s) {
      const i = n % 16, bar = Math.floor(n / 16), four = bar % 4, part = Math.floor(bar / 4) % 8
      const calm = part === 4, sing = part % 2 === 1 || calm
      if (!calm && song.kick[i] === 'x') kick(t)
      if (!calm && song.snare[i] !== '.') snare(t, song.snare[i] === 'x' ? 1 : 0.4)
      if (song.hat[i] !== '.') hiss(t, song.hat[i] === 'x' ? 0.045 : 0.03, calm ? 0.05 : song.hat[i] === 'x' ? 0.13 : 0.07, 'highpass', 8200)
      if (i === 0) chord(t, song.chords[four], s * 15, 0.55)
      if (song.stab[i] !== '.' && !calm) chord(t, song.chords[four].map((x) => x + 12), s * 2.4, song.stab[i] === 'x' ? 0.8 : 0.45)
      if (song.bass[i] === 'x') bass(t, song.roots[four] + (i > 11 && part % 2 ? 12 : 0), s * 2.2)
      if (sing) for (const [at, note, len] of song.lead) if (at === n % 64) lead(t, note, s * len)
    }
    return { song, out, cut, step, off: () => { out.disconnect(); send.disconnect() } }
  }
  return { deck, ear, main }
}

/** The page's player. One song at a time, or two on the same beat while the mix is being shown. */
export function player(changed) {
  let ctx = null, d = null, on = [], timer = 0, blend = null, bytes = null
  const state = { song: -1, playing: false, mixing: false }
  let kept = 0 // where the song was when it was paused, in steps

  const wake = () => {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' })
      d = desk(ctx)
      bytes = new Uint8Array(d.ear.frequencyBinCount)
    }
    if (ctx.state !== 'running') ctx.resume()
  }
  const add = (i, at, level, fade) => {
    const k = d.deck(SONGS[i])
    k.i = i; k.n = at; k.next = ctx.currentTime + 0.05; k.marks = []
    k.out.gain.setValueAtTime(0.0001, ctx.currentTime)
    k.out.gain.linearRampToValueAtTime(level, ctx.currentTime + fade)
    on.push(k)
    return k
  }
  const drop = (k, fade) => {
    if (k.leaving) return
    k.leaving = true
    const g = k.out.gain, t = ctx.currentTime
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + fade)
    setTimeout(() => { on = on.filter((x) => x !== k); k.off() }, fade * 1000 + 100)
  }
  const bpm = (k) => (blend === null ? k.song.bpm : SONGS[blend.a].bpm + (SONGS[blend.b].bpm - SONGS[blend.a].bpm) * blend.x)
  function tick() {
    // in a hidden tab timers come once a second: write the music further ahead
    const ahead = document.hidden ? 2.4 : 0.16
    for (const k of on) {
      const end = k.song.bars * 16
      while (k.next < ctx.currentTime + ahead) {
        const s = 15 / bpm(k)
        if (!k.leaving || k.next < ctx.currentTime + 0.2) k.step(k.n % end, k.next, s)
        k.marks.push([k.next, k.n, s])
        if (k.marks.length > 40) k.marks.shift()
        k.next += s
        k.n++
        // the end of a song weaves into the next one
        if (!k.leaving && blend === null && k.n === end - 16) { start((k.i + 1) % SONGS.length, 0, s * 16); break }
      }
    }
    timer = setTimeout(tick, document.hidden ? 500 : 40)
  }
  const run = () => { clearTimeout(timer); tick() }
  const steps = (k) => {
    if (!k) return kept
    const t = ctx.currentTime
    for (let i = k.marks.length - 1; i >= 0; i--) if (k.marks[i][0] <= t) return k.marks[i][1] + Math.min(1, (t - k.marks[i][0]) / k.marks[i][2])
    return k.marks[0]?.[1] ?? k.n
  }
  const lead = () => on.find((k) => !k.leaving)
  function start(i, at, fade) {
    for (const k of on) drop(k, fade)
    blend = null
    kept = at
    add(i, at, 1, Math.min(fade, 1.2))
    Object.assign(state, { song: i, playing: true, mixing: false })
    changed(state)
  }
  const levels = (x) => [Math.cos((x * Math.PI) / 2), Math.sin((x * Math.PI) / 2)]
  const api = {
    state,
    play(i, at = 0) { wake(); start(i, at, 0.25); run() },
    pause() {
      if (!state.playing) return
      kept = Math.floor(steps(lead()))
      for (const k of on) drop(k, 0.12)
      clearTimeout(timer)
      blend = null
      state.playing = state.mixing = false
      changed(state)
    },
    toggle() { if (state.playing) api.pause(); else api.play(Math.max(0, state.song), kept % (SONGS[Math.max(0, state.song)].bars * 16)) },
    skip(by) { api.play((Math.max(0, state.song) + by + SONGS.length) % SONGS.length) },
    /** Both songs at once, on one beat. x goes from the first (0) to the second (1). */
    mix(a, b, x) {
      wake()
      for (const k of on) drop(k, 0.2)
      const [la, lb] = levels(x)
      blend = { a, b, x }
      const t = add(a, 64, la, 0.2).next
      on.at(-1).side = 0
      const k = add(b, 64, lb, 0.2)
      k.next = t; k.side = 1
      Object.assign(state, { song: x < 0.5 ? a : b, playing: true, mixing: true })
      changed(state)
      run()
      api.slide(x)
    },
    slide(x) {
      if (blend === null) return
      blend.x = x
      const v = levels(x), t = ctx.currentTime
      for (const k of on) {
        if (k.leaving) continue
        k.out.gain.cancelScheduledValues(t)
        k.out.gain.setTargetAtTime(v[k.side], t, 0.03)
        // like a DJ: the one that isn't leading gives up its low end
        k.cut.frequency.setTargetAtTime(v[k.side] < 0.7 ? 260 : 10, t, 0.06)
      }
      const s = x < 0.5 ? blend.a : blend.b
      if (s !== state.song) { state.song = s; changed(state) }
    },
    /** Position in steps, and in seconds of the song that leads. */
    steps: () => (state.playing ? steps(lead()) : kept),
    seconds() { const i = Math.max(0, state.song); return ((api.steps() % (SONGS[i].bars * 16)) * 15) / SONGS[i].bpm },
    /** 0 to 1: how hard the low end is hitting right now. */
    beat() {
      if (!state.playing || !d) return 0
      d.ear.getByteFrequencyData(bytes)
      return Math.min(1, (bytes[0] + bytes[1] + bytes[2]) / 690)
    }
  }
  return api
}
