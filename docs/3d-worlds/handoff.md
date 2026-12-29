# 3D worlds implementation handoff

Status: **incomplete — browser/E2E and visual verification are blocked by the sandbox.**

The implementation patch is in this worktree. It has not been committed, pushed, deployed, or connected to an external service. The live site is untouched. User-facing entrypoint: `/index.html`, served from the repository root. The reference used is `refs/fojcik-reference.jpg`; scope follows `spec.md`, `grill.md`, `approval.md`, and `../../PRODUCT.md`.

## Implemented

- An asset-progress loader, the real campaign portrait as a grid of particles, three portrait screens, bowed project panels, a traversable gallery, Sunset Strip/album, How, Now, and a red finale. Eight named content scenes follow one scroll-driven Three.js camera path. Graphics render only when scroll or layout changes.
- All 11 projects open the original full copy, screenshots, captions, diagrams, and links in a native modal. Selected-work links, gallery controls, and raycast screen selection use the same project source. Escape, the close button, and the backdrop close the modal and return focus. Carousel buttons, dots, arrow/Home/End keys, touch swipes, boundary disabled states, and the selected image survive closing/reopening a detail.
- The original agent/system information stays reachable through the Agent FaceTime disclosure. Album links, process points, role, contact links, and original bass-break text remain. The bass has keyboard/pointer fret controls and opt-in local audio, with no network audio dependency.
- Reduced motion and unavailable/lost WebGL expose the complete static page with DOM imagery. Module/startup failure exposes the static page after 3.8 seconds. Missing image handling leaves descriptions and alt text readable. Phone layouts use lighter geometry and keep project imagery in the DOM.
- Original SEO metadata, JSON-LD, title, and CNAME are preserved. The prior page is at `archive/2026-11-stage/index.html`; a relative base URL keeps its original, unchanged JS, CSS, and assets usable.

These are implemented behaviors, **not claims of browser verification**.

## Files changed

- Modified: `index.html`.
- Added: `worlds.css`, `js/worlds.js`, `js/world-renderer.js`.
- Added: `archive/2026-11-stage/index.html`.
- Added: `scripts/audit-3d-source.py` (offline content/integrity audit, not E2E).
- Added: this handoff and `docs/3d-worlds/evidence/` logs/reports.

The approved spec, grill, approval, PRODUCT, CNAME, existing assets/modules/styles, and both pinned acceptance scripts were not edited.

## Environment and data

Darwin arm64; Node v26.13.1; Python 3.14.7; playwright-core 1.65.1 from `/Users/jakehorvitz/projects/hand-lab/node_modules`. The expected browser is the locally installed `chromium_headless_shell-1255` for macOS arm64. The sandbox has no network access and denies local server binding and Chromium Mach bootstrap registration.

The application uses the checked-in content/images from base `1fc8251`; existing fixture/staging labels remain. No backend or live records are involved. A browser test would use fresh contexts and this static fixture content. No production-data flow was tested or modified.

## Commands and outcomes

| Command | Exit | Result / evidence |
|---|---:|---|
| `PLAYWRIGHT_CORE_DIR=/Users/jakehorvitz/projects/hand-lab/node_modules ./scripts/accept-3d.sh` | 1 | Attempted twice, including after the main implementation. Both stopped before any application workflow. `evidence/acceptance.log` records the final attempt. |
| Pinned harness's `python3 -m http.server 4321 --bind 127.0.0.1` subprocess | 1 | `PermissionError: [Errno 1] Operation not permitted`; `evidence/static-server.log`. |
| Same Chromium launch/SwiftShader arguments as the harness, standalone diagnostic | 1 | `bootstrap_check_in ... Permission denied (1100)`, followed by SIGTRAP; `evidence/browser-launch.log`. No alternative launch route or privilege escalation was attempted. |
| `python3 scripts/audit-3d-source.py` | 0 | 16/16 source checks; `evidence/source-audit.log`, `evidence/content-audit.json`. |
| `node --check js/worlds.js` | 0 | Syntax only; `evidence/worlds-syntax.log`. |
| `node --check js/world-renderer.js` | 0 | Syntax only; `evidence/renderer-syntax.log`. |
| `git diff --check` | 0 | Whitespace check; `evidence/diff-check.log`. |

The source audit checks every original content text node and link against `1fc8251`, local asset paths, fragment targets, unique IDs, all 11 controls, scene order, archive preservation, SEO/JSON-LD/title/CNAME, and pinned SHA-256 values. Only the superseded tuner loader is excluded from content comparison; its original text remains in the archive. These checks cannot prove visual or interactive correctness.

## Required verification outside this sandbox

No browser workflow reached the app here, and no browser screenshots were produced. The coordinator must rerun the exact pinned acceptance command outside the sandbox. Beyond the pinned suite, exercise:

1. `/`: real asset progress on first and warm-cache load; first interactive under 4 seconds; all scenes in both scroll directions and smooth section navigation; reference comparison of portrait grid, floating screens, dark gallery, distinct worlds, red finale.
2. Every project from the work list and gallery, including actual screen picking: correct title/copy/images; close button, Escape, backdrop, focus trap and focus return; scroll position preserved; direct `#p-<slug>` entry.
3. Every carousel's previous/next, each dot, keyboard arrows/Home/End, touch swipe, first/last disabled states, and selected-image persistence after closing/reopening and switching projects.
4. Agent FaceTime disclosure; every internal anchor; album/project/contact link destinations without sending mail or contacting services; bass open-string buttons, pointer frets/strum, keyboard frets, mute, audio unsupported/denied handling.
5. 390px phone and desktop/phone resize: no horizontal overflow, all copy/controls reachable. Fresh reduced-motion and WebGL-disabled contexts; runtime context loss; missing-image and stalled-module fallback. Confirm a stationary reduced-motion page and accessible text/focus/contrast.
6. Real M-series GPU smoothness and Safari. The pinned headless suite does not establish these, carousel persistence, bass audio, or the complete visible-control audit.

Font limitation: the base loaded Archivo and Martian Mono from Google Fonts; no local binaries were available. The new stylesheet keeps those family names through `local()` and uses system fallbacks, without remote requests. Exact font rendering requires local availability or vendoring the approved font files before visual sign-off. Contrast, rendered layout, reference fidelity, GPU performance, Safari behavior, and browser E2E remain unverified. This handoff must not be treated as ready to release.
