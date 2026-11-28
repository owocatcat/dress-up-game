import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".bmp", ".avif"}


def list_images(directory: Path):
    if not directory.exists():
        return []
    files = [
        p for p in directory.iterdir()
        if p.is_file() and p.suffix.lower() in IMAGE_EXTS and not p.name.startswith(".")
    ]
    return sorted(files, key=lambda p: p.name.lower())


def main():
    base_dir = ROOT / "assets" / "base"
    parts_dir = ROOT / "assets" / "parts"

    bases = list_images(base_dir)
    base = None
    if bases:
        b = bases[0]
        base = {"name": b.stem, "src": f"assets/base/{b.name}"}

    parts = []
    for i, p in enumerate(list_images(parts_dir), start=1):
        parts.append({
            "id": f"part-{i}",
            "name": p.stem,
            "src": f"assets/parts/{p.name}",
        })

    data = {"base": base, "parts": parts}
    out = ROOT / "data" / "parts.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {out} ({len(parts)} parts)")


if __name__ == "__main__":
    main()
