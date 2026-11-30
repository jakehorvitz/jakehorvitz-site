# Rooms v2 implementation handoff

**Status: INCOMPLETE — candidate implemented; required E2E and visual verification remain blocked.**

The patch is in this worktree. No commits, pushes, deploys, service calls, or changes to the approved spec, approval, or pinned acceptance files were made. The approved SHA-256 checks pass. The implementation starts from the v1 `index.html`, `worlds.css`, `js/worlds.js`, and `js/world-renderer.js`; their archived versions retain the original content and behavior, with relative asset paths adjusted for the archive location.

## Built

- The 14-name scene contract: loader, stage, agents, wall, six project rooms, album, process, campus, contact. The loading overlay measures real initial image completion, with a fail-open static reading mode.
- All 13 supplied backdrop stills and loops. WebGL enhancement shares a continuous camera path, doorway light, backdrop zoom and crossfades. Videos are attached only after capability checks; only the current and next room are first requested. Previous clips pause and remain cached. Phones under 700px, reduced motion, and no WebGL use stills without video sources.
- Full-color `assets/img/music/red-bass.jpg` opening; no portrait particles. A new red four-string Three.js bass responds to the preserved local Web Audio instrument, note/frequency readout, neck fretting, open-string buttons, and opt-in sound.
- Bartok, JARVIS, and the Philosopher arrive at separate scroll thresholds in gold, cyan, and lilac. Static/mobile reading layouts keep all three readable. Agent FaceTime details and original device screenshots remain available.
- Thirteen wall controls with focus/hover previews. Opening a detail moves that project's actual screen from the side into the native modal through a position/scale/rotation animation. Six room buttons share those same canonical details. Escape, Close, outside click, and focus restoration are implemented.
- The original galleries, their previous/next and numbered controls, arrow/Home/End keys, swipe handling, slide counts, and disabled end buttons are retained. The article stays intact across modal open/close, preserving its selected slide during a visit. Sound is opt-in per visit; no persistent user data is introduced.
- Six project rooms. VFX includes the four supplied app images in its full detail. Claudex references only `assets/img/claudex/app.jpg`; that missing file was not fabricated. Songsheet includes the approved sentence and the 390×844 fretboard image, capped at its natural width and displayed without distortion or enlargement.
- Album cover, four original tracks and credits, both listening links, and the four supplied music photos. The opening paragraph now says “Thirteen projects”; other original paragraphs are retained except the approved removals. Sunset Strip requests and the teaching-myself paragraph are removed from the current entrypoint.
- Campus photo wall reads `assets/img/campus/photos.json`, shipped as `[]`. Empty means no photo nodes or stand-in people. Invalid/unavailable manifests leave the text intact and produce an accessible status. Entries can be local filenames or objects such as `{"src":"example.jpg","alt":"Actual photo description"}`; only image paths within `assets/img/campus/` are accepted.
- Contact text and mailto/LinkedIn/GitHub links, fonts, SEO metadata, JSON-LD, and CNAME are preserved.

## Files changed

- `index.html`
- `worlds.css`
- `js/worlds.js`
- `js/world-renderer.js`
- `archive/2026-11-worlds-v1/index.html`
- `archive/2026-11-worlds-v1/worlds.css`
- `archive/2026-11-worlds-v1/js/worlds.js`
- `archive/2026-11-worlds-v1/js/world-renderer.js`
- `assets/img/campus/photos.json`
- This handoff and the reproducible source/media audits and logs in `docs/3d-worlds-v2/evidence/`.

## Checks and environment

Actual entrypoint: `/index.html` in this worktree. Static fixture data consists of the supplied local screenshots and photos, original authored diagrams, and the empty campus manifest. No production data was written or used for destructive testing.

Environment: macOS 26.5 arm64, Python 3.14.7, Node v26.13.1. Pillow and lxml were available for read-only source/media inspection; ffprobe was available locally. No dependencies were installed and no browser restrictions were bypassed.

| Command | Exit | Evidence |
|---|---:|---|
| `node --input-type=module --check < js/worlds.js` | 0 | `evidence/worlds-syntax.log` |
| `node --input-type=module --check < js/world-renderer.js` | 0 | `evidence/renderer-syntax.log` |
| `node --input-type=module --check < archive/2026-11-worlds-v1/js/worlds.js` | 0 | `evidence/archive-worlds-syntax.log` |
| `node --input-type=module --check < archive/2026-11-worlds-v1/js/world-renderer.js` | 0 | `evidence/archive-renderer-syntax.log` |
| `git diff --check` | 0 | `evidence/diff-check.log` |
| `shasum -a 256 -c docs/3d-worlds-v2/approved-hashes.txt` | 0 | `evidence/pinned-hashes.log` |
| `git diff --exit-code -- docs/3d-worlds-v2/spec.md docs/3d-worlds-v2/grill.md docs/3d-worlds-v2/approval.md scripts/accept-v2.sh scripts/accept-v2.mjs CNAME` | 0 | `evidence/protected-files.log` |
| `python3 docs/3d-worlds-v2/evidence/source-audit.py` | 0 | `evidence/source-audit.json` |
| `python3 docs/3d-worlds-v2/evidence/media-audit.py` | 0 | `evidence/backdrop-media.json` |
| `./scripts/accept-v2.sh` | **1** | `evidence/acceptance.log`, `evidence/acceptance-server.log` |

