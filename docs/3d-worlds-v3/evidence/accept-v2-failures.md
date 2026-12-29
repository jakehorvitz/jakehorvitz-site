# Pinned accept-v2 against the round-3 build

Run once, unedited (`scripts/accept-v2.sh`, hashes match `docs/3d-worlds-v2/approved-hashes.txt`). Log: `accept-v2-pinned.log`. Result: `ACCEPT V2 FAIL (17/78)`.

Every failure traces to a room the owner asked to remove (notes 2, 4, 5: `room-jarvis`, `how`, `campus`):

| Failing check | Cause |
|---|---|
| 1 scenes equals the 14 names in order | 11 scenes now; the three removed names are missing. |
| 1 scrolling top to bottom visits every scene index in order | Visits 0-10 in order; the pinned check expects to end at 13. |
| 6 six project rooms exist in order | Five rooms; `jarvis` removed. |
| 6 room jarvis | `[data-room="jarvis"]` removed. |
| 7 every scene 1-13 has a [data-backdrop] | `room-jarvis`, `how`, `campus` backdrops missing (rooms removed). |
| 7 every backdrop poster/still loads from assets/backdrops/ | Same three missing; this check also requires all present. |
| 7 videos are muted, loop, playsinline and have a poster | Same: requires all present. |
| 7 no backdrop file over 3 MB | Same: requires all present. |
| 7 neighbouring rooms differ in dominant colour | "posters not sampled": three null entries from the removed rooms. With the new neighbours the rule passes in accept-v3. |
| 9 campus room text present | Campus room removed (note 5). |
| 13 body text contrast in every room | `room-jarvis:missing`, then the pinned scene indices are shifted by the removed room, so it scrolls to the wrong place for pipeline, songsheet, vfx, claudex and album ("no-visible-text"). No ratio below 4.5 was reported; accept-v3 measures 25 elements, all >= 4.5:1. |
| 10 reduced motion: every room's text is present | `room-jarvis,how,campus` missing. |
| 10 reduced motion: every room's text is readable | Fails only because the same three are missing (its hidden list is empty). |
| 10 reduced motion: still backdrops for all 13 rooms | 10 stills, one per remaining room. |
| 10 no WebGL: every room's text is present | Same three missing. |
| 10 no WebGL: every room's text is readable | Same: hidden list empty, fails on the missing three. |
| 10 no WebGL: still backdrops for all 13 rooms | 10 stills. |

Note on "3 opening shows the red-bass photo": it passes in v2, but in particle mode it passes for the wrong reason. The v2 check measures the `<img>` box and ignores paint, and the `<img>` is kept transparent under the particle canvas. accept-v3 replaces it with a paint-aware check (visible `<img>` or live particle canvas sampled from the photo) plus a correlation test between the rendered field and the photo.
