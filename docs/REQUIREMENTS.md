# Ghoniemy Fight Reborn — Requirements

## Product and continuity
- Continue the existing repository and preserve existing code, systems, character names, moves, and working behavior. Do not restart or replace the project.
- Keep the implementation lightweight and browser-based: HTML, CSS, and JavaScript.
- Preserve the original Ghoniemy pixel-art identity. New art must be based on the approved source references; do not replace it with procedural or unrelated artwork.
- Maintain the existing project architecture and extend it incrementally.

## Gameplay modes
- Player versus AI.
- Local two-player mode.
- Character selection using the existing roster and definitions.
- Core fighting loop: movement, jump, crouch, block, attacks, hit reaction, knockback, health/damage, rounds, victory and defeat.
- Responsive keyboard and touch controls.

## Character and animation requirements
- Character assets are sprite sheets, not video.
- Keep each animation as its original complete sheet; do not split the delivered source sheet into individual files as the canonical asset.
- The loader must support per-animation source images, frame dimensions, frame count, FPS, looping/non-looping, and action timing.
- Preserve transparent pixels and validate image dimensions before use.
- Required Ghoniemy coverage: idle, walk, jump, crouch, block, punch, kick, special attack, hit reaction, victory, defeat.
- Khaled: preserve and archive the previously approved character artwork and animation sheets when the original files are available; do not fabricate them or silently substitute another character.
- Every asset must have a stable repository path, manifest entry, and checksum.

## Camera and stage
- Existing camera-follow behavior is retained.
- Current design context: 1600-unit world; camera dead-zone approximately 18% on each side.
- Keep stage boundaries and fighter positioning coherent during camera movement.

## Quality requirements
- Unit tests for gameplay systems, animation timing, asset loading, and combat rules.
- CI must run the test suite on each push.
- Verify sprite dimensions, transparency, frame count, and manifest paths.
- Do not mark an asset or feature complete until the file is in GitHub and its integration is tested.
- Keep a project status and explicit task backlog updated with every meaningful change.
