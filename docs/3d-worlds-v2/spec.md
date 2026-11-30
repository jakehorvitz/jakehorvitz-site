# jakehorvitz.com: rooms rebuild (3D worlds v2 spec)

Second pass on the 3D-worlds portfolio, from Jake's walkthrough of the candidate on 2026-11-30 (his words are in `grill.md`). The idea in one line, his: "each project is a different room. I'm inviting you into my room."

Built on a new branch from `codex/3d-worlds` (`7d6c4ec`). The live site (`main`, Netlify manual deploy) is not touched or deployed by this work.

- **Customer:** people Jake sends the link to: music, entertainment and AI people deciding whether to work with him.
- **Offer:** scroll through his rooms, see real work in each, email him at the end.
- **Not in this build:** deploy, DNS, Netlify settings, a CMS, analytics.

## What changes from the current candidate

| Jake said | Change |
|---|---|
| "it's like my face. Can we make it my guitar shit… and make it colorful" | The opening is no longer the face-particle portrait. It is Jake on stage with the red bass (`assets/img/campaign/bass.jpg`, upscaled), in full colour, with the playable 3D bass in front of it. |
| "the background, that's where I want Higgsfield to be because right now it just looks like shitty blender stuff" | Every room's backdrop is a photoreal Higgsfield-made environment, most as short looping video, replacing the procedural geometry rooms. |
| "3 agents… each pop up" | In the agents room Bartok, JARVIS and the Philosopher each pop up in turn as you scroll, one at a time, each in its own colour. |
| "you can select one of them… boom, from the side it pops up, comes in front" | On the selected-work wall, picking a project swings its screen in from the side to the front of the view, where it becomes the open detail. |
| "This needs to be a different scene, completely" | The dark gallery room is removed. In its place are six project rooms. |
| "let's update this too… that whole portal of hand animations" | New work added: VFX Studio and Claudex. Songsheet is updated with the fretboard. |
| "take out this thing where it's like Horvitz tonight, with the Sunset Strip. It gets too weird." | The "JAKE HORVITZ LIVE TONIGHT" marquee and the Sunset Strip scene are removed, with their images. |
| "I taught myself to code… it's just a little cluttered… unnecessary" | That paragraph is cut. |
| "maybe we make a cool corrections and reflections room" | The album gets its own room, with his music photos. |
| "one person, Claude Code and a pipeline… Cool, I like this" | Kept as is, in its own room. |
| "campus… UCSB Tokin' Jew. We need some photos there" | A campus room with a photo wall. See open items: no campus photos have been supplied yet. |
| "This final room should be really cool" | The contact finale is rebuilt as the biggest room. |
| "more colors, more different, more realistic" | Every room has its own saturated palette and its own photoreal backdrop. No two rooms share a look. |

## Rooms, in scroll order

`window.__site.scenes` lists these names in this order.

| # | Scene name | What is in it |
|---|---|---|
| 0 | `loader` | "LOADING" and real asset progress, as now |
| 1 | `stage` | Opening. The red-bass stage photo large and in colour, the playable 3D bass, name, the headline "I build the tools you need and run the operations behind them.", the three buttons. No portrait-particle face. |
| 2 | `agents` | "Three agents. They draft, I send." The three agents pop up one after another. Existing copy and portraits. |
| 3 | `wall` | "Selected work": all 13 projects listed at the side with their screens. Picking one brings its screen from the side to the front and opens its detail. |
| 4 | `room-academic` | Academic Master |
| 5 | `room-jarvis` | JARVIS |
| 6 | `room-pipeline` | Horvitz Pipeline |
| 7 | `room-songsheet` | Songsheet, with the fretboard |
| 8 | `room-vfx` | VFX Studio (new) |
| 9 | `room-claudex` | Claudex (new) |
| 10 | `album` | Corrections and Reflections: cover, the four tracks, listening links, and his music photos |
| 11 | `how` | "One person, Claude Code, and a pipeline that does not let me skip steps." with the four process points |
| 12 | `campus` | Now: Campus Ambassador, UCSB Tokin' Jew, with a photo wall |
| 13 | `contact` | "Building something in music, entertainment, or AI? Email me." with mail, LinkedIn and GitHub |

