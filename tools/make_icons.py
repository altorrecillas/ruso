"""Iconos de la app (icons/*.png): la Ж en dorado sobre la noche siberiana, con la aurora y la vía del tren.
uso: python3 tools/make_icons.py [ruta de Unbounded[wght].ttf]   (por defecto usa assets/fonts/unbounded.woff2)
necesita Pillow (con soporte de fuentes variables y woff2: pip install pillow brotli fonttools)"""
import io, math, os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

GAME = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
OUT = os.path.join(GAME, 'icons')


def font_bytes(path):
    if path.endswith('.woff2'):
        from fontTools.ttLib import TTFont
        f = TTFont(path)
        f.flavor = None
        b = io.BytesIO()
        f.save(b)
        return b.getvalue()
    return open(path, 'rb').read()


def draw(size, maskable, fb):
    S = size * 4  # dibujamos grande y reducimos: bordes suaves
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    bg = Image.new('RGBA', (S, S))
    px = bg.load()
    for y in range(S):  # degradado de la noche
        t = y / S
        c = (int(11 + 8 * t), int(30 + 14 * t), int(63 + 22 * t), 255)
        for x in range(S):
            px[x, y] = c
    glow = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    g = ImageDraw.Draw(glow)
    g.ellipse((-S * 0.2, -S * 0.35, S * 0.9, S * 0.45), fill=(62, 230, 176, 90))
    g.ellipse((S * 0.35, -S * 0.25, S * 1.25, S * 0.4), fill=(111, 140, 255, 80))
    glow = glow.filter(ImageFilter.GaussianBlur(S * 0.08))
    bg = Image.alpha_composite(bg, glow)
    d = ImageDraw.Draw(bg)
    # estrellas
    for i, (sx, sy, r) in enumerate([(0.18, 0.16, 0.008), (0.78, 0.12, 0.006), (0.86, 0.3, 0.007), (0.12, 0.38, 0.005), (0.62, 0.22, 0.004)]):
        d.ellipse((S * (sx - r), S * (sy - r), S * (sx + r), S * (sy + r)), fill=(255, 255, 255, 210))
    sc = 0.78 if maskable else 1.0  # zona segura de los iconos adaptables
    cx = S / 2
    # la vía
    ry = S * (0.5 + 0.30 * sc)
    d.rounded_rectangle((S * 0.08, ry, S * 0.92, ry + S * 0.022 * sc), radius=S * 0.01, fill=(232, 238, 251, 255))
    for i in range(9):
        x = S * (0.12 + i * 0.095)
        d.rectangle((x, ry + S * 0.03 * sc, x + S * 0.05, ry + S * 0.045 * sc), fill=(150, 166, 217, 200))
    # la letra
    f = ImageFont.truetype(io.BytesIO(fb), int(S * 0.56 * sc))
    try:
        f.set_variation_by_axes([800])
    except Exception:
        pass
    text = 'Ж'
    bb = d.textbbox((0, 0), text, font=f, anchor='ls')
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    x = cx - tw / 2 - bb[0]
    base = S * (0.5 + 0.20 * sc)
    sh = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((x, base + S * 0.02), text, font=f, fill=(0, 0, 0, 120), anchor='ls')
    bg = Image.alpha_composite(bg, sh.filter(ImageFilter.GaussianBlur(S * 0.012)))
    d = ImageDraw.Draw(bg)
    d.text((x, base), text, font=f, fill=(246, 185, 59, 255), anchor='ls')
    # franja roja del tren bajo la letra
    d.rounded_rectangle((cx - S * 0.2 * sc, base + S * 0.035 * sc, cx + S * 0.2 * sc, base + S * 0.06 * sc), radius=S * 0.012, fill=(224, 50, 60, 255))
    if maskable:
        img = bg
    else:
        mask = Image.new('L', (S, S), 0)
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, S - 1, S - 1), radius=S * 0.22, fill=255)
        img.paste(bg, (0, 0), mask)
    return img.resize((size, size), Image.LANCZOS)


def main():
    path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(GAME, 'assets', 'fonts', 'unbounded.woff2')
    fb = font_bytes(path)
    os.makedirs(OUT, exist_ok=True)
    for size in (64, 180, 192, 512):
        draw(size, False, fb).save(os.path.join(OUT, f'icon-{size}.png'), optimize=True)
    for size in (192, 512):
        draw(size, True, fb).save(os.path.join(OUT, f'icon-{size}-maskable.png'), optimize=True)
    print('iconos en', OUT)


if __name__ == '__main__':
    main()
