# THE LAST WICK
### A World Drawn in Light

[**Play in your browser**](https://pratyaksha-prasad.github.io/the-last-wick/) · A solo Diwali game by **Pratyaksha Prasad, IIT Patna**

![Flicker over the lake on Diwali night](docs/title.jpg)

Flicker is a living flame on a journey across a city at Diwali. A diya waits on the far side of each scene. You have a handful of coloured powders and as much time as you need to draw. When the last lamp catches, the game turns the paths you drew into a Rangoli.

## Why Diwali?

Lighting diyas and making Rangoli are the two actions at the heart of this game. A diya is an oil lamp. Rangoli are decorative patterns often made from coloured powders at the entrance to a home. Here, a line of powder has two lives. First it carries a tiny flame over a gap. Later it becomes one of the petals in a pattern unique to that journey.

## How to play

1. Select **Begin journey**. Use a mouse or drag with one finger in landscape orientation.
2. Pick a powder in the tray. Draw on the scene while Flicker waits. The bar under each powder measures what remains. A longer stroke costs more.
3. Press **Play** or **Space**. Flicker moves automatically. Aim for the brass lamp below the floating gold chevron.
4. If the path fails, **Try again** returns to the drawing with all strokes intact. **Undo** or **Z** reverses edits, **Erase** removes a whole stroke and refunds its powder, and **Reset** clears the chapter.
5. Use **Guide** for dotted paths. Trace them in matching colours. Press **Esc** to pause and change music, effects or motion.

| Powder | Effect | Drawing tip |
| --- | --- | --- |
| Yellow | Solid bridge or ramp | Start just inside a terrace and overlap the next edge. |
| Red | Updraft | Draw a short vertical line near the end of a ledge. |
| Blue | Directional flow | Start close to Flicker’s flight path. Draw toward the destination. |
| White | Rain barrier | Cover the whole shower above the flight path. |

Completed chapters and settings are saved in this browser when local storage is available. A new journey clears the previous route. Unfinished chapter edits are temporary.

## Three chapters

**I · The Forgotten Courtyard** introduces bridges and thermals. A low central terrace gives Flicker a place to launch.

![A bridge and a thermal crossing the sunken courtyard](docs/chapter1.jpg)

**II · The Monsoon Alley** introduces blue currents and white barriers. Watch where the falling drops stop.

![Sheltering the flight across the alley](docs/chapter2.jpg)

**III · The Last Rangoli** combines all four powders. Make the handoff from rising heat to directional flow before the rain.

![All four powders in the final chapter](docs/chapter3.jpg)

<details>
<summary>See the ending from a test playthrough</summary>

![A personalised twelvefold Rangoli over the illuminated city](docs/rangoli.jpg)

Each winning stroke contributes its own points, colour and position. Draw a curved bridge or change the angle of a current to see the pattern change. Choose **Replay Rangoli** to watch it again.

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

## Architecture

The game uses **Phaser 3.90, TypeScript, Vite and WebGL**. It runs entirely in the browser. The `public/` directory holds four WebP environments, the original score and dependency notices. Screenshots in `docs/` are kept out of the production build.

| File | Responsibility |
| --- | --- |
| [src/main.ts](src/main.ts) | Phaser 3 scene, input mapping to a 1280 × 720 stage, inventory, undo history, title, transitions, progress and audio |
| [src/physics.ts](src/physics.ts) | Chapter geometry and budgets, 120 Hz simulation, contact resolution, currents, rain interception and win checks |
| [src/art.ts](src/art.ts) | Canvas texture composited over Phaser backgrounds, character animation, ornament, powder rendering and finale |
| [src/style.css](src/style.css) | Scaled HTML controls, Cinzel lettering, menus and inventory |
| [tests.mjs](tests.mjs) | Deterministic route and missing-powder regression tests |

Phaser selects WebGL when available and can fall back to Canvas. The physics module has no engine dependency. Each step projects the centre of a radius-16 circle onto each nearby segment, corrects penetration from the upper side and removes inward normal velocity. Red applies lift, blue follows the nearest segment tangent with a centring force, and white intercepts rain by segment height at Flicker’s horizontal position.

After a win the game copies the successful polylines into a chapter collection. The finale interpolates their coordinates into polar space, mirrors each sector and rotates it twelve times. The city lights and fireworks are drawn separately so the player’s marks remain visible.

## Verification

The physics suite checks the guide routes against powder budgets and tests each route again with one powder removed at a time. For a browser smoke test, draw and erase a bridge, undo and reset it, run with no bridge, retry, then finish all chapters using the guide. Check the finale, replay it, reload and verify that the title offers the saved Rangoli. Screenshots above were captured during browser gameplay.

The production build passed complete desktop playthroughs in Chromium and Firefox with WebGL. The browser tests used pointer drags, verified each chapter transition, replayed the ending and checked saved progress after reloading. Chromium also exercised erasing, undo, reset, pause and recovery after a failed run.

## Credits and licence

- Game concept, direction and solo development by **Pratyaksha Prasad, IIT Patna**.
- AI assistance with implementation and testing through OpenAI Codex. Four environment paintings generated with OpenAI image generation. Original instrumental soundtrack generated with OpenAI Sound. Procedural artwork and Web Audio effects are implemented in the source.
- [Phaser](https://phaser.io/) under its [MIT terms](public/Phaser-LICENSE.txt). [Cinzel](public/Cinzel-LICENSE.txt) and [Lora](public/Lora-LICENSE.txt) distributed through Fontsource under the SIL Open Font License.
- Original project code and documentation are available under the [MIT License](LICENSE). Third-party components retain their own terms.
