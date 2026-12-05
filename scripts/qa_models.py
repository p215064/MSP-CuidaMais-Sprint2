from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1]
for group in ["architecture", "sequences", "spl", "planning"]:
    folder = root / "images" / group
    files = sorted(folder.glob("*.png"))
    cells = []
    for file in files:
        image = Image.open(file).convert("RGB")
        image.thumbnail((620, 380))
        cells.append((file.name, image.copy()))
    columns = 2
    rows = (len(cells) + columns - 1) // columns
    sheet = Image.new("RGB", (1320, rows * 440 + 20), "#eef3f1")
    draw = ImageDraw.Draw(sheet)
    for index, (name, image) in enumerate(cells):
        x = 20 + (index % columns) * 650
        y = 20 + (index // columns) * 440
        draw.text((x, y), name, fill="#193b3b")
        sheet.paste(image, (x, y + 28))
    output = folder / "qa-contact-sheet.jpg"
    sheet.save(output, quality=88, optimize=True)
    print(f"{output}: {output.stat().st_size} bytes")
