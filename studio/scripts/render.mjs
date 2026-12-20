// Renderiza las escenas 3D a secuencias WebP con transparencia para la web: ../media/seq/<escena>/001.webp…
// Uso: npm run render            (todas)
//      npm run render -- hero    (solo una o varias, separadas por comas)
// Sin GPU usa SwiftShader (lento pero igual en cualquier máquina). Con GPU: REMOTION_GL=angle npm run render
import { bundle } from '@remotion/bundler'
import { renderFrames, selectComposition } from '@remotion/renderer'
import { execFileSync } from 'node:child_process'
import { mkdir, readdir, rm } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'

const here = dirname(fileURLToPath(import.meta.url))
// sin REMOTION_BROWSER, Remotion usa (o descarga) su propio Chrome sin ventana
const BROWSER = process.env.REMOTION_BROWSER || null
const chromiumOptions = { gl: process.env.REMOTION_GL || 'swangle' }
const ids = (process.argv[2] || 'hero,sources,colors,windows').split(',')
// calidad de cada secuencia: lo que más se ve y más grande, algo más alta
const QUALITY = { hero: 80, sources: 78, colors: 80, windows: 78 }

const serveUrl = await bundle({ entryPoint: join(here, '..', 'src', 'index.ts'), publicDir: join(here, '..', 'public') })
for (const id of ids) {
  const composition = await selectComposition({ serveUrl, id, browserExecutable: BROWSER, chromiumOptions })
  const tmp = join(tmpdir(), `onda-${id}`), out = join(here, '..', '..', 'media', 'seq', id)
  await rm(tmp, { recursive: true, force: true }); await mkdir(tmp, { recursive: true })
  await rm(out, { recursive: true, force: true }); await mkdir(out, { recursive: true })
  const t = Date.now()
  await renderFrames({
    composition, serveUrl, outputDir: tmp, imageFormat: 'png', browserExecutable: BROWSER, chromiumOptions,
    concurrency: Number(process.env.CONCURRENCY || 3), inputProps: {},
    onStart: ({ frameCount }) => console.log(id, frameCount, 'fotogramas'),
    onFrameUpdate: (n) => { if (n % 10 === 0) console.log(id, n) },
  })
  const files = (await readdir(tmp)).filter((f) => f.endsWith('.png')).sort()
  execFileSync('python3', ['-I', join(here, 'webp.py'), tmp, out, String(QUALITY[id] ?? 78)], { stdio: 'inherit' })
  console.log(id, 'listo:', files.length, 'fotogramas en', Math.round((Date.now() - t) / 1000), 's')
  await rm(tmp, { recursive: true, force: true })
}
