# Required Capabilities and Tooling

## Runtime capabilities
- Browser rendering with Canvas/DOM.
- JavaScript game loop and deterministic time-step handling.
- Keyboard and touch input mapping.
- Fighter state machine and movement physics.
- Local AI opponent controller.
- Two-player local input routing.
- Combat resolution: hitboxes, hurtboxes, block, damage, knockback, hit-stun, cooldowns, and round state.
- Camera tracking, stage bounds, and responsive viewport.
- Sprite-sheet animation playback with per-clip source files, frame timing, and loop control.
- Asset registry/loader with decode failure isolation and validation.
- HUD for health, timer, round state, and match result.

## Development and verification
- Node.js runtime and npm scripts.
- Existing test runner and unit-test suite.
- GitHub repository as the canonical source of truth.
- GitHub Actions CI for automated tests.
- Git-based incremental commits; never overwrite unrelated project work.
- PNG support for sprite sheets; SHA-256 checksums for asset integrity.
- Browser smoke test for actual gameplay and visual animation integration.

## Asset production contract
- Generate still PNG sprite sheets only; no video generation.
- Use the approved Ghoniemy/Khaled reference artwork to maintain identity.
- Keep one complete animation sheet per action, with consistent character scale, anchor/baseline, palette, outline, lighting, and transparent background.
- Document frame count, frame size, FPS, loop behavior, and action duration in the asset manifest.
- Archive the source sheet unchanged before creating derived previews or optimized variants.
- Verify the resulting PNG can be decoded and its dimensions match the manifest.
- Do not create fake or placeholder final assets. Missing source artwork must remain explicitly pending.

## Current codebase systems
- Core: game loop, scene manager, asset registry.
- Systems: AI controller, camera/camera-follow, character definitions/selection, combat rules/combat, combo tracker, fighter renderer, impact feedback, match controller/HUD, player controller, sprite animation/asset loader, temporary roster, touch controls, viewport.
- Tests: existing unit tests under `tests/`; CI workflow under `.github/workflows/test.yml`.

## Operating rules
1. Inspect current HEAD, working tree/branch state, manifest, and tests before editing.
2. Make the smallest safe incremental change.
3. Add or update tests with every code change.
4. Commit all source, docs, and approved assets to this repository.
5. Verify the commit and CI result before reporting completion.
6. Never claim a visual test, asset upload, or passing CI without evidence.
