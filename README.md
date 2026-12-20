# onda-releases
Onda - descargas y actualizaciones

## Web

La web de Onda (`index.html`, `style.css`, `main.js`, `privacy.html`) se publica tal cual con GitHub Pages, sin
compilar nada. Las versiones, tamaños y notas de cada descarga se leen de `versions.json`, `mobile.json` y las
releases de GitHub, así que no hay que tocar la web al publicar una versión nueva.

Las escenas 3D se hacen en [`studio/`](studio/README.md) (Remotion + three.js) y se guardan como secuencias de
imágenes en `media/seq/`. Si cambias `style.css` o `main.js`, sube el `?v=` con el que se enlazan en `index.html`
para que nadie se quede con la versión vieja en caché.