The seven projects without their own room stay on the wall only: Invisible Portal, Album Particles, Pi-kadelic Brain, Shavit Rootman, Michael's Jarvis, Zero-Knowledge Client Intake, Campaign Analytics.

A project room shows that project's real screenshots large, its title and one-line description as text beside them, and a button that opens the same full detail the wall opens. Travel between rooms is a continuous scroll-driven move through a doorway, never a hard cut.

## Content rules

Keep every project, agent and sentence from the current candidate except the two removals above. Do not invent projects, numbers, quotes, screenshots or claims. The only new copy is below, and it ships only as Jake approves it here.

**VFX Studio** (new project, wall and room):
> A browser studio of 80 live camera effects driven by hand tracking, face tracking and sound, with built-in music and recording. Built from a shot-by-shot study of 153 reels by one TouchDesigner artist.

Screens: real screenshots taken from the app in `~/projects/vfx-studio`, supplied by the coordinator in `assets/img/vfx/` before the build starts.

**Claudex** (new project, wall and room):
> The desktop app I run everything from: my customised build of T3 Code, where Claude, Codex and Gemini agents share threads, schedules and worktrees.

Screens: real screenshots of the app with nothing private on screen, supplied by the coordinator in `assets/img/claudex/` before the build starts.

**Songsheet** (one sentence added to the existing description):
> Now with a fretboard view that shows the fingering for every part across the whole 28-page book.

Screens: one real fretboard screenshot added, supplied in `assets/img/songsheet/`.

**Opening line.** "Ten projects, all built solo." becomes "Thirteen projects, all built solo." The rest of that paragraph is unchanged.

## Photos

Jake supplied four music photos on 2026-11-30 (`docs/3d-worlds-v2/photos-in/`) and named the red-bass stage photo already on the site. "Make them all super high quality."

- Each is upscaled and cleaned to at least 2000 px on the long side by the coordinator before the build, and placed in `assets/img/music/`. Upscaling may sharpen and denoise. It may not change his face, the instrument or the setting.
- The guitar photo arrived as a screenshot of the Photos app; the coordinator exports the original from Photos if it can be reached, otherwise crops the screenshot.
- The suit-and-upright-bass stage photo is cropped to Jake alone. The other musician in it is not shown.
- Red-bass stage photo: opening. The other four: album room.

## Backdrops (Higgsfield)

Budget Jake approved: video loops, up to 150 credits in total, including upscales and retries.

- One backdrop per room from scene 1 to scene 13. As many as the budget allows are 4 to 6 second looping videos, hero rooms first (stage, agents, album, contact, then the six project rooms); the rest are stills. The coordinator generates them before the build and places them in `assets/backdrops/<scene>.mp4` and `assets/backdrops/<scene>.jpg` (the poster and still).
- They are environments only: rooms, stages, light, materials. No people, no faces, no text, no logos, no fake screens or fake screenshots. Real work is shown only through real screenshots laid over the backdrop.
- Each room has one dominant colour and no two neighbouring rooms share one.
- Video is muted, looping, inline, with its poster shown first. Each file is at most 3 MB. Phones (under 700 px wide), reduced-motion users and no-WebGL users get the still, and the video file is not requested.
- If Higgsfield output for a room is not good enough, that room ships with its best still. The build never falls back to the old procedural room look.

## Look

`PRODUCT.md` still holds for type and tone (Archivo, Martian Mono; no glass cards, no terminal cosplay, no fabricated output). Its "one dominant colour and one strong light" rule now applies per room, and the site as a whole is colourful. Depth comes from the backdrop, parallax between backdrop, screens and text, and light that follows scroll.

## Build rules (unchanged from v1 unless stated)