`evidence/checks.json` records command lines, exit codes and evidence paths. The source audit checks structural HTML nesting, unique IDs, scene order, project/room wiring, retained paragraph text, exact head metadata/JSON-LD preservation, local references, removed content, the empty campus wall, image dimensions, backdrop sizes, and pinned hashes. All five music images meet the 2000px long-side requirement. All 13 posters decode; all 13 clips probe as H.264 and all 26 backdrop files are below 3 MB. These are source and asset checks, **not E2E success**.

The acceptance attempt could not start the app: Python's local server bind failed with `PermissionError: [Errno 1] Operation not permitted`. The harness then exited because `playwright-core` is unavailable. **No Chromium page, user-facing UI workflow, screenshot, video playback, contrast sample, first-interactive measurement, or responsive browser test ran.** The pinned harness was left unchanged.

## Known gaps before acceptance

1. **Claudex asset dependency:** the coordinator must add `assets/img/claudex/app.jpg`. Until then its room/detail remain readable with an image-unavailable state, but network/image acceptance cannot pass.
2. **Opening path discrepancy:** the brief explicitly requires the supplied upscaled `assets/img/music/red-bass.jpg`, which is what the implementation uses. The pinned check still recognizes only `/campaign\/bass/`. Its opening-photo assertion will fail even when the correct supplied image is visible. No hidden duplicate image or URL trick was added. This needs a coordinator resolution that respects the approval boundary.
3. **Pipeline screenshot absent:** v1 has an authored ten-gate diagram, with no real Pipeline screenshot anywhere among the supplied assets. The room and wall preserve that diagram. The pinned room check requires a loaded screenshot image in every project room; Pipeline has none and will fail that assertion. A real screenshot or an approved contract resolution remains necessary; no screenshot was invented.
4. **Supplied loop length:** the coordinator's forward/reverse loops are 8.25 or 11.67 seconds, while the spec describes 4–6 seconds. Existing supplied media was preserved; durations are recorded in `evidence/backdrop-media.json`. Browser playback and loop seams remain unverified.

## Most likely visual problems

- The red 3D bass's scale, placement above the stage photo, note response, and clearance from its DOM neck controls need a real viewport check.
- The doorway passage and backdrop zoom/crossfade may feel too much like layered images; actual depth, continuity and frame pacing need visual review.
- All 13 wall selections need their screen movement inspected. The flight's starting rectangle and modal reflow have only been reviewed in code, including the phone layout where it becomes a direct detail opening.
- Long agent copy and the Agent FaceTime disclosure may exceed a short desktop viewport. Opening that disclosure should be checked for reachability and layout movement.
- The album's compact desktop photo arrangement, intrinsic photo proportions, and the soft source of the black-and-white upright photo need inspection. The phone fretboard must be checked at 390px for natural proportions and legibility.
- Opaque text grounds are used for contrast, but their coverage over bright backdrops and the overall balance of color versus dark text areas need Jake's visual judgement.

## Required coordinator verification

Run the unchanged `./scripts/accept-v2.sh` with the coordinator's local Playwright/browser environment after resolving the asset/contract gaps. The harness covers the primary desktop wall/detail flows, room buttons, scene order, agent arrivals, backdrop metadata, album content, contrast, phone reachability, reduced motion and no WebGL.

The manual audit must additionally exercise the exact `/` entrypoint: all navigation and hero/agent anchors; all 13 wall selections by click and keyboard; all six room buttons; modal Close/Escape/outside-click/focus return; every gallery's arrows/dots/Home/End/swipe, disabled ends, and reopen state; bass sound on/off and note/fret controls, including unavailable audio; Agent FaceTime disclosure and device scrolling; the empty, populated, malformed-manifest and missing-image paths using fresh local fixture files; contact/listening links; 390px, short desktop and wide layouts; preference changes, context loss and video fallback. Restore the empty campus manifest after seeded checks. No such browser/manual audit is claimed here. Real-GPU smoothness, Safari, a real phone, and Jake's room-by-room design approval remain outstanding.
