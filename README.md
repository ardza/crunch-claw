# Crunch Claw

A phone game (PWA, portrait, one thumb). You run a tiny game studio. Every game you "develop" is a claw-machine dungeon run: grab features, bugs and your own staff out of the pit, drop them down the chute, and beat Crunch, Scope Creep and The Publisher. The run decides your review score and sales.

- Plain HTML/CSS/JS, no build step. Open `index.html` over http(s) (service worker needs it).
- Saves in `localStorage` (`crunchclaw.v1`). Works offline after the first load.
- All art is code-drawn, all audio is synthesized. See `CREDITS.md`.

## Files
- `js/data.js` content: features, bugs, staff, enemies, perks, tech, review text
- `js/run.js` claw physics, battle, floors
- `js/studio.js` studio UI, saves, reviews, contracts, daily jam
- `js/art.js`, `js/audio.js` drawing and sound
