# Project Status — Foundation 006

## Repository baseline
- Repository: `clawahmed-web/Ghoniemy-Fight-Reborn`
- Default branch: `main`
- Latest increment adds a two-player keyboard controller that connects the existing combat and match systems.
- No separate project plan or handoff file is present.

## Implemented foundation
- Responsive HTML shell and Canvas renderer
- Scene manager, asset registry, camera and keyboard input scaffold
- Fixed-timestep game loop and logical 960×540 viewport with letterboxing
- Stage layer support for user-provided location artwork
- Fighter primitives for Punch, Kick, Block and Special Attacks, including hit resolution, damage, knockback and defeat
- Match lifecycle controller with configurable wins-to-take-match, round scoring, round reset and full match reset
- Two-player input/combat controller with configurable key maps, movement, edge-triggered attacks, held Block, hit resolution and round-result recording
- Runtime exports for combat, match and player-controller APIs
- GitHub Actions test workflow for pushes and pull requests to main

## Default local keyboard mapping
- Player 1: A/D move, S Block, F Punch, G Kick, H Special Attacks
- Player 2: Left/Right arrows move, Down Arrow Block, J Punch, K Kick, L Special Attacks
- Key maps and movement speed are configurable through the player-controller API.

## Verification boundary
- Tests cover viewport, game loop, combat, match lifecycle and player-controller behavior.
- The latest player-controller changes require a completed GitHub Actions run before being marked as passing.
- No browser playtest has been performed.

## Not yet implemented
- Playable character rendering and original character roster/selection UI
- Sprite/animation playback using the user's original character assets
- On-screen health bars, round HUD and match result presentation
- AI opponents and Easy/Normal/Hard behavior
- Final stage artwork and stage-specific boundaries
- Touch/mobile controls

## Canonical asset policy
Wait for the user's original location and character images. Do not generate, substitute or overwrite character/location artwork. Do not invent legacy character or move names. Confirmed move names: Punch, Kick, Block, Special Attacks.

## Next increment
Build the match HUD and a playable presentation layer around the controller, while keeping the character and stage art slots ready for the user's original assets.
