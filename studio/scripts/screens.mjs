// Fotografía las pantallas de screens/screens.html (la app rehecha en HTML) para usarlas de textura en las
// escenas 3D (public/tex) y las portadas para la web (../media/covers). Uso: npm run screens
import { createServer } from 'node:http'
import { readFile, mkdir, rm } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { extname, join, normalize, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const here = dirname(fileURLToPath(import.meta.url))
const site = join(here, '..', '..') // la raíz de la web: de ahí salen las fuentes
const tex = join(here, '..', 'public', 'tex')
const covers = join(site, 'media', 'covers')
await mkdir(tex, { recursive: true })
await mkdir(covers, { recursive: true })

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp' }
const server = createServer(async (req, res) => {
  const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '')
  try { res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' }); res.end(await readFile(join(site, p))) } catch { res.writeHead(404); res.end() }
})
await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
const base = `http://127.0.0.1:${server.address().port}/studio/screens/screens.html`

const jobs = [
  ...['ember', 'sea', 'violet', 'green'].map((t) => ({ q: `s=home&tone=${t}`, out: join(tex, `home-${t}.png`), sel: '.phone', dpr: 3 })),
  { q: 's=playing&c=agosto', out: join(tex, 'playing.png'), sel: '.phone', dpr: 3 },
  { q: 's=playing&c=cristal', out: join(tex, 'playing-cristal.png'), sel: '.phone', dpr: 3 },
  { q: 's=explore', out: join(tex, 'explore.png'), sel: '.phone', dpr: 3 },
  ...[0, 1, 2, 3, 4].map((n) => ({ q: `s=queue${n}`, out: join(tex, `queue${n}.png`), sel: '.phone', dpr: 3 })),
  ...['song', 'radio', 'podcast', 'file'].map((c) => ({ q: `s=card-${c}`, out: join(tex, `card-${c}.png`), sel: '.card', dpr: 1.6 })),
  ...['agosto', 'cristal', 'faros', 'neon', 'bruma', 'fuego', 'sur', 'aurora'].map((c) => ({ q: `s=cover-${c}`, out: join(covers, `${c}.png`), sel: '.cover', dpr: 1 })),
]

const browser = await chromium.launch()
for (const j of jobs) {
  const page = await browser.newPage({ viewport: { width: 700, height: 800 }, deviceScaleFactor: j.dpr })
  await page.goto(`${base}?${j.q}`)
  await page.waitForSelector('body[data-ready]')
  await (await page.$(j.sel)).screenshot({ path: j.out, omitBackground: true })
  await page.close()
  // las portadas de la web van en WebP (Playwright solo da PNG o JPEG)
  if (j.out.startsWith(covers)) {
    const webp = j.out.replace(/\.png$/, '.webp')
    execFileSync('python3', ['-c', 'import sys; from PIL import Image; Image.open(sys.argv[1]).convert("RGB").resize((320, 320), Image.LANCZOS).save(sys.argv[2], "WEBP", quality=82, method=6)', j.out, webp])
    await rm(j.out)
    j.out = webp
  }
  console.log('ok', j.out.replace(site + '/', ''))
}
await browser.close()
server.close()
