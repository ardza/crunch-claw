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

## v2 changelog (playtest fixes)
- Fixed the Crunch soft-lock (enemy actions now resolve before the end-of-turn check; Crunch never eats the last drop; 0 drops with a live enemy always resolves; generic watchdog).
- Fixed the first-run hint crash and "a action game" grammar. Resume now restores the real mid-floor state. Reward screens ignore taps for ~0.9 s and need a deliberate tap.
- Run structure is seeded and varied: 7 floor templates, 2 bosses per boss slot (Crunch/Burnout, Scope Creep/Technical Debt, Publisher/Investor), event floors, floor modifiers, a fork between floors (elite / safe / risky), missed-floor trade-offs, 5 more enemies.
- Staff levels (to Lv 7) and tech visibly scale hero power; hero abilities cost no drop. Many new/reworked perks (some cursed). Genre/topic fit now changes the run, not only the score.
- Late-game sinks: more tech tiers, Hero Training, Break Room, studio levels to 12, launch budgets, 5th squad slot.
