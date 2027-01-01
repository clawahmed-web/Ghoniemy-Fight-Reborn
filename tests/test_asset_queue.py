import json
import subprocess
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "build_asset_queue.py"
PNG_HEADER = bytes.fromhex("89504e470d0a1a0a")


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

    def test_valid_png_is_archived_and_manifested(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            inbox = root / "assets" / "inbox"
            inbox.mkdir(parents=True)
            (inbox / "sample.png").write_bytes(PNG_HEADER + b"test-payload")
            result = self.run_packager(root)
            self.assertEqual(result.returncode, 0, result.stderr)
            with zipfile.ZipFile(root / "dist/queue.zip") as archive:
                self.assertIn("assets/inbox/sample.png", archive.namelist())
                manifest = json.loads(archive.read("ASSET-QUEUE-MANIFEST.json"))
            self.assertEqual(manifest["asset_count"], 1)
            self.assertEqual(manifest["assets"][0]["path"], "assets/inbox/sample.png")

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
