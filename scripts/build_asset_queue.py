#!/usr/bin/env python3
"""Build a deterministic cumulative ZIP of staged Ghoniemy art assets."""
from __future__ import annotations
import argparse
import hashlib
import json
import sys
import zipfile
from datetime import datetime, timezone
from pathlib import Path

IMAGE_SIGNATURES = {
    ".png": lambda b: b.startswith(bytes.fromhex("89504e470d0a1a0a")),
    ".jpg": lambda b: b.startswith(bytes.fromhex("ffd8ff")),
    ".jpeg": lambda b: b.startswith(bytes.fromhex("ffd8ff")),
    ".webp": lambda b: len(b) >= 12 and b[:4] == b"RIFF" and b[8:12] == b"WEBP",
}

def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", type=Path, default=Path("."))
    parser.add_argument("--output", type=Path, default=Path("dist/ghoniemy-asset-queue.zip"))
    args = parser.parse_args()
    root = args.root.resolve()
    inbox = root / "assets" / "inbox"
    output = args.output if args.output.is_absolute() else root / args.output
    output.parent.mkdir(parents=True, exist_ok=True)
    files = sorted(
        p for p in inbox.rglob("*")
        if p.is_file() and p.name not in {".gitkeep", "README.md"}
    ) if inbox.exists() else []
    entries, errors = [], []
    for path in files:
        rel, suffix, data = path.relative_to(root).as_posix(), path.suffix.lower(), path.read_bytes()
        if suffix not in IMAGE_SIGNATURES:
            errors.append(f"{rel}: unsupported asset type; use PNG, JPG/JPEG, or WEBP")
        elif not IMAGE_SIGNATURES[suffix](data):
            errors.append(f"{rel}: image signature does not match {suffix}")
        else:
            entries.append({"path": rel, "size_bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()})
    if errors:
        print("\n".join(errors), file=sys.stderr)
        return 2
    manifest = {
        "schema_version": 1,
        "created_utc": datetime.now(timezone.utc).isoformat(),
        "source": "assets/inbox",
        "asset_count": len(entries),
        "assets": entries,
        "notice": "Unapproved intake only; do not integrate or overwrite production assets without user approval."
    }
    manifest_bytes = (json.dumps(manifest, indent=2, ensure_ascii=False) + "\n").encode()
    with zipfile.ZipFile(output, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for entry in entries:
            archive.write(root / entry["path"], entry["path"])
        archive.writestr("ASSET-QUEUE-MANIFEST.json", manifest_bytes)
    digest = hashlib.sha256(output.read_bytes()).hexdigest()
    output.with_suffix(".sha256").write_text(f"{digest}  {output.name}\n", encoding="utf-8")
    output.with_suffix(".json").write_bytes(manifest_bytes)
    print(f"Packaged {len(entries)} image(s): {output}")
    print(f"SHA-256: {digest}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
