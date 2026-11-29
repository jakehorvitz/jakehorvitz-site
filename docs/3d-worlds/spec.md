# jakehorvitz.com: 3D worlds rebuild (spec)

Rebuild the one-page portfolio as a scroll-driven fly-through of 3D worlds, in the structure of Dominik Fojcik's portfolio reel (https://www.instagram.com/p/DfmUw6fh7Tb/, frames in `refs/fojcik-reference.jpg`). Same projects, same copy, new delivery. Built on branch `codex/3d-worlds`; the live site (`main`, Netlify manual deploy) is not touched or deployed by this work.

## What the reference does (the structure to match, in this order)
1. **Loader:** black screen, small "LOADING" label with a thin progress bar.
2. **Hero:** name small at left, a large portrait dissolving into a pixel/grid field on a dark grid background.
3. **Selected work, floating screens:** light background; project screens fly past as curved, tilted panels with lens distortion while a "Selected work" list sits at left.
4. **Gallery room:** the camera enters a dark 3D room where projects hang as large lit screens on the walls.
5. **Fly-through worlds:** the camera travels through distinct 3D environments, each with its own colour and light, with short blocks of mono text pinned beside them.
6. **Finale:** a saturated red world with centred "Let's talk about your next project" and contact links.

Transitions between worlds are continuous camera moves driven by scroll, never hard cuts or page jumps.

## How that maps to Jake's content
Keep every project, agent, section and sentence that is on the site at base commit `1fc8251`. Do not invent projects, numbers, screenshots, quotes or claims. Copy may be shortened to fit a panel only by cutting, never by rewriting; the full original text stays reachable in the project detail.

| Scene | Content (from the current site) |
|---|---|
| 0 Loader | "LOADING" + progress, real asset progress |
| 1 Hero | readout line, headline "I build the tools you need and run the operations behind them.", tagline, the three CTAs. A real portrait of Jake from `assets/img` treated as a particle/grid field; if no suitable portrait exists, use the agent portraits, never a generated face |
| 2 Agents | "Three agents. They draft, I send." Bartok, JARVIS, The Philosopher as three large screens, each with portrait, role line and blurb |
| 3 Selected work | all 11 projects as curved floating screens using their real screenshots, with a list at the side: Academic Master, Invisible Portal, Album Particles, Songsheet, JARVIS, Horvitz Pipeline, Pi-kadelic Brain, Shavit Rootman, Michael's Jarvis, Zero-Knowledge Client Intake, Campaign Analytics |
| 4 Gallery room | the same projects hung in a dark room; selecting one opens its detail (full original copy, carousel images, links) |
| 5 Worlds | three environments: the Sunset Strip break and album "Corrections and Reflections"; "How" (the four process points); "Now" |
| 6 Finale | "Building something in music, entertainment, or AI? Email me." with the existing mailto, GitHub and LinkedIn links, in a saturated single-colour world |

## Look
Follow `PRODUCT.md`: operator, kinetic, unsentimental; "control room, stage light, ledger". Keep the current fonts (Archivo, Martian Mono) and its anti-references (no purple-gradient AI look, no glass cards, no terminal cosplay, no fabricated output). Each world gets one dominant colour and one strong light. This must read as Jake's own site built with the reference's structure, not a copy of Fojcik's art, portrait, type or scenes.

## Build rules
- Static site, no build step, no backend: plain HTML/CSS/ES modules as today. three.js from the already-vendored `assets/vendor/three.module.min.js`; any other library must be vendored locally. Worlds are procedural geometry and shaders plus existing images; no external 3D asset downloads.
- Scroll drives a single camera along a path; `window.__site.scene` reports the current scene index. Keyboard works throughout: Tab reaches every project, Enter opens its detail, Escape closes, focus returns.
- All real text is DOM text (selectable, readable by screen readers), positioned over or beside the canvas. No text baked only into WebGL.
- `prefers-reduced-motion`: no camera travel; a static, fully readable page with every section and project, crossfades only.
- No WebGL: same static fallback, no blank page.
- Phone (390 px wide): no horizontal scroll, everything reachable, lighter effects allowed.
- WCAG 2.1 AA contrast for body text. Laptop target: smooth on an M-series MacBook; first interactive under 4 s on a local server.
- Preserve existing `<head>` SEO/Open Graph/JSON-LD tags and the `CNAME`.
- The previous page is kept at `archive/2026-11-stage/` so nothing is lost.

## Test contract (used by the pinned acceptance check)
```
window.__site = {
  ready: boolean,            // true when the loader has finished
  scene: number,             // current scene index, 0-based
  scenes: string[],          // ordered names, at least 6
  reducedMotion: boolean,
  webgl: boolean
}
[data-loader]                // the loader element; removed or hidden once ready
canvas#world                 // the WebGL canvas
[data-project="<slug>"]      // one focusable control per project (11), visible text includes the title
[data-project-detail]        // the open detail panel, contains the project title
[data-scene="<name>"]        // each scene's DOM text block
```

## Acceptance
Pinned command: `./scripts/accept-3d.sh` (serves the repo root statically and runs `scripts/accept-3d.mjs` in headless Chromium). Must exit 0. The worker may not edit either file.

Checked by hand afterwards, not by the script: how it looks next to the reference, real-GPU smoothness, Safari, and the copy audit against the base commit.

## Out of scope
Deploying, DNS, Netlify settings, new projects or copy, a CMS, the Hand Lab or the fight-scene video (they can be linked later as a separate approved change).
