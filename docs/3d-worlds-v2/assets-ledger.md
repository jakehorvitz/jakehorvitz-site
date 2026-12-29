# 3D worlds v2: asset ledger

Run date: 2026-11-30. Higgsfield budget: 150 credits, hard cap.

## Balance

| Point | Balance | Spent so far |
|---|---|---|
| Start | 240.75 | 0 |
| After phase 1 + first stills (first check) | 204.25 | 36.50 |
| After study-room regen + stage test clip | 199.25 | 41.50 |
| After all clips (end) | 151.25 | 89.50 |

Total drop in balance: **89.50 credits** (cap 150, 60.50 unused).

Itemised jobs below add up to **77.00**. The other **12.50** left the account between the start and the first balance check and is not explained by any job listed here: quotes were 2 per upscale and 1 per still, and the later balance checks matched their quotes exactly. The `transactions` tool returned a schema error on every call, so it could not be itemised. It is counted against the cap anyway. Possible causes: another session using the same account, or a charge for the seven rate-limited submissions.

## Phase 1: photos (8 credits)

| Output | Source | Method | Credits | Job id |
|---|---|---|---|---|
| `assets/img/music/red-bass.jpg` 2400x1600 | `assets/img/campaign/bass.jpg` 1086x724 | **Local Lanczos (ffmpeg).** Higgsfield upscale discarded: it changed his face (cheek moles removed, ear and nose reshaped, skin retouched). | 2 (discarded) | 2e2daa2d-5200-4592-996f-197d51dea0d6 |
| `assets/img/music/upright-bw.jpg` 1390x2000 | `photos-in/upright-bw.jpg` 360x518 | **Local Lanczos (ffmpeg).** Higgsfield upscale discarded: source is too small, the model invented eyes and teeth. Result is soft. | 2 (discarded) | 2816bf47-754f-4f52-8078-49cc95d97eeb |
| `assets/img/music/upright-stage.jpg` 976x2400 | `photos-in/upright-stage.png`, cropped to 634x1560 at x=22,y=10 (bassist only, saxophonist fully outside the crop) | Higgsfield `bytedance_image_upscale` 4k, kept. Face, suit, bass and curtain unchanged, only sharper. | 2 | 846e5ade-10a6-4bc7-ba85-7d0618a47f15 |
| `assets/img/music/drums.jpg` 2400x1798 | `photos-in/drums.png`, 1636x1226 after trimming the screenshot border | **Local Lanczos (ffmpeg).** Higgsfield upscale discarded: skin smoothed, necklace faded, features slightly reshaped. Only a 1.5x enlargement, so little is lost. | 2 (discarded) | e2562a0a-81c5-43bd-9ba5-d0db0b39af12 |
| `assets/img/music/guitar.jpg` 2400x1800 | Original `DSC00706.JPG` 4320x3240 exported from Photos by AppleScript (matched on date 2010-02-18 19:58) | Downscaled from the real original. No upscale needed, screenshot not used. | 0 | none |

## Phase 2: stills (17 credits)

Model `seedream_v4_5`, quality basic, 16:9, 2560x1440, 1 credit each. 13 first passes plus 4 regenerations.

| Scene | Job id | Note |
|---|---|---|
| stage | 0d2df45d-7c21-42cb-9d2f-e381dbb834fe | kept |
| agents | f601be2e-4bfd-4cd8-92d7-71c212698841 | discarded: letterbox bars, looked rendered |
| agents (regen) | d1d01736-755d-43e0-80a5-250a793f4c95 | kept |
| wall | 0577e6c2-37aa-420d-b157-a2c7c6ecc0f8 | discarded: looked like an archviz render |
| wall (regen) | 362105cf-3061-4ded-ad97-a3716c408a3d | kept |
| room-academic | 8f737701-31ba-49ed-bb9d-41cc9158e483 | discarded: dominant colour came out brown (hue 50), too close to wall and room-jarvis |
| room-academic (regen) | c7606e82-395c-4b2b-82d9-4aca2de876e4 | kept (hue 132) |
| room-jarvis | 2769f1f2-6d1e-4497-b4d9-28b95f86268d | kept |
| room-pipeline | 28797187-d9b1-4d51-bbbe-8b29807c3783 | kept |
| room-songsheet | d700e765-049f-4add-aa7d-8939de8ca1d9 | kept |
| room-vfx | d6de032f-6e8d-4726-a0e3-5ea508e6e562 | kept |
| room-claudex | 95fe5099-a1bd-4438-9775-15fc40445913 | discarded: looked rendered |
| room-claudex (regen) | 5183dc33-a038-43ce-a8d0-7c7d2e9e3e35 | kept |
| album | ce7549b8-afe6-4bee-8c7f-989ebb4399c3 | kept |
| how | fadbf25b-d6fb-4fd1-9e13-13b1d9649f39 | kept |
| campus | 110f2336-eb72-48cd-982c-0ae39d7adb5a | kept |
| contact | bcddc7b7-15b9-418f-a31b-429fc4fbd5f0 | kept |

Seven first-pass submissions were rejected by the 8-concurrent-job limit and resubmitted; the rejected ones created no jobs.

## Phase 3: video loops (52 credits)

