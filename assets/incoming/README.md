# Approved Ghoniemy sprite-pack intake

Place the cumulative approved PNG ZIP at `assets/incoming/ghoniemy-approved-pack.zip` and commit/push it to `main`. The `Import Approved Ghoniemy Sprite Pack` workflow will validate every PNG, require a real alpha/transparency channel, extract the files into `assets/characters/ghoniemy/approved/`, and commit the imported assets. The workflow refuses non-PNG files, unsafe archive paths, and overwriting existing approved assets.

The ZIP should contain the full six-frame sheet plus the six individually silhouette-trimmed transparent PNG frames for each approved move. Use unique filenames per move (for example `tissue-box-throw-sheet.png` and `tissue-box-throw-frame-01.png` through `-06.png`).
