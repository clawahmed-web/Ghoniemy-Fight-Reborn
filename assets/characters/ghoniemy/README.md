# Ghoniemy character art — clean baseline

This directory is reset to a source-first workflow.

## Canonical references

Only the five files in `source-sheets/` are canonical character artwork:

- `00-idle-source.png`
- `01-walk-source.png`
- `02-jump-source.png`
- `03-crouch-source.png`
- `04-block-source.png`

They are preserved byte-for-byte and verified against `source-sheets/SHA256SUMS`.

## Production asset policy

- Do not use generated concepts, previous drafts, review montages, or unrelated character art as source.
- Do not overwrite or edit files in `source-sheets/`.
- Do not create an `approved/` asset set until the user explicitly approves the matching character and motion.
- Each approved motion must include one six-frame horizontal sheet and six silhouette-trimmed transparent PNG frames.
- Frame crops must follow the actual alpha silhouette with a small transparent safety margin; do not use fixed rectangular crops that clip body parts.
- Preserve the exact character identity, clothing, proportions, and rendering style from the canonical references.
- Keep attacks and props faithful to the approved gameplay specification.

## Reset status

No production sprite pack is approved in this directory. Start new animation work from the canonical references above and review each motion before approval.
