"""PNG con transparencia -> WebP con transparencia, numerados 001.webp, 002.webp...
Uso: python3 webp.py <carpeta png> <carpeta salida> <calidad>"""
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from PIL import Image


def one(job):
    src, dst, q = job
    im = Image.open(src).convert('RGBA')
    im.save(dst, 'WEBP', quality=q, alpha_quality=85, method=6)
    return dst.stat().st_size


def main():
    src, out, q = Path(sys.argv[1]), Path(sys.argv[2]), int(sys.argv[3])
    files = sorted(src.glob('*.png'))
    jobs = [(f, out / f'{i + 1:03d}.webp', q) for i, f in enumerate(files)]
    with ProcessPoolExecutor() as ex:
        sizes = list(ex.map(one, jobs))
    print(f'{out.name}: {len(sizes)} imágenes, {sum(sizes) / 1048576:.1f} MB, media {sum(sizes) / len(sizes) / 1024:.0f} KB')


if __name__ == '__main__':
    main()
