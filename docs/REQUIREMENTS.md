# Ghoniemy Fight Reborn — Requirements

## Product and continuity
- Continue the existing repository and preserve existing code, systems, character names, moves, and working behavior. Do not restart or replace the project.
- Keep the implementation lightweight and browser-based: HTML, CSS, and JavaScript.
- Approved new-art direction: Modern 2D Hand-Drawn sprite artwork, not Pixel Art. Preserve all existing source sheets and historical artwork unchanged; new production art must follow user-approved references and must not overwrite or delete originals.
- Maintain the existing project architecture and extend it incrementally.

## Gameplay modes
- Player versus AI.
- Local two-player mode.
- Character selection target: ten characters, including Grandma Yasmin. Her stats, moves, card details, and reference are pending user input; do not invent them.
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

## Approved visual production rules\n- First-release target: five arenas. Arena concepts and references remain to be defined with the user.\n- Ask the user to define the visual action for each move/animation before creating frames or implementing choreography.\n- Present each proposed animation for review and wait for explicit approval before proceeding to the next move or marking assets approved.\n- Keep drafts separate from approved assets; never delete or overwrite original images, source sheets, or frame files.\n- See [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md) for the complete approved planning baseline.\n\n## Quality requirements
- Unit tests for gameplay systems, animation timing, asset loading, and combat rules.
- CI must run the test suite on each push.
- Verify sprite dimensions, transparency, frame count, and manifest paths.
- Do not mark an asset or feature complete until the file is in GitHub and its integration is tested.
- Keep a project status and explicit task backlog updated with every meaningful change.
