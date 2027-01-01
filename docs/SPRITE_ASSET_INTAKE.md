# Sprite Asset Intake and Offline Queue

## Online path
1. Put incoming PNG, JPG/JPEG, or WEBP files under assets/inbox/, using descriptive subfolders.
2. Commit and push the inbox files. The Sprite Asset Intake workflow starts automatically.
3. The workflow validates image signatures, builds a cumulative ZIP of every tracked inbox image, creates a SHA-256 checksum and JSON inventory, then uploads the archive as a GitHub Actions artifact retained for 90 days.
4. Download the artifact from the workflow run's Artifacts section. Each run is a complete snapshot of the tracked inbox.

## Offline / timeout fallback
When GitHub cannot be reached, keep the original image files in assets/inbox/ on the working machine and run:

    python3 scripts/build_asset_queue.py --root . --output dist/ghoniemy-asset-queue.zip

This creates:
- dist/ghoniemy-asset-queue.zip — cumulative local archive
- dist/ghoniemy-asset-queue.sha256 — integrity checksum
- dist/ghoniemy-asset-queue.json — inventory and per-file checksums

Do not delete the inbox files after packaging. When connectivity returns, push the inbox directory; the workflow rebuilds and uploads the cumulative archive. Keep the local ZIP until the GitHub artifact is visible and verified.

Important limitation: GitHub Actions cannot run while GitHub itself is unreachable, and a cloud runner cannot preserve files that never reached GitHub. The offline ZIP must be built on the machine holding the incoming images. This repository includes the packager; it does not claim remote storage during an outage.

## Approval and production safety
- Inbox contents are drafts/intake only.
- Do not automatically modify src/systems/asset-manifest.json or production character folders.
- Preserve original source sheets unchanged.
- Integrate only after user review and explicit approval.
- Unsupported files or invalid image signatures fail the workflow rather than silently entering the archive.
