// Pruebas rápidas: node scripts/still.mjs <escena> <fotograma,...> [carpeta] [fondo]
// Saca imágenes sueltas de una escena y una versión sobre el fondo de la web para mirarlas.
import { bundle } from '@remotion/bundler'
import { renderStill, selectComposition } from '@remotion/renderer'
import { execFileSync } from 'node:child_process'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
const here = dirname(fileURLToPath(import.meta.url))
const [id, frames, out = '/tmp', bg = '#0b0d10'] = process.argv.slice(2)
// sin REMOTION_BROWSER, Remotion usa (o descarga) su propio Chrome sin ventana
const BROWSER = process.env.REMOTION_BROWSER || null
const serveUrl = await bundle({ entryPoint: join(here, '..', 'src', 'index.ts'), publicDir: join(here, '..', 'public') })
const chromiumOptions = { gl: 'swangle' }
const composition = await selectComposition({ serveUrl, id, browserExecutable: BROWSER, chromiumOptions })
for (const f of frames.split(',').map(Number)) {
  const file = join(out, `${id}-${f}.png`)
  const t = Date.now()
  await renderStill({ composition, serveUrl, frame: f, output: file, imageFormat: 'png', browserExecutable: BROWSER, chromiumOptions, overwrite: true })
  execFileSync('convert', [file, '-background', bg, '-flatten', file.replace('.png', '-bg.jpg')])
  console.log('ok', file, Date.now() - t, 'ms')
}
