from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT.parent / "MSP_Sprint2_CuidaMais_Entrega.zip"
PREFIX = Path("MSP_Sprint2_CuidaMais")
REQUIRED = {
    "MSP_Sprint2_CuidaMais.pdf",
    "ENTREGA.md",
    "APRESENTACAO.md",
    "RESUMO_APRESENTACAO.txt",
    "INICIAR_APRESENTACAO.bat",
    "repository.txt",
    "prototype/README.md",
    "prototype/package.json",
    "models/spl/feature-model.txt",
    "images/prototype/validacao.json",
    "images/prototype/desempenho.json",
}


def included(path: Path) -> bool:
    relative = path.relative_to(ROOT)
    parts = set(relative.parts)
    if parts.intersection({".git", "node_modules", "dist", "qa", "__pycache__"}):
        return False
    if path.name == "qa-contact-sheet.jpg" or path.suffix in {".pyc", ".tsbuildinfo"}:
        return False
    return path.is_file()


files = sorted(path for path in ROOT.rglob("*") if included(path))
archive_names = {(PREFIX / path.relative_to(ROOT)).as_posix() for path in files}
missing = sorted(REQUIRED.difference({path.relative_to(ROOT).as_posix() for path in files}))
if missing:
    raise RuntimeError(f"Ficheiros obrigatórios em falta: {missing}")

pdf = PdfReader(ROOT / "MSP_Sprint2_CuidaMais.pdf")
text = "\n".join(page.extract_text() or "" for page in pdf.pages)
assert len(pdf.pages) == 33
assert "Rodrigo Alexandre Vitória Mira" in text
assert "79432" in text
assert "https://github.com/p215064/MSP-CuidaMais-Sprint2" in text
assert "—" not in text and "–" not in text

with ZipFile(OUTPUT, "w", compression=ZIP_DEFLATED, compresslevel=6) as archive:
    for path in files:
        archive.write(path, (PREFIX / path.relative_to(ROOT)).as_posix())

with ZipFile(OUTPUT) as archive:
    assert archive.testzip() is None
    zipped = set(archive.namelist())
    assert zipped == archive_names
    assert not any("/node_modules/" in name or "/dist/" in name or "/.git/" in name for name in zipped)
    assert not any("/qa/" in name or name.endswith("qa-contact-sheet.jpg") for name in zipped)

print(f"ZIP: {OUTPUT}")
print(f"Ficheiros: {len(files)}")
print(f"Tamanho: {OUTPUT.stat().st_size} bytes")
print(f"PDF: {len(pdf.pages)} páginas")
print("Integridade, conteúdo obrigatório e exclusões verificados.")
