# THE LAST WICK
### A World Drawn in Light

[**Play in your browser**](https://pratyaksha-prasad.github.io/the-last-wick/) · A solo Diwali game by **Pratyaksha Prasad, IIT Patna**

![Flicker over the lake on Diwali night](docs/title.jpg)

## Objectives

On Diwali night, one diya still burns in an abandoned courtyard. A flame called **Flicker** rises from it. Carry the last light through six districts, catch every gold spark and reach the great ceremonial diya before the flame dies. Each victory lights another lamp in the story and changes what the player sees in the streets.

## Festival and story

Lighting diyas and making Rangoli are the two actions at the heart of this game. A diya is an oil lamp. Rangoli are decorative patterns often made from coloured powders at the entrance to a home. Here a line of powder has two lives. First it carries a tiny flame over a gap. Later it becomes part of a pattern unique to that journey.

![The last burning diya and the six district lamps](docs/story.jpg)

## Features

- 24 stages across six story districts, three separate guided practice lessons and three difficulty settings.
- Randomised terraces, travel direction, takeoff positions, target sequences, rain, refuelling points and shadow gates. Every generated route passes a simulation before play.
- A fading flame, gusts, moving thorns, timed crossings, limited supplies, gold spark challenges and a three-star rating. Earn a star for finishing, another for no guide and another for a first-attempt win. Aim for 72 stars across the city.
- A saved personalised Rangoli with mirrored drawings, flight trails, fireworks and a downloadable 2560 × 1440 keepsake.

## How to play

1. Choose **Relaxed** for slower travel, wider targets, more powder and no thorns. **Adventure** adds obstacles. **Expert** tightens margins, strengthens gusts and adds more turns to the flying sections. Relaxed disables the flight clock.
2. Open **View instructions** on the title screen or choose **Practice**. Three lessons teach all six powders, including how to restore fading light with a vine and cut through a shadow with a portal. Practice leaves story progress intact.
3. Select a powder and drag on the scene using the mouse or a finger in landscape. Plan as long as you need. The bar under each powder measures what remains.
4. Press **Play** or **Space**. Flicker moves automatically. Collect the gold flowers, avoid pink thorns and reach the brass diya. Watch the light meter under the spark counter. Travel drains it and rain accelerates that loss.
5. **Try again** preserves the layout and drawing. A faint trail marks the failed flight. **Undo** or **Z** reverses an edit, **Erase** refunds one stroke, and **Reset** clears the drawing. **Shuffle** replaces the current puzzle and clears the attempt.
6. **Guide** shows a tested route. Trace the dotted paths in matching colours. **Pause** or **Esc** opens settings. Music controls the soundtrack, Effects controls gameplay sounds, and Motion controls camera movement, fades and floating particles. **Exit game** stops play and audio. Completed lamps stay saved on this device.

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

## Reading the hazards

The first stage of each district introduces a technique. Three more crossings remix earlier techniques with new constraints. The counter at the top left tracks progress through the whole city.

- **Wind** appears as turquoise streaks. A headwind reduces horizontal speed. Move a thermal closer to the edge or start a current sooner. A tailwind carries you further.
- **Moving thorns** slide up and down along pink lines. Each retry starts them at the same point in their cycle. A different curve changes when you pass them.
- **Timed stages** show a clock. The countdown starts only when you press Play. The limit comes from a tested solution with a margin for the selected difficulty. Remove unnecessary detours if you run late.

## The journey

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

## Local setup

Use Node.js 24 and pnpm 11. From the repository root run

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL printed by Vite. No API keys, backend or external asset requests are required.

```sh
pnpm test
pnpm build
pnpm preview
```

The build type-checks the source and writes a static site to `dist/`. Serve that directory over HTTP. Relative asset URLs support hosting below a project path. The public site uses GitHub Pages with the production files at the root of the `gh-pages` branch.

## Technology stack

The game uses **Phaser 3.90, TypeScript, Vite and WebGL**. It runs entirely in the browser. The `public/` directory holds seven WebP environments, the original score and dependency notices. Screenshots in `docs/` are kept out of the production build.

## Project structure and architecture

| File | Responsibility |
| --- | --- |
| [src/main.ts](src/main.ts) | Phaser 3 scene, input mapping to a 1280 × 720 stage, inventory, undo history, title, transitions, progress and audio |
| [src/campaign.ts](src/campaign.ts) | Stage order, modifiers, moving hazards and wind zones |
| [src/story.ts](src/story.ts) | Narrative, districts, special terrain and fixed practice lessons |
| [src/routes.ts](src/routes.ts) | Seeded route construction and powder paths |
| [src/pattern.ts](src/pattern.ts) | Derives a repeatable ornamental design from the player’s journey |
| [src/physics.ts](src/physics.ts) | Chapter geometry and budgets, 120 Hz simulation, contact resolution, currents, rain interception and win checks |
| [src/art.ts](src/art.ts) | Canvas texture composited over Phaser backgrounds, character animation, ornament, powder rendering and finale |
| [src/style.css](src/style.css) | Scaled HTML controls, Cinzel lettering, menus and inventory |
| [tests.mjs](tests.mjs) | Deterministic route and missing-powder regression tests |

Phaser selects WebGL when available and can fall back to Canvas. The physics module has no engine dependency. Each step projects the centre of a radius-16 circle onto each nearby segment, corrects penetration from the upper side and removes inward normal velocity. Red applies lift, blue follows the nearest segment tangent with a centring force, and white intercepts rain by segment height at Flicker’s horizontal position.

After a win the game copies the successful polylines into a chapter collection. The finale interpolates their coordinates into polar space, mirrors each sector and rotates it into six, eight, ten, twelve or fourteen petals. The city lights and fireworks are drawn separately so the player’s marks remain visible.

## Verification

The physics suite checks 4,320 seeded layouts, repeats each generation, checks powder budgets, simulates imperfect strokes, removes each required powder in turn and verifies the three practice routes. Each seed is tested against the gameplay solver before a player sees it. For a browser smoke test, draw and erase a bridge, undo and reset it, run with no bridge, retry, then finish all chapters using the guide. Check the finale, replay it, reload and verify that the title offers the saved Rangoli. Screenshots above were captured during browser gameplay.

The production build passed complete desktop playthroughs in Chromium and Firefox with WebGL. The browser tests used pointer drags, verified each chapter transition, replayed the ending and checked saved progress after reloading. Chromium also exercised erasing, undo, reset, pause and recovery after a failed run.

## Credits and licence

- Game concept, direction and solo development by **Pratyaksha Prasad, IIT Patna**.
- AI assistance with implementation and testing through OpenAI Codex. Seven environment paintings generated with OpenAI image generation. Procedural artwork and Web Audio effects are implemented in the source.
- [Carefree](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400037) by Kevin MacLeod (incompetech.com), licensed under [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). The MP3 supplied via Chosic plays unchanged on a loop.
- [Phaser](https://phaser.io/) under its [MIT terms](public/Phaser-LICENSE.txt). [Cinzel](public/Cinzel-LICENSE.txt) and [Lora](public/Lora-LICENSE.txt) distributed through Fontsource under the SIL Open Font License.
- Original project code and documentation are available under the [MIT License](LICENSE). Third-party components retain their own terms.
