from pathlib import Path
from PIL import Image, ImageDraw

folder = Path(__file__).resolve().parents[2] / "images" / "prototype"
files = sorted(folder.glob("[0-9][0-9]-*.png"))
thumbs = []
for file in files:
    image = Image.open(file).convert("RGB")
    image.thumbnail((520, 360))
    thumbs.append((file.name, image.copy()))
width = 1120
height = ((len(thumbs) + 1) // 2) * 420
sheet = Image.new("RGB", (width, height), "#eef3f1")
draw = ImageDraw.Draw(sheet)
for index, (name, image) in enumerate(thumbs):
    x = 20 + (index % 2) * 550
    y = 20 + (index // 2) * 420
    draw.text((x, y), name, fill="#193b3b")
    sheet.paste(image, (x, y + 28))
output = folder / "qa-contact-sheet.jpg"
sheet.save(output, quality=86, optimize=True)
for file in files + [output]:
    print(f"{file.name}: {file.stat().st_size} bytes")
