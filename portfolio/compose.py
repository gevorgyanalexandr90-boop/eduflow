"""Builds the Upwork portfolio images from the raw screenshots in portfolio/raw.

Usage: python portfolio/compose.py   (needs Pillow)
Images are 2000 x 1500 (4:3, Upwork's recommended ratio); the full landing page is one tall image.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent
RAW = ROOT / 'raw'
OUT = ROOT / 'images'
W, H = 2000, 1500

PRIMARY = (99, 91, 255)
DARK = (23, 24, 39)
BG = (247, 248, 252)


def load(name):
    return Image.open(RAW / f'{name}.png').convert('RGB')


def rounded_mask(size, radius, scale=4):
    w, h = size
    big = Image.new('L', (w * scale, h * scale), 0)
    ImageDraw.Draw(big).rounded_rectangle((0, 0, w * scale - 1, h * scale - 1), radius * scale, fill=255)
    return big.resize(size, Image.LANCZOS)


def shadow(canvas, box, radius, blur=40, offset=24, opacity=70):
    x, y, w, h = box
    layer = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    ImageDraw.Draw(layer).rounded_rectangle((x, y + offset, x + w, y + h + offset), radius, fill=(23, 24, 39, opacity))
    layer = layer.filter(ImageFilter.GaussianBlur(blur))
    canvas.alpha_composite(layer)


def browser(shot, width):
    """A plain browser window around a desktop screenshot."""
    bar = round(width * 0.032)
    scale = width / shot.width
    body = shot.resize((width, round(shot.height * scale)), Image.LANCZOS)
    win = Image.new('RGBA', (width, bar + body.height), (255, 255, 255, 255))
    d = ImageDraw.Draw(win)
    d.rectangle((0, 0, width, bar), fill=(236, 237, 243))
    r = bar * 0.16
    for i in range(3):
        cx, cy = bar * 0.62 + i * bar * 0.5, bar / 2
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(198, 200, 212))
    pill_w = width * 0.34
    d.rounded_rectangle(((width - pill_w) / 2, bar * 0.24, (width + pill_w) / 2, bar * 0.76), bar * 0.26, fill=(255, 255, 255))
    win.paste(body, (0, bar))
    win.putalpha(rounded_mask(win.size, round(width * 0.012)))
    return win


def phone(shot, height):
    """A simple phone frame around a mobile screenshot."""
    bezel = round(height * 0.018)
    screen_h = height - 2 * bezel
    screen = shot.resize((round(shot.width * screen_h / shot.height), screen_h), Image.LANCZOS)
    w = screen.width + 2 * bezel
    body = Image.new('RGBA', (w, height), (*DARK, 255))
    radius = round(w * 0.13)
    body.putalpha(rounded_mask(body.size, radius))
    scr = screen.convert('RGBA')
    scr.putalpha(rounded_mask(scr.size, radius - bezel))
    body.alpha_composite(scr, (bezel, bezel))
    return body


def place(canvas, img, xy, radius=24, blur=40):
    shadow(canvas, (xy[0], xy[1], img.width, img.height), radius, blur=blur)
    canvas.alpha_composite(img, xy)


def backdrop(kind='light'):
    if kind == 'brand':
        top, bottom = (117, 108, 255), (70, 61, 214)
    elif kind == 'dark':
        top, bottom = (35, 36, 58), DARK
    else:
        top, bottom = (241, 242, 250), (228, 230, 244)
    grad = Image.new('RGB', (1, 2))
    grad.putpixel((0, 0), top)
    grad.putpixel((0, 1), bottom)
    return grad.resize((W, H), Image.BILINEAR).convert('RGBA')


def desktop_only(shot, kind='light', width=1720):
    c = backdrop(kind)
    win = browser(shot, width)
    place(c, win, ((W - win.width) // 2, (H - win.height) // 2))
    return c


def desktop_with_phone(desk, mob, kind='light'):
    c = backdrop(kind)
    win = browser(desk, 1560)
    place(c, win, (110, (H - win.height) // 2 - 40))
    ph = phone(mob, 1180)
    place(c, ph, (W - ph.width - 110, H - ph.height - 90), radius=60, blur=34)
    return c


def two_windows(a, b, kind='light'):
    c = backdrop(kind)
    w1 = browser(a, 1340)
    w2 = browser(b, 1340)
    place(c, w1, (90, 110))
    place(c, w2, (W - w2.width - 90, H - w2.height - 110))
    return c


def phones(shots, kind='brand'):
    c = backdrop(kind)
    frames = [phone(s, 860) for s in shots]
    gap = 44
    total = sum(f.width for f in frames) + gap * (len(frames) - 1)
    x = (W - total) // 2
    for i, f in enumerate(frames):
        y = (H - f.height) // 2 + (40 if i % 2 else -40)
        place(c, f, (x, y), radius=60, blur=34)
        x += f.width + gap
    return c


def long_page(shot, width=1080):
    img = shot.resize((width, round(shot.height * width / shot.width)), Image.LANCZOS)
    if img.height > 4000:  # Upwork's maximum image size is 4000 x 4000
        img = img.crop((0, 0, width, 4000))
    return img


def save(img, name):
    OUT.mkdir(exist_ok=True)
    img.convert('RGB').save(OUT / name, 'PNG')
    print('saved', name)


if __name__ == '__main__':
    save(desktop_with_phone(load('desktop-home'), load('mobile-home'), 'brand'), '01-cover.png')
    save(desktop_only(load('desktop-courses')), '02-course-catalog.png')
    save(desktop_with_phone(load('desktop-course-details'), load('mobile-course-details')), '03-course-details.png')
    save(desktop_with_phone(load('desktop-learn'), load('mobile-learn'), 'dark'), '04-video-lessons.png')
    save(desktop_with_phone(load('desktop-dashboard'), load('mobile-dashboard')), '05-student-dashboard.png')
    save(desktop_only(load('desktop-admin-overview'), 'dark'), '06-admin-overview.png')
    save(desktop_only(load('desktop-admin-course-editor')), '07-admin-course-editor.png')
    save(two_windows(load('desktop-admin-courses'), load('desktop-admin-students'), 'dark'), '08-admin-courses-students.png')
    save(desktop_with_phone(load('desktop-pricing'), load('mobile-pricing')), '09-pricing.png')
    save(two_windows(load('desktop-login'), load('desktop-register')), '10-sign-in-register.png')
    save(phones([load('mobile-home'), load('mobile-courses'), load('mobile-learn'), load('mobile-dashboard')]), '11-responsive-mobile.png')
    save(long_page(load('desktop-home-full')), '12-landing-page-full.png')
