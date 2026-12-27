# THE LAST WICK
**A World Drawn in Light** · A Diwali drawing and physics puzzle

[**Play online**](https://pratyaksha-prasad.github.io/THE-LAST-WICK/) · [**Install for offline play**](#install-navigate-and-exit) · [How to play](#gameplay-mechanics-and-controls) · [Screenshots](#screenshots-and-campaign) · [Run locally](#installation-setup-and-execution) · [Architecture](#system-architecture)

One flame. Six colours. Twenty-four lamps to light before the city can celebrate Diwali. Draw bridges, ride currents and shelter Flicker from the monsoon. At the end, download a Rangoli made from the paths you drew.

**Play on the [game website](https://pratyaksha-prasad.github.io/THE-LAST-WICK/) or choose Install game on the title screen.** No account is required.

**Festival** — Diwali, the Festival of Lights<br>
**Solo developer** — Pratyaksha Prasad, IIT Patna<br>
**Platform** — Desktop and landscape mobile browsers, with optional installation as a Progressive Web App

![Flicker over the lake on Diwali night](docs/title.jpg)

## Project overview and objectives

Draw a path with Rangoli powder, then press **Play**. A tiny flame follows the route under gravity, wind and the forces you drew. The lines that solve each puzzle become the artwork you take home.

On Diwali night, one diya still burns in an abandoned courtyard. A flame called **Flicker** rises from it. Carry the last light through six districts, catch every gold spark and reach the great ceremonial diya before the flame dies. Each victory lights another lamp in the story and changes what the player sees in the streets.

## Diwali theme and concept

Two Diwali traditions shape the game. People light small oil lamps called **diyas** and make **Rangoli**, decorative patterns often drawn with coloured powders at the entrance to a home. In this imagined city, each successful crossing passes light from one diya to the next.

The player creates the celebration one stroke at a time. A yellow arc drawn to cross a broken courtyard can become the edge of a petal. A green vine that saves Flicker in the bazaar can appear many times around the centre of the final Rangoli. The game keeps the winning drawings and the actual flight paths.

![The last burning diya and the six district lamps](docs/story.jpg)

## Game features

- 24 stages across six story districts, three separate guided practice lessons and three difficulty settings.
- Randomised terraces, travel direction, takeoff positions, target sequences, rain, refuelling points and shadow gates. Every generated route passes a simulation before play.
- A fading flame, gusts, moving thorns, timed crossings, limited supplies, gold spark challenges and a three-star rating. Earn a star for finishing, another for no guide and another for a first-attempt win. Aim for 72 stars across the city.
- A saved personalised Rangoli with mirrored drawings, flight trails, fireworks and a downloadable 2560 × 1440 keepsake.

**Short playthrough for judges** — Select Relaxed and begin the journey. Use Guide to trace the route if needed. After lighting the fourth diya, select **View your Rangoli so far**. Continue to stage 5 with your scores and drawings intact. The complete city celebration and PNG export unlock after stage 24.

## Gameplay mechanics and controls

1. Choose **Relaxed** for slower travel, wider targets, more powder and no thorns. **Adventure** adds obstacles. **Expert** tightens margins, strengthens gusts and adds more turns to the flying sections. Relaxed disables the flight clock.
2. Open **View instructions** on the title screen or choose **Practice**. Three lessons teach all six powders, including how to restore fading light with a vine and cut through a shadow with a portal. Practice leaves story progress intact.
3. Select a powder and drag on the scene using the mouse or a finger in landscape. Plan as long as you need. The bar under each powder measures what remains.
4. Press **Play** or **Space**. Flicker moves automatically. Collect the gold flowers, avoid pink thorns and reach the brass diya. Watch the light meter under the spark counter. Travel drains it and rain accelerates that loss.
5. **Try again** preserves the layout and drawing. A faint trail marks the failed flight. **Undo** or **Z** reverses an edit, **Erase** refunds one stroke, and **Reset** clears the drawing. **Shuffle** replaces the current puzzle and clears the attempt.
6. **Guide** reveals a tested route. Trace the dotted paths in matching colours. **Instructions** and **Settings** sit together throughout play. Opening either pauses the flight and clock. **Esc** opens settings or closes the current panel.

### Install, navigate and exit

- Open the [live game](https://pratyaksha-prasad.github.io/THE-LAST-WICK/) online. Choose **Install game** on the title screen. Supported browsers offer an installation prompt. On iPhone and iPad, open the game in Safari and use **Share → Add to Home Screen**.
- The production site saves its assets for offline play using a service worker. Allow the first download to finish before going offline. Clearing site data can remove cached files and saved progress.
- Starting a journey or practice requests fullscreen where supported. Use the browser’s fullscreen control or Esc to leave fullscreen. The left and right arrow keys change difficulty on the title screen and cycle through available powders while drawing. Flicker moves automatically.
- **Credits** on the title screen lists the developer, soundtrack attribution and licence.

### Settings and progress

First launch starts in **Relaxed** with Music, Sound effects and Motion on. Returning players keep their preferences. The speaker button or **M** mutes both audio channels together. The expand button or **F** toggles fullscreen. Browser or device restrictions can prevent fullscreen in embedded tabs.

![Sound and visual settings, mute and fullscreen controls](docs/settings.jpg)

| Control | What changes |
| --- | --- |
| Music | Toggles the looping background track. |
| Sound effects | Toggles clicks, drawing sounds, spark pickups, victory bells and the falling tone when Flicker goes out. |
| Motion | Toggles camera movement, fades and floating particles. The physics and moving obstacles stay active. |
| Exit game | Stops play and sound, then requests that the browser close the game tab. If the browser keeps it open, close it manually or return to the title. |

### Six Rangoli powders

![In-game instructions and the six powder colours](docs/instructions.jpg)

| Powder | Power | Drawing tip |
| --- | --- | --- |
| Yellow | Bridge | Overlap both ledges. Curve through the spark. |
| Red | Thermal | Draw a short vertical line about a flame-width before takeoff. |
| Blue | Current | Draw one continuous line from Flicker toward the lamp. Watch for reversed crossings. |
| White | Shelter | Cover each shower above the flight path. |
| Green | Vine | Start at the floating green bowl and end where Flicker will pass. It restores light once. |
| Violet | Portal | Cross each dark vertical curtain at flight height with a short horizontal mark. |

Completed stages and settings are saved in this browser when local storage is available. Starting a new journey clears that run. Unfinished drawings are temporary. Save artwork before starting over.

### Reading the hazards

The first stage of each district introduces a technique. Three more crossings remix earlier techniques with new constraints. The counter at the top left tracks progress through the whole city.

- **Wind** appears as turquoise streaks. A headwind reduces horizontal speed. Move a thermal closer to the edge or start a current sooner. A tailwind carries you further.
- **Moving thorns** slide up and down along pink lines. Each retry starts them at the same point in their cycle. A different curve changes when you pass them.
- **Timed stages** show a clock. The countdown starts only when you press Play. The limit comes from a tested solution with a margin for the selected difficulty. Remove unnecessary detours if you run late.

## Screenshots and campaign

These screenshots show the six districts in story order. Each district has four stages. The examples include guided routes from saved test checkpoints. Layouts can change on a new journey.

**I · The Forgotten Courtyard (1–4)** — Link a bridge and an updraft. Their order changes with the terrain.

![Courtyard crossing](docs/chapter1.jpg)

**II · The Silent Bazaar (5–8)** — Bridge two gaps, then feed a vine to the flame.

![Bazaar crossing with a green vine](docs/chapter2.jpg)

**III · The Monsoon Alley (9–12)** — Thread a current through a slalom and shelter two showers.

![Flying through rain](docs/chapter3.jpg)

**IV · The Sunken Stepwell (13–16)** — Chain two launches with a refuelling stop.

![Stepwell launches](docs/chapter4.jpg)

**V · The Palace of Shadows (17–20)** — Open passages at the right height for your current.

![Palace portals](docs/chapter5.jpg)

**VI · The Last Rangoli (21–24)** — Combine six powders and deliver the last spark.

![The river gate](docs/chapter6.jpg)

The ceremonial diya combines all six colours with wind, a flight deadline and moving thorns in Adventure and Expert.

![The ceremonial crossing](docs/ceremony.jpg)

<details>
<summary>See one player’s ending</summary>

![A personalised Rangoli above the city](docs/rangoli.jpg)

The game samples the actual flight and saves the winning strokes. Their coordinates determine the palette, petal count, curvature and ornaments. Replay reproduces the same pattern. Another route produces a different drawing.

</details>

## Installation, setup and execution

For local development, install [Node.js 24](https://nodejs.org/) and [pnpm 11](https://pnpm.io/installation). Clone the source and start Vite.

```sh
git clone https://github.com/PRATYAKSHA-PRASAD/THE-LAST-WICK.git
cd THE-LAST-WICK
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL printed by Vite. No API keys or backend are required. All game assets are served locally. Stop the development server with Ctrl+C, then run these commands to test, compile and preview the production version.

```sh
pnpm test
pnpm build
pnpm preview
```

The build type-checks the source and writes a static site to `dist/`. Serve that directory over HTTP. Relative asset URLs support hosting below a project path. The public site uses GitHub Pages with the production files at the root of the `gh-pages` branch.

## Technology stack and tools

| Technology | Role |
| --- | --- |
| Phaser 3.90 and WebGL | Scene lifecycle, backgrounds, camera and texture composition, with Canvas fallback |
| TypeScript 5.8 and Vite 6 | Static type checks, development server and production bundling |
| Canvas 2D, HTML and CSS | Procedural lighting, drawing, fireworks, menus and responsive controls |
| Pointer Events and Web Audio | Mouse and touch drawing, interaction sounds and distinct success and failure cues |
| HTML Audio and localStorage | Background music and browser checkpoints |
| Node.js, pnpm and Playwright | Physics regression tests, package management and browser checks |
| Git and GitHub Pages | Version control and static hosting |

## System architecture

The game runs in a single browser tab. A Phaser scene coordinates four steps.

1. **Generate** — The stage selects terrain and hazards. A seeded generator proposes a layout and guide. The physics solver checks that the guide reaches the lamp before accepting the route.
2. **Draw** — Pointer positions are converted to game coordinates. Each stroke stores a powder index and a list of points. Its length reduces that powder’s remaining supply.
3. **Simulate and render** — Pressing Play advances a fixed-step simulation. The renderer draws the world, Flicker and the light meter using the current simulation state.
4. **Save and transform** — A successful run stores its strokes, sampled flight and score in the browser. The Rangoli renderer reads this history for the preview, finale and PNG export.

## Project structure

| File | Responsibility |
| --- | --- |
| [src/main.ts](src/main.ts) | Phaser 3 scene, input mapping to a 1280 × 720 stage, inventory, undo history, title, transitions, progress and audio |
| [src/browser.ts](src/browser.ts) | Install prompt, service worker registration, fullscreen and tab exit |
| [public/app.webmanifest](public/app.webmanifest) | Installed app identity, orientation and icons drawn from the game’s flame character |
| [build-offline.mjs](build-offline.mjs) and [worker.js](worker.js) | Generate a versioned asset list and cache the production build for offline play |
| [src/campaign.ts](src/campaign.ts) | Stage order, modifiers, moving hazards and wind zones |
| [src/story.ts](src/story.ts) | Narrative, districts, special terrain and fixed practice lessons |
| [src/routes.ts](src/routes.ts) | Seeded route construction and powder paths |
| [src/pattern.ts](src/pattern.ts) | Derives a repeatable ornamental design from the player’s journey |
| [src/physics.ts](src/physics.ts) | Chapter geometry and budgets, 120 Hz simulation, contact resolution, currents, rain interception and win checks |
| [src/art.ts](src/art.ts) | Canvas texture composited over Phaser backgrounds, character animation, ornament, powder rendering and finale |
| [src/style.css](src/style.css) | Scaled HTML controls, Cinzel lettering, menus and inventory |
| [tests.mjs](tests.mjs) | Deterministic route and missing-powder regression tests |
| [public/](public/) | Seven WebP scenes, the licensed music track and third-party licence notices |
| [docs/](docs/) | Gameplay screenshots for this README, excluded from the production build |
| [index.html](index.html) and [package.json](package.json) | Browser entry point, scripts and dependency versions |
| [tsconfig.json](tsconfig.json) and [pnpm-lock.yaml](pnpm-lock.yaml) | Compiler configuration and locked package versions |

## Custom physics and Rangoli rendering

Phaser selects WebGL when available and can fall back to Canvas. The physics module has no engine dependency. Each step projects the centre of a radius-16 circle onto each nearby segment, corrects penetration from the upper side and removes inward normal velocity. Red applies lift, blue follows the nearest segment tangent with a centring force, and white intercepts rain by segment height at Flicker’s horizontal position.

After a win the game copies the successful polylines into a chapter collection. The finale interpolates their coordinates into polar space, mirrors each sector and rotates it into six, eight, ten, twelve or fourteen petals. The city lights and fireworks are drawn separately so the player’s marks remain visible.

## Testing and verification

The physics suite checks 4,320 seeded layouts, repeats each generation, checks powder budgets, simulates imperfect strokes, removes each required powder in turn and verifies the three practice routes. Each seed is tested against the gameplay solver before a player sees it. For a browser smoke test, draw and erase a bridge, undo and reset it, run with no bridge, retry, then finish all chapters using the guide. Check the finale, replay it, reload and verify that the title offers the saved Rangoli. Screenshots above were captured during browser gameplay.

The production build passed complete desktop playthroughs in Chromium and Firefox with WebGL. The browser tests used pointer drags, verified each chapter transition, replayed the ending and checked saved progress after reloading. Chromium also exercised erasing, undo, reset, pause and recovery after a failed run.

## Credits and external references

- Game concept, direction and solo development by **Pratyaksha Prasad, IIT Patna**.
- AI assistance with implementation and testing through OpenAI Codex. Seven environment paintings generated with OpenAI image generation. Procedural artwork and Web Audio effects are implemented in the source.
- [Carefree](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400037) by Kevin MacLeod (incompetech.com), licensed under [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). The MP3 supplied via Chosic plays unchanged on a loop.
- [Phaser](https://phaser.io/) under its [MIT terms](public/Phaser-LICENSE.txt). [Cinzel](public/Cinzel-LICENSE.txt) and [Lora](public/Lora-LICENSE.txt) distributed through Fontsource under the SIL Open Font License.

## License

Original project code and documentation are available under the [MIT License](LICENSE). The music, fonts and Phaser retain the separate terms listed above.
