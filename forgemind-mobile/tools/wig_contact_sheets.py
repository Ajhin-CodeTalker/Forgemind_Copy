"""Read-only source inventory/contact sheets for D5/D6 review."""
from pathlib import Path
import hashlib
import json
try:
    from PIL import Image, ImageOps, ImageDraw
except ImportError:
    Image = None

root = Path(__file__).resolve().parent.parent
out = root / 'docs/evidence/wig-app'
source = root.parent / 'forgemind-ai/chracters_datasets/character_images'
inventory = []
for folder in sorted(source.iterdir()):
    if not folder.is_dir():
        continue
    files = sorted(p for p in folder.iterdir() if p.suffix.lower() in ('.jpg', '.jpeg', '.png', '.webp'))
    if not files:
        inventory.append({'folder': folder.name, 'images': []})
        continue
    if Image is None:
        inventory.append({'folder': folder.name, 'images': [{'file': str(file.relative_to(root.parent)).replace('\\', '/'), 'sha256': hashlib.sha256(file.read_bytes()).hexdigest()} for file in files], 'review': 'View originals directly; Pillow not installed.'})
        continue
    sheet = Image.new('RGB', (960, 440 * ((len(files) + 2) // 3)), '#dddddd')
    draw = ImageDraw.Draw(sheet)
    rows = []
    for index, file in enumerate(files):
        image = ImageOps.exif_transpose(Image.open(file)).convert('RGB')
        image.thumbnail((310, 400))
        x, y = (index % 3) * 320, (index // 3) * 440
        sheet.paste(image, (x + (320 - image.width) // 2, y))
        draw.text((x + 5, y + 405), file.name, fill='black')
        rows.append({'file': str(file.relative_to(root.parent)).replace('\\', '/'), 'sha256': hashlib.sha256(file.read_bytes()).hexdigest()})
    target = out / ('labels-' + folder.name.split(' - ')[0].replace(' ', '-') + '.jpg')
    sheet.save(target)
    inventory.append({'folder': folder.name, 'images': rows, 'contactSheet': str(target.relative_to(root)).replace('\\', '/')})
(out / 'label-sources.json').write_text(json.dumps(inventory, indent=2) + '\n')
if Image is None:
    print('Read-only inventory saved. No Pillow; originals reviewed directly.')
    raise SystemExit(0)
files = sorted((out / 'live-verified').glob('*.png'))
files = [file for file in files if file.name != 'app-smoke.png']
sheet = Image.new('RGB', (1200, 600 * ((len(files) + 2) // 3)), '#dddddd')
draw = ImageDraw.Draw(sheet)
for index, file in enumerate(files):
    image = Image.open(file).convert('RGB')
    image.thumbnail((400, 560))
    x, y = (index % 3) * 400, (index // 3) * 600
    sheet.paste(image, (x, y))
    draw.text((x + 5, y + 565), file.name, fill='black')
sheet.save(out / 'live-contact.jpg')
print('Contact sheets saved; source images unchanged.')
