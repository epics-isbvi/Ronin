# Ronin

A top-down browser game (vanilla JS + canvas) with Supabase accounts and cloud saves. It is a static site: no build step.

## Setup

1. In the Supabase SQL editor, run [`supabase/schema.sql`](supabase/schema.sql). It creates `player_saves` (3 slots per user, row-level security) and the `delete_own_account()` function.
2. In Supabase > Authentication > URL Configuration, add the URL where the game is hosted to **Redirect URLs** (needed for email confirmation and password reset links).
3. Serve the folder with any static host, e.g. `python -m http.server`, and open `index.html`.

Press **O** or choose **Objectives** from the pause menu to see the current goal and completed milestones. The key can be remapped in Settings; completed milestones are derived from the save's existing story flags and keys.

In Inventory, choose the Items tab and select the shovel or fishing rod to equip or unequip it (tap it, or use Up/Down and Space). Interact to use it on soil or beside water; nearby people and objects take priority. The Hakodate armor still requires the rod, line and hook.

In the dance, press the displayed direction when the moving marker reaches the green end of the bar, in time with the drum. Each round has its own music and tempo. For the optional K-pop dance, listen behind the eastern side of the Busan stage. In the minecart, change lanes with Left/Right, jump with Up and duck with Down. Blue cross-marked coins must be collected while jumping; collect every coin and finish the run to find the hidden cache.

After returning to Tokyo from Kagoshima, use Tokyo's west gate to travel back to Kagoshima. The east gate still leads to Hakodate.

## Layout

- `index.html`, `style.css`: page, overlays, styling
- `js/errors.js`: global error toast
- `js/audio.js`: procedural music and sound effects
- `js/settings.js`: volume, key remapping, help screen
- `js/world.js`: maps, NPC and story data
- `js/game.js`: gameplay, rendering, accounts and save slots, touch controls, game loop
- `supabase/schema.sql`: database schema

## Smoke test

Serve the repo and open `http://localhost:8000/tests/smoke.html`. It loads the game, starts a fake user, updates and draws every scene, checks quest deliveries, Jubei's encounters, boss damage and the objectives page, and reports PASS/FAIL.
