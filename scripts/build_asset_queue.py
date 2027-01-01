#!/usr/bin/env python3
"""Build a deterministic cumulative ZIP of staged Ghoniemy art assets."""
from __future__ import annotations
import argparse
import hashlib
import json
import struct
import sys
import zipfile
import zlib
from datetime import datetime, timezone
from pathlib import Path

IMAGE_SIGNATURES = {
    ".jpg": lambda b: b.startswith(bytes.fromhex("ffd8ff")),
    ".jpeg": lambda b: b.startswith(bytes.fromhex("ffd8ff")),
    ".webp": lambda b: len(b) >= 12 and b[:4] == b"RIFF" and b[8:12] == b"WEBP",
}
PNG_SIGNATURE = bytes.fromhex("89504e470d0a1a0a")


def validate_png(data: bytes) -> str | None:
    """Validate PNG chunk boundaries, CRCs, required chunks, order and exact EOF."""
    if not data.startswith(PNG_SIGNATURE):
        return "invalid PNG signature"
    offset = len(PNG_SIGNATURE)
    seen_ihdr = seen_idat = seen_iend = False
    idat_sequence_ended = False
    while offset < len(data):
        if len(data) - offset < 12:
            return "truncated PNG chunk header"
        length = struct.unpack(">I", data[offset:offset + 4])[0]
        chunk_type = data[offset + 4:offset + 8]
        chunk_end = offset + 12 + length
        if chunk_end > len(data):
            return "truncated PNG chunk data"
        chunk_data = data[offset + 8:offset + 8 + length]
        expected_crc = struct.unpack(">I", data[offset + 8 + length:chunk_end])[0]
        actual_crc = zlib.crc32(chunk_type + chunk_data) & 0xffffffff
        if actual_crc != expected_crc:
            return f"invalid CRC in {chunk_type.decode('ascii', errors='replace')} chunk"
        if not seen_ihdr:
            if chunk_type != b"IHDR" or length != 13:
                return "PNG must begin with a 13-byte IHDR chunk"
            width, height = struct.unpack(">II", chunk_data[:8])
            if width == 0 or height == 0:
                return "PNG dimensions must be positive"
            seen_ihdr = True
        elif chunk_type == b"IHDR":
            return "PNG contains more than one IHDR chunk"
        if seen_idat and chunk_type not in (b"IDAT", b"IEND"):
            idat_sequence_ended = True
        if chunk_type == b"IDAT":
            if idat_sequence_ended:
                return "PNG IDAT chunks must be consecutive"
            seen_idat = True
        if chunk_type == b"IEND":
            if length != 0:
                return "PNG IEND chunk must be empty"
            seen_iend = True
            if chunk_end != len(data):
                return "unexpected data after PNG IEND"
            break
        offset = chunk_end
    if not seen_ihdr or not seen_idat or not seen_iend:
        return "PNG is missing a required IHDR, IDAT or IEND chunk"
    return None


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
        if suffix == ".png":
            problem = validate_png(data)
            if problem:
                errors.append(f"{rel}: {problem}")
            else:
                entries.append({"path": rel, "size_bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()})
        elif suffix not in IMAGE_SIGNATURES:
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
