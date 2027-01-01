import json
import struct
import subprocess
import sys
import tempfile
import unittest
import zipfile
import zlib
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "build_asset_queue.py"
PNG_SIGNATURE = bytes.fromhex("89504e470d0a1a0a")


def png_chunk(kind: bytes, data: bytes) -> bytes:
    payload = kind + data
    return struct.pack(">I", len(data)) + payload + struct.pack(">I", zlib.crc32(payload) & 0xffffffff)


def valid_png() -> bytes:
    ihdr = struct.pack(">IIBBBBB", 1, 1, 8, 6, 0, 0, 0)
    pixels = zlib.compress(bytes([0, 20, 40, 60, 255]))
    return PNG_SIGNATURE + png_chunk(b"IHDR", ihdr) + png_chunk(b"IDAT", pixels) + png_chunk(b"IEND", b"")


def png_with_split_idat(separated: bool) -> bytes:
    ihdr = struct.pack(">IIBBBBB", 1, 1, 8, 6, 0, 0, 0)
    compressed = zlib.compress(bytes([0, 20, 40, 60, 255]))
    midpoint = max(1, len(compressed) // 2)
    chunks = png_chunk(b"IHDR", ihdr) + png_chunk(b"IDAT", compressed[:midpoint])
    if separated:
        chunks += png_chunk(b"tEXt", b"note\\0between-data")
    chunks += png_chunk(b"IDAT", compressed[midpoint:]) + png_chunk(b"IEND", b"")
    return PNG_SIGNATURE + chunks


class AssetQueueTests(unittest.TestCase):
    def run_packager(self, root: Path):
        return subprocess.run(
            [sys.executable, str(SCRIPT), "--root", str(root),
             "--output", "dist/queue.zip"],
            text=True, capture_output=True, check=False,
        )

    def test_readme_and_gitkeep_are_ignored_and_empty_archive_is_created(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            inbox = root / "assets" / "inbox"
            inbox.mkdir(parents=True)
            (inbox / "README.md").write_text("instructions")
            (inbox / ".gitkeep").write_text("")
            result = self.run_packager(root)
            self.assertEqual(result.returncode, 0, result.stderr)
            with zipfile.ZipFile(root / "dist/queue.zip") as archive:
                manifest = json.loads(archive.read("ASSET-QUEUE-MANIFEST.json"))
            self.assertEqual(manifest["asset_count"], 0)

    def test_complete_png_is_archived_and_manifested(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            inbox = root / "assets" / "inbox"
            inbox.mkdir(parents=True)
            (inbox / "sample.png").write_bytes(valid_png())
            result = self.run_packager(root)
            self.assertEqual(result.returncode, 0, result.stderr)
            with zipfile.ZipFile(root / "dist/queue.zip") as archive:
                self.assertIn("assets/inbox/sample.png", archive.namelist())
                manifest = json.loads(archive.read("ASSET-QUEUE-MANIFEST.json"))
            self.assertEqual(manifest["asset_count"], 1)
            self.assertEqual(manifest["assets"][0]["path"], "assets/inbox/sample.png")

    def test_truncated_png_is_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            inbox = root / "assets" / "inbox"
            inbox.mkdir(parents=True)
            (inbox / "truncated.png").write_bytes(PNG_SIGNATURE + b"not-a-complete-png")
            result = self.run_packager(root)
            self.assertEqual(result.returncode, 2)
            self.assertIn("truncated PNG", result.stderr)

    def test_consecutive_split_idat_chunks_are_accepted(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            inbox = root / "assets" / "inbox"
            inbox.mkdir(parents=True)
            (inbox / "split.png").write_bytes(png_with_split_idat(False))
            result = self.run_packager(root)
            self.assertEqual(result.returncode, 0, result.stderr)

    def test_idat_chunks_separated_by_another_chunk_are_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            inbox = root / "assets" / "inbox"
            inbox.mkdir(parents=True)
            (inbox / "non-contiguous.png").write_bytes(png_with_split_idat(True))
            result = self.run_packager(root)
            self.assertEqual(result.returncode, 2)
            self.assertIn("IDAT chunks must be consecutive", result.stderr)

    def test_unsupported_file_fails_without_archiving(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            inbox = root / "assets" / "inbox"
            inbox.mkdir(parents=True)
            (inbox / "notes.txt").write_text("not an image")
            result = self.run_packager(root)
            self.assertEqual(result.returncode, 2)
            self.assertIn("unsupported asset type", result.stderr)


if __name__ == "__main__":
    unittest.main()
