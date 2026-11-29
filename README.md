# The Lantern of Wenlow
*The Wenlow Chronicles, Chapter One*

An original, old-school point-and-tap quest adventure that plays in any web browser and installs like an app on Android, iPhone, tablets and PCs.

**Play:** https://froghaul.github.io/lantern-of-wenlow/

## The story
On Midsummer night, something climbed the Grey Tower and put out the Lantern of Dawn, and King Aldren fell into a sleep no one can wake him from. That morning he had knighted the youngest squire in Wenlow: you, **Wren**. Solve the Keeper's verse, find what the Lantern needs, face the Grey Warden, and gather the seven lost pages of the Chronicle that reveal who the Warden really is.

## Install it on a phone
- **Android (Chrome):** open the link, tap ⋮ then **Add to Home screen** / **Install app**.
- **iPhone (Safari):** open the link, tap Share then **Add to Home Screen**.
- **PC (Chrome/Edge):** click the install icon in the address bar.

Best played sideways (landscape) with sound on. Works offline once installed, and saves automatically.

## How to play
- Tap the ground to walk. Tap people to talk, tap things to pick them up or use them; press and hold to look.
- Tap an item in your pack, then tap something in the scene to use it there.
- 📖 Journal: your current leads and the Chronicle pages you've found. 🗺️ Map: quick travel.
- Fights: guard HIGH or LOW when the red arrows show, then STRIKE while your foe is off balance.

## For developers
Plain HTML/CSS/JS, no build step. `art.js` (animated SVG scenes), `knight.js` (player, walking, paths), `audio.js` (synthesised music and sound), `game.js` (story, dialogue, puzzles, combat).
- `dev/playtest.html` / `dev/playtest-alt.html`: automated play-throughs (best path to 146/146, and the alternative routes). Run headless with `--virtual-time-budget=3000000 --dump-dom`.
- `dev/run-real.mjs <page>`: runs a dev page in real time (needed for audio), e.g. `node dev/run-real.mjs dev/audio-test.html`.
- `dev/shot.html?scene=village&talk=hild`: screenshot helper. `dev/walk-debug.html`: walkable ground per scene.

## About
Everything in this game (story, characters, places, artwork, music and sound) is original. The art is drawn with SVG shapes in code and the music is synthesised live, so there are no image or audio files.
