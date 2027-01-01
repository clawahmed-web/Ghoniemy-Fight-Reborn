# Ghoniemy character art — source intake baseline

## Current status

The five original Ghoniemy source sheets were removed from the repository at the user's explicit request on 2027-01-01. This directory currently contains no canonical production sprite sheets.

## Production asset policy

- Do not use generated concepts, previous drafts, review montages, or unrelated character art as source.
- Do not overwrite or delete any newly supplied original reference images.
- Do not create an `approved/` asset set until the user explicitly approves the matching character and motion.
- Each approved motion must include one six-frame horizontal sheet and six silhouette-trimmed transparent PNG frames, unless the user approves a different layout.
- Frame crops must follow the actual alpha silhouette with a small transparent safety margin; do not use fixed rectangular crops that clip body parts.
- Preserve the exact character identity, clothing, proportions, and approved Modern 2D Hand-Drawn rendering style.
- Keep attacks and props faithful to the approved gameplay specification.
- Register assets in `src/systems/asset-manifest.json` only after approval and measured metadata validation.

## Reset status

No production sprite pack is currently approved in this directory. Use the user's supplied character references and review each motion before approval.
