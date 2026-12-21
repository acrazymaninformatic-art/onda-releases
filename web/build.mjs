// Writes index.html (Spanish) and en/index.html (English) from page.html and text.mjs. Run: node web/build.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { ICONS, SONGS, TEXT } from './text.mjs'

const here = new URL('.', import.meta.url), site = 'https://acrazymaninformatic-art.github.io/onda-releases/'
const page = readFileSync(new URL('page.html', here), 'utf8'), phone = readFileSync(new URL('phone.html', here), 'utf8')
const releases = 'https://github.com/acrazymaninformatic-art/onda-releases/releases'

for (const [lang, t] of Object.entries(TEXT)) {
  const root = lang === 'es' ? '' : '../'
  const icon = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] ?? (() => { throw new Error(`no icon ${n}`) })()}</svg>`
  const each = {
    rows: () => SONGS.map((s, i) => `<li><button class="row" type="button" data-play="${i}"><img src="${root}img/covers/${s.cover}.svg" alt="" width="48" height="48"><span><b>${s.title}</b><small>${s.artist}</small></span><i class="bars" aria-hidden="true"><i></i><i></i><i></i></i></button></li>`).join('\n              '),
    sources: () => t.sources.map(([name, sub, ico], i) => `<li data-from="${i}">${icon(ico)}<span><b>${name}</b><small>${sub}</small></span></li>`).join('\n          '),
    queue: () => t.queue.map(([title, sub, art], i) => `<li data-to="${i}"><span class="art a${i}">${art.endsWith('.svg') ? `<img src="${root}img/covers/${art}" alt="" width="52" height="52">` : icon(art)}</span><span><b>${title}</b><small>${sub}</small></span></li>`).join('\n            '),
    lyrics: () => t.lyrics.map(([a, b], i) => `<li><button type="button" data-line="${i}"><span lang="${t.lyricsLang}">${a}</span><small>${b}</small></button></li>`).join('\n          '),
    more: () => t.more.map(([ico, a, b]) => `<div>${icon(ico)}<dt>${a}</dt><dd>${b}</dd></div>`).join('\n        '),
    faq: () => t.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('\n        ')
  }
  const vars = {
    lang, root, site, releases, url: lang === 'es' ? site : `${site}en/`,
    other: lang === 'es' ? 'en/' : '../', otherLang: lang === 'es' ? 'en' : 'es', locale: lang === 'es' ? 'es_ES' : 'en_US',
    data: JSON.stringify({ songs: SONGS.map(({ title, artist, cover }) => ({ title, artist, cover: `${root}img/covers/${cover}.svg` })), ...t.js })
  }
  const fill = (s) => s
    .replace(/\{\{>phone\}\}/g, () => fill(phone))
    .replace(/\{\{#(\w+)\}\}/g, (_, k) => each[k]())
    .replace(/\{\{@(\w+)\}\}/g, (_, k) => icon(k))
    .replace(/\{\{(\w+)\}\}/g, (_, k) => { const v = vars[k] ?? t[k]; if (v === undefined) throw new Error(`${lang}: no text for "${k}"`); return v })
  if (lang !== 'es') mkdirSync(new URL(`../${lang}/`, here), { recursive: true })
  writeFileSync(new URL(lang === 'es' ? '../index.html' : `../${lang}/index.html`, here), fill(page))
}
writeFileSync(new URL('../robots.txt', here), `User-agent: *\nAllow: /\nSitemap: ${site}sitemap.xml\n`)
writeFileSync(new URL('../sitemap.xml', here), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', 'en/', 'privacy.html'].map((p) => `  <url><loc>${site}${p}</loc></url>`).join('\n')}\n</urlset>\n`)
console.log('index.html, en/index.html, robots.txt, sitemap.xml')
