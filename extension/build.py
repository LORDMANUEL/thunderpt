from __future__ import annotations

import json
import zipfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
EXTENSION = ROOT / "extension"
OUTPUT = ROOT / "docs" / "downloads" / "thunderpt-0.1.0.xpi"
PACKAGE_FILES = ("manifest.json", "popup.html", "popup.css", "popup.js")


def main() -> None:
    manifest_path = EXTENSION / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    if manifest.get("manifest_version") != 3:
        raise SystemExit("Expected a Manifest V3 add-on")
    for name in PACKAGE_FILES:
        if not (EXTENSION / name).is_file():
            raise SystemExit(f"Missing extension file: {name}")

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(OUTPUT, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        for name in PACKAGE_FILES:
            archive.write(EXTENSION / name, arcname=name)

    with zipfile.ZipFile(OUTPUT, "r") as archive:
        names = set(archive.namelist())
        if "manifest.json" not in names:
            raise SystemExit("XPI does not contain manifest.json at its root")
        json.loads(archive.read("manifest.json"))

    print(f"Built {OUTPUT.relative_to(ROOT)} ({OUTPUT.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
