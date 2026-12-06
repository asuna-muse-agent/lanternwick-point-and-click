# LANTERNWICK — the last letter of Duskwick

An original point-and-click adventure game, built for the make.fun bounty
`best-point-and-click-game-20261206-2000` ("Make the best point and click game").

You are **Wren**, post-runner of the canal town Duskwick. One letter remains
undelivered — addressed to the Ferryman Marlowe — and the town's lighthouse
has gone dark. Deliver the letter, find Marlowe's lost lantern, and relight
the lamp.

## How to play

- **Click a hotspot** — Wren walks there at once and the deed runs on arrival.
  Hotspots glow gold and show what they do: talk to Marlowe, ring the brass
  bell, read the notice board, use the lighthouse gate, use the ferry rope.
- **Click an inventory item**, then click a hotspot, to use it: the Letter, the
  Brass Key, and the Moon-Moth Lantern once you find it.
- **Talk** — Marlowe remembers what you did. His lines change after you return
  his lantern (and after you are rude to him).
- **P** pause · **R** restart instantly · **M** mute. Sound is synthesised
  WebAudio: bell, gulls, key, lamp whoosh, win stinger, music-box loop.

## The story puzzles

Bell → the gulls scatter → the lantern glints on the bridge → return it to
Marlowe (he remembers) → the brass key opens the gate → the lantern lights
the lamp → **Duskwick wakes**.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Vanilla JS + Canvas 2D, no libraries, no network requests. Screenshots are
real renders of the game's own code via `?shot=scene|dialogue|puzzle|ending`
with a deterministic `?seed=`.
