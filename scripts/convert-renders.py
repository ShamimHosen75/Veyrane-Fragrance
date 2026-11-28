"""Converts studio PNG renders to WebP (960x1200 + 480x600) and builds the Open Graph image."""
import os
import sys
from PIL import Image, ImageDraw, ImageFilter

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
root = os.path.abspath(os.path.join(out, '..', '..', '..'))
renders = {}
for f in sorted(os.listdir(src)):
    if not f.endswith('.png'):
        continue
    pid = f[:-4]
    im = Image.open(os.path.join(src, f)).convert('RGBA')
    im = im.resize((960, 1200), Image.LANCZOS)
    renders[pid] = im
    im.save(os.path.join(out, f'{pid}.webp'), quality=86, method=6)
    im.resize((480, 600), Image.LANCZOS).save(os.path.join(out, f'{pid}-480.webp'), quality=84, method=6)
    print('wrote', pid)

# Open Graph image 1200x630
if 'noir' in renders:
    og = Image.new('RGB', (1200, 630), (19, 17, 15))
    glow = Image.new('L', (1200, 630), 0)
    ImageDraw.Draw(glow).ellipse((700, 40, 1150, 620), fill=140)
    glow = glow.filter(ImageFilter.GaussianBlur(120))
    og.paste(Image.new('RGB', (1200, 630), (107, 82, 54)), (0, 0), glow)
    for i, (pid, dx) in enumerate([('aurel', 640), ('rouge', 1000), ('noir', 800)]):
        if pid in renders:
            b = renders[pid].resize((380, 475), Image.LANCZOS) if pid != 'noir' else renders[pid].resize((470, 588), Image.LANCZOS)
            og.paste(b, (dx - b.width // 2, 630 - b.height + (10 if pid == 'noir' else -20)), b)
    logo_path = os.path.join(root, 'public', 'branding', 'veyrane-logo-960.webp')
    if os.path.exists(logo_path):
        logo = Image.open(logo_path).convert('RGBA')
        logo.thumbnail((520, 200), Image.LANCZOS)
        og.paste(logo, (70, 200), logo)
    d = ImageDraw.Draw(og)
    d.line((80, 420, 380, 420), fill=(198, 164, 119), width=1)
    og.save(os.path.join(root, 'public', 'images', 'og-veyrane.jpg'), quality=86)
    print('wrote og image')