- Static site, no build step, no backend. three.js from `assets/vendor/`. No network requests to other origins.
- Scroll drives one camera path. `window.__site.scene` is the current scene index.
- All real text is DOM text. Keyboard works throughout: Tab reaches every project and every room's button, Enter opens the detail, Escape closes it and focus returns.
- `prefers-reduced-motion` and no-WebGL: a static, fully readable page with every room's content, its still backdrop, and crossfades only.
- Phone (390 px wide): no sideways scroll, everything reachable.
- WCAG 2.1 AA contrast for body text over every backdrop (use a scrim behind text where needed).
- First interactive under 4 s on a local server. Backdrop videos load lazily, only for the current room and the next.
- `<head>` SEO, Open Graph, JSON-LD and `CNAME` are preserved. The v1 page is kept at `archive/2026-11-worlds-v1/`.

## Test contract

```
window.__site = { ready, scene, scenes, reducedMotion, webgl }   // as v1; scenes has the 14 names above
[data-loader]                     // hidden once ready
canvas#world
[data-scene="<name>"]             // each room's DOM text block
[data-agent="bartok|jarvis|philosopher"]   // gains class "is-in" when it has popped up
[data-project="<slug>"]           // 13 focusable controls on the wall; slugs include "vfx" and "claudex"
[data-project-screen="<slug>"]    // that project's screen on the wall; gains class "is-front" when brought forward
[data-project-detail]             // the open detail, contains the project title
[data-room="<slug>"]              // 6 project rooms: academic, jarvis, pipeline, songsheet, vfx, claudex
[data-room-open="<slug>"]         // the button in a room that opens the detail
[data-backdrop="<scene>"]         // each room's backdrop element (video or img), scenes 1 to 13
[data-photo]                      // photos in the album and campus rooms
```

## Acceptance

Pinned command: `./scripts/accept-v2.sh`. It serves the repo root statically and runs `scripts/accept-v2.mjs` in headless Chromium, and must exit 0. The worker may not edit either file. It checks:

1. Loader finishes; `scenes` equals the 14 names in order; scrolling from top to bottom visits every scene index in order.
2. Removed things are gone: no "LIVE TONIGHT", no "I taught myself to code to solve my own problems", no request for `assets/img/strip/` files, no `headshot` image in the opening.
3. Opening shows the red-bass photo and the headline; the opening paragraph says "Thirteen projects".
4. Agents: at the start of the agents room none of the three has `is-in`; scrolling through it adds `is-in` to them one at a time in order.
5. Wall: 13 projects. Activating one (click and keyboard) gives its screen `is-front`, its centre moves from the side to within the middle third of the window, the detail opens with the right title, and Escape closes it and returns focus. Checked for three projects including `vfx` and `claudex`.
6. Six project rooms exist in order, each with at least one real screenshot image that loads, its title, and a button that opens the right detail.
7. Every scene 1 to 13 has a backdrop that loads from `assets/backdrops/`; videos are muted, loop, play inline and have a poster; no backdrop file is over 3 MB; no two neighbouring rooms have the same dominant colour (sampled from the posters).
8. Album room: cover, four tracks, both listening links, and at least four photos, each at least 2000 px on its long side.
9. Campus room and contact room: their text and links are present; the mailto, LinkedIn and GitHub links are unchanged.
10. Reduced motion: every room's text is readable, no video plays, no camera travel. No WebGL: same, no blank page.
11. Phone, 390 px: no sideways scroll, all 13 projects reachable, no `.mp4` requested.
12. Every request is same-origin; no console errors; first interactive under 4 s.
13. Text contrast is at least 4.5:1 for each room's body text against the pixels behind it.

### What this check does not prove

- Whether the rooms look good, colourful and real is Jake's judgement. The coordinator screenshots every room and the side-to-front animation and shows them to him.
- Real-GPU smoothness, Safari and a real phone are checked by hand.
- The copy audit against `7d6c4ec` (nothing changed except what this spec lists) is done by the coordinator.

## Open items (do not block the build)

- **Campus photos.** None supplied yet. The campus room is built with a photo wall that reads `assets/img/campus/`; until Jake sends photos it ships with its backdrop and text only, and no stand-in pictures of people.
- **VFX Studio** is mid-rebuild. Its screenshots are taken when its rebuild passes; until then its room uses screenshots of the current app.
