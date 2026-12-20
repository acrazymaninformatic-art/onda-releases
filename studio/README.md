# Estudio 3D de la web

Las escenas 3D de la web (los móviles del inicio, la cola, los colores y el portátil) se hacen aquí con
[Remotion](https://www.remotion.dev) y three.js. Se renderizan como secuencias de imágenes WebP con transparencia en
`../media/seq/<escena>/001.webp…`, y la web las mueve con el scroll (`main.js`, clase `Seq`).

## Pasos

```bash
npm i
npm run screens   # pantallas de la app (screens/screens.html) → public/tex/*.png y portadas → ../media/covers/*.webp
npm run studio    # opcional: abre Remotion Studio para ver y ajustar las escenas
npm run render    # todas las escenas → ../media/seq/   (o: npm run render -- hero,colors)
```

- `npm run screens` usa Playwright: si no lo tienes, `npm i -D playwright && npx playwright install chromium`.
- Sin GPU se renderiza con SwiftShader (lento pero igual en cualquier máquina). Con GPU: `REMOTION_GL=angle npm run render`.
- `CONCURRENCY=4` cambia cuántos fotogramas se hacen a la vez. `REMOTION_BROWSER=/ruta/a/chrome` usa un Chrome concreto.
- Hace falta `python3` con Pillow para pasar los PNG a WebP (`scripts/webp.py`).
- Pruebas rápidas de un fotograma: `node scripts/still.mjs hero 1,42,100 /tmp`.

## Escenas

| Escena    | Tamaño    | Fotogramas | Qué hace                                                                 |
|-----------|-----------|-----------:|--------------------------------------------------------------------------|
| `hero`    | 1440×1080 | 100 | Tres móviles suben (1–42, al cargar) y se abren en abanico con el scroll |
| `sources` | 1080×1080 | 150 | Canción, radio, pódcast y archivo entran en la cola del móvil            |
| `colors`  | 1000×1200 | 120 | El móvil gira y la app cambia de color: brasa, mar, violeta y verde      |
| `windows` | 1400×1000 | 110 | El portátil se abre con Onda para Windows, con el móvil al lado          |

Si cambias cuándo pasa algo en una escena, cambia también los números de `main.js` que van con ella:
`HERO_INTRO` (hero), `LANDS` (sources: el fotograma en que encaja cada tarjeta) y `TONE_AT` (colors).

## De dónde sale cada cosa

- `src/lib/Phone.tsx` y `src/lib/Laptop.tsx`: los modelos, hechos con geometría de three.js (sin archivos 3D).
- `src/lib/kit.tsx`: luces, material de pantalla (fundidos, empujes y barridos) y utilidades de tiempo.
- `screens/`: la app V2 rehecha en HTML para las pantallas del móvil. Las portadas, artistas, la emisora y el
  pódcast son inventados, para no usar material con derechos.
- `public/tex/desk-*.webp`: capturas reales de Onda para Windows.

Remotion es gratis para personas y empresas pequeñas; para empresas más grandes pide licencia
(ver [remotion.dev/license](https://www.remotion.dev/license)).
