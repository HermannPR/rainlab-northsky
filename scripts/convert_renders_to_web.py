"""Convierte los masters 4K de deliverables/renders a los JPG 1920 de la galería (web/public/web/).
refresh_presentation.py solo copia PNG; la galería usa JPG, así que esta conversión es el paso
que mantiene ambos sincronizados. Uso: python scripts/convert_renders_to_web.py
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'deliverables' / 'renders'
DST = ROOT / 'web' / 'public' / 'web'
NAMES = ['exterior', 'cutaway', 'top', 'elevation', 'exploded', 'detail', 'hydraulics', 'hotel', 'plaza',
         'arch-hero', 'arch-system', 'arch-impact']

for name in NAMES:
    src = SRC / (name + '.png')
    if not src.exists():
        print('falta source:', src)
        continue
    im = Image.open(src).convert('RGB')
    im.thumbnail((1920, 1920), Image.LANCZOS)
    dst = DST / (name + '.jpg')
    im.save(dst, 'JPEG', quality=85, optimize=True, progressive=True, subsampling=2)
    print(name, im.size, dst.stat().st_size // 1024, 'KB')
print('done')