Model `minimax_hailuo`, variant `minimax-2.3-fast`, 6 s, 768p (1364x768, 24 fps, no audio), start image = the kept still. 4 credits each, the cheapest image-to-video option quoted (others: Grok lite 5, Kling turbo / Kling 4 flash / Kling 3 std / Wan 2.6 7.5, Hailuo H3 max 12.5, Seedance 2.0 and Grok 22.5, Seedance 2.5 35). All 13 came back clean on the first try; no retries.

| Scene | Job id | Local processing |
|---|---|---|
| stage | b5e50768-dfa3-47db-b310-77328c188638 | full clip |
| agents | 3f4b092d-ffdc-4e39-9cbc-34ffd36a6187 | full clip |
| album | 9c3c34e4-bddd-4c71-bce1-41f056047b1c | full clip, gamma 0.85 |
| contact | c2dadfc9-b8a6-432b-b5f4-4d3078d5dc22 | full clip |
| room-vfx | 74fd3844-9e18-42ba-8b21-6a66ca63ba34 | full clip |
| room-jarvis | fb46c3fe-582c-4be8-9917-9fa7d5740d60 | full clip |
| room-songsheet | 62fc7b02-2533-4657-9c71-1637a3b48111 | full clip |
| room-academic | 9c1f1a6d-784b-40b5-841c-84dd75ff48f5 | first 100 frames only (push-in was strong) |
| room-pipeline | b6944b2c-ebd8-48c3-a930-2223234de258 | full clip |
| room-claudex | d99beacd-6894-4bf2-800f-627e29d1ab4d | full clip |
| how | a0657cdb-b691-454c-bbf6-744714874e0e | first 100 frames only, desaturated to true grey, gamma 0.62 |
| campus | 63f12eeb-101d-4c6f-8d4d-fd8178bee162 | cropped to the top-left 80% (a small boat drifted in at the bottom right near the end), gamma 1.35, saturation 0.85 |
| wall | 6fa3abdc-b762-4114-aa03-04f4c30e98e7 | full clip |

Every loop: forward then reversed (turn-around frames not doubled), H.264 high, 1280x720, yuv420p, 24 fps, no audio, faststart, CRF 22 (campus 24). Each `<scene>.jpg` is the first frame of its loop at 1920x1080.

The three grades (album, how, campus) exist because `how` is neutral grey, so the acceptance check compares lightness with both neighbours and needs a gap of 0.20 each side. Measured poster values (24x24 mean, same maths as `accept-v2.mjs`): album L 0.10, how L 0.33, campus L 0.57.

## Phase 4: real screenshots (0 credits)

| Output | Source |
|---|---|
| `assets/img/vfx/ui.jpg` 1600x1000 | `vfx-studio/research/compare/app/_ui.png` |
| `assets/img/vfx/thermal.jpg`, `ascii.jpg`, `quadtree.jpg` 1600x1200 | same folder, 832x624 originals enlarged with Lanczos. All show the app's built-in animated sample, not a real person. |
| `assets/img/songsheet/fretboard.jpg` 390x844 | `songsheet/workspace/test-artifacts/mobile-song-390.png`, an existing phone-width test screenshot with the fretboard panel open. Not enlarged. |
| `assets/img/claudex/` | not created, owner supplies it |

## Round 2 (feedback-2): files added or replaced in the site

Generation credits for the supplied images are recorded by the coordinator. This table lists only what landed in the site and any local processing.

| Site file | Source | Local processing |
|---|---|---|
| `assets/backdrops/agents.jpg` | `portfolio-v3-assets/backdrops/agents.jpg` | warm colour balance (+ saturation 1.15) so its dominant colour differs from the stage (measured H 32, S 0.24, L 0.21; the ungraded still read as grey next to the stage) |
| `assets/backdrops/agents.mp4`, `wall.mp4` | the two stills above | 6 s locked-off loops of the still (no motion). The page shows these rooms as stills only; the files exist because the pinned check requests `<scene>.mp4` for every room and counts a 404 as a missing local file |
| `assets/backdrops/wall.jpg` | `backdrops/wall.jpg` | none (old `wall.mp4` removed) |
| `assets/backdrops/album.jpg`, `album.mp4` | `backdrops/album.*` | gamma 0.65, saturation 1.1, so the album poster sits 0.2 lightness below the grey `how` room (measured L 0.116 vs 0.326) |
| `assets/backdrops/contact.jpg`, `contact.mp4` | `backdrops/contact.*` | none |
| `assets/img/claudex/app.jpg` | `img/claudex-braid.jpg` | none (illustration, labelled as one) |
| `assets/img/campus/event.jpg` | `img/campus-event.jpg` | scaled to 1800 px wide (generated stand-in, labelled "Illustration") |
| `assets/img/songsheet/fretboard-wide.jpg` | `songsheet/fretboard-wide.jpg` | scaled to 2400 px wide |
| `assets/img/music/cut/*.webp` | `cutouts/*.webp` | none; edges feathered and graded in CSS |
| `assets/img/pipeline/gates-light.png` | `assets/img/pipeline/gates.png` | luminance key of the flat dark ground to transparency |
| `assets/img/vfx/loops/*` | `~/projects/_scratch/vfx-loops/out/` (final set) | none |

Measured poster colours after grading (24x24 mean, the pinned check's maths), stage to contact: H 313 / 32 / 205 / 133 / 26 / 204 / 31 / 270 / 211 / 357 / grey L 0.33 / 196 / 354. Every neighbour pair passes.
