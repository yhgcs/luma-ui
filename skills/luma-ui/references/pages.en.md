# Build from a working app

[简体中文](pages.md) · [Skill guide](guide.en.md) · [Interactive examples](https://yhgcs.github.io/luma-ui/?lang=en#/examples)

## Create a standalone project

Choose a new directory. The installed Skill includes the React package and demo assets. When using scripts from a source checkout, run `npm ci` and `npm run bundle` at the repository root first.

```sh
skill="$HOME/.agents/skills/luma-ui"
[ -f "$skill/SKILL.md" ] || skill="${CODEX_HOME:-$HOME/.codex}/skills/luma-ui"
node "$skill/scripts/create-example.mjs" atelier ./atelier-demo
cd atelier-demo
npm install
npm run build
npm run dev
```

These commands cover global installations made by the skills CLI and installations in the Codex home directory. For a project-local installation use the actual path, such as `.agents/skills/luma-ui`. The generator creates a new folder with a Vite entry point, TypeScript config, dependencies, CSS, assets and an archive in `vendor/`. Installing the toolchain requires an npm cache or a registry connection. Customize the app and provide a running preview.

## Reuse a flow in an existing project

On the website, open an example and choose **View source** or **Download project**. The Skill includes the same implementation in `assets/examples/src/showcase/` and media in `assets/examples/public/`. In the repository these directories live under `apps/site/`. Keep the host's data, authentication, error recovery and interactions. Check notifications, theme, routing and CSS cascade layers. All 20 apps read the language from `src/shared.ts`. Aural, Lenso, Pulse and Still share `copy.ts`. The toolbar switches languages in place. Keep stored values and user notes stable.

| Template  | Live app                                                              | Entry and logic                                       | What to test                                                                                                |
| --------- | --------------------------------------------------------------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `atelier` | [Atelier](https://yhgcs.github.io/luma-ui/?lang=en#/examples/atelier) | Atelier.tsx, Timepiece.tsx, caliber.ts, storage.ts    | Change three finishes, pull the layers apart, check the total, save and reload.                             |
| `cirrus`  | [Cirrus](https://yhgcs.github.io/luma-ui/?lang=en#/examples/cirrus)   | Cirrus.tsx, forecasts.ts, storage.ts                  | Change location, day and units. Drag and reopen a saved time window.                                        |
| `posta`   | [Posta](https://yhgcs.github.io/luma-ui/?lang=en#/examples/posta)     | Posta.tsx, Postcard.tsx, postcardExport.ts            | Write a message, draw and undo a stroke, change the stamp, preview and inspect the PNG.                     |
| `pico`    | [Pico](https://yhgcs.github.io/luma-ui/?lang=en#/examples/pico)       | Pico.tsx, sprites.ts, storage.ts                      | Paint, duplicate, shift and undo a frame. Change speed and export SVG and PNG.                              |
| `kino`    | [Kino](https://yhgcs.github.io/luma-ui/?lang=en#/examples/kino)       | Kino.tsx, Playbill.tsx, festival.ts, storage.ts       | Filter by venue, replace a clash and inspect the calendar.                                                  |
| `grid`    | [Gridline](https://yhgcs.github.io/luma-ui/?lang=en#/examples/grid)   | Grid.tsx, energy.ts, storage.ts                       | Edit the rate and devices, sort by usage and check zero demand and CSV.                                     |
| `crumb`   | [Crumb](https://yhgcs.github.io/luma-ui/?lang=en#/examples/crumb)     | Crumb.tsx, Bread.tsx, baking.ts, storage.ts           | Scale a bake, check ingredients, plan across midnight and reload a running timer.                           |
| `astra`   | [Astra](https://yhgcs.github.io/luma-ui/?lang=en#/examples/astra)     | Astra.tsx, observation.ts, storage.ts                 | Rotate the planet and compass, change worlds and save a note. Reload and restore the observation.           |
| `fizz`    | [Fizz](https://yhgcs.github.io/luma-ui/?lang=en#/examples/fizz)       | Fizz.tsx, Glass.tsx, mix.ts, storage.ts               | Change the flavor, volume and strength. Peel back the label, save a recipe and download it.                 |
| `folio`   | [Folio](https://yhgcs.github.io/luma-ui/?lang=en#/examples/folio)     | Folio.tsx, plates.ts, storage.ts                      | Turn a page, magnify a wing, open a marker and annotate the plate. Filter by bookmarks.                     |
| `relay`   | [Relay](https://yhgcs.github.io/luma-ui/?lang=en#/examples/relay)     | Relay.tsx, pipeline.ts, storage.ts                    | Edit the input, reorder steps, pause and resume a run, then compare its log with the exported TXT.          |
| `ridge`   | [Ridge](https://yhgcs.github.io/luma-ui/?lang=en#/examples/ridge)     | Ridge.tsx, Terrain.tsx, trails.ts, storage.ts         | Scrub the trail and elevation profile. Zoom, set a time and pace, replay and reload a saved trip.           |
| `halo`    | [Halo](https://yhgcs.github.io/luma-ui/?lang=en#/examples/halo)       | Halo.tsx, Lamp.tsx, storage.ts                        | Set power, color, intensity and direction. Save, recall, rename and remove a scene after reloading.         |
| `alto`    | [Alto](https://yhgcs.github.io/luma-ui/?lang=en#/examples/alto)       | Alto.tsx, Panorama.tsx, rail.ts, storage.ts           | Select a stop, date, departure and seats. Slide to book, download a sample ticket and cancel.               |
| `forma`   | [Forma](https://yhgcs.github.io/luma-ui/?lang=en#/examples/forma)     | Forma.tsx, PosterArt.tsx, poster.ts, exportPoster.tsx | Adjust the title and gradient. Scrub, undo, redo and verify static and moving exports.                      |
| `orbit`   | [Orbit](https://yhgcs.github.io/luma-ui/?lang=en#/examples/orbit)     | Orbit.tsx, OrbitArt.tsx, planner.ts, storage.ts       | Change dates, create and reorder tasks, search, reschedule, undo a deletion and verify the weekly chart.    |
| `shop`    | [Aural](https://yhgcs.github.io/luma-ui/?lang=en#/examples/shop)      | Shop.tsx, cart.ts, storage.ts                         | Pick a finish and package, add to bag, change quantities, revisit delivery, place a demo order and rate it. |
| `studio`  | [Lenso](https://yhgcs.github.io/luma-ui/?lang=en#/examples/studio)    | Studio.tsx, develop.ts                                | Import a photo, try presets, adjust levels, undo and redo, compare results and export.                      |
| `pulse`   | [Pulse](https://yhgcs.github.io/luma-ui/?lang=en#/examples/pulse)     | Pulse.tsx, activity.ts, storage.ts                    | Choose a day, change goals, add and edit a workout, check the linked charts and delete a record.            |
| `focus`   | [Still](https://yhgcs.github.io/luma-ui/?lang=en#/examples/focus)     | Focus.tsx, timer.ts, recordings.ts, storage.ts        | Change tracks, scrub, choose a duration, pause and resume. Try the 10-second session to check completion.   |

## State and limits

- **Atelier** Each of the 64 builds uses a case, dial and strap ID. Use those three values for both pricing and appearance. Keep up to 12 saved builds in the browser. The demo does not place orders.
- **Cirrus** The three forecasts are fictional. Both endpoint hours count towards the mean. Calculate before converting units and keep indices from 0 to 24. Up to 12 windows can be saved.
- **Posta** Messages and strokes live in page memory and clear on reload. The browser creates a PNG containing the user’s writing. Explain local processing and compare line breaks and pen positions with the preview.
- **Pico** Each book contains 1–12 frames of 16 × 16 cells. Commit one history entry per stroke. The empty string represents transparency. Check the animation SVG and the horizontal PNG sheet for frame order.
- **Kino** The three-day festival has 18 fictional screenings. Store show IDs. Ask which to keep on overlap and allow adjacent screenings. Use UTC for the calendar file and export only the final choices.
- **Gridline** Use a single simulated allocation for the charts, table and CSV. After changing solar or battery supply, reconcile delivered energy with total demand. Handle zero demand without dividing by zero.
- **Crumb** Derive quantities from the chosen recipe and serving count. Work back from the finish time and preserve the previous-day indicator. Restore a running timer from its deadline and a paused timer from seconds remaining.
- **Astra** Three fictional worlds share the active bearing. Manual input stops auto-rotation. Restore both coordinates and text for up to 60 local observations.
- **Fizz** This mixes a virtual soda. Store extras by id. Match milliliters in the glass to the exported recipe. Keep up to 24 local recipes.
- **Folio** Six decorative plates are drawn in plates.ts. Each can hold a bookmark and a note independently. Test removing the last item in the filtered view.
- **Relay** Chain up to five distinct transformations from seven operations. Canvas positions only control layout. Step order determines execution. The browser stores the steps and keeps input in memory. Preview the first 300 rows and export the full output.
- **Ridge** The terrain and trails are fictional. Never use them for navigation. Share percentage by path length across the chart and map. Save up to 12 local trips by route, time and pace. Test the +1 day marker.
- **Halo** drives the lamp and its reflection from one Light object. Store up to 24 custom scenes alongside the presets. Select a saved scene to restore its settings. No actual hardware is connected.
- **Alto** simulates the next 14 days of departures from one origin. A date and service identify occupied seats. Changing either resets new choices. Each sample ticket covers one to four seats. A production integration needs server-side reservation and verification.
- **Forma** maps 120 frames to four seconds. Invert the easing curve at the timeline position. Group continuous edits and keep up to 50 undo steps. Export a 1600 × 2000 PNG or native SVG. Animated SVG uses script-free CSS and honors reduced motion. Write titles as text nodes and release temporary object URLs.
- **Orbit** groups tasks by local calendar day. Reordering touches only the current day. Clearing samples preserves created and edited tasks. The command palette provides keyboard search. Undo covers the most recent deletion, sample cleanup or reschedule until the next write.
- **Aural** keys a bag line by finish and package. Quantity and delivery changes update the total. Each variant is capped at nine items. Completing a demo order clears the bag. A production store needs server-side price, stock and payment verification.
- **Lenso** processes JPEG, PNG and WebP files locally, up to 16 MB. The export's long edge is capped at 2560 pixels. Each edit starts from the original pixels. One drag is one undo step. Release temporary URLs when leaving the page. Check canvas permissions before loading remote images.
- **Pulse** groups records by local calendar day. The list, heatmap, chart and rings share the same records and map dates to indices. Sample data can be hidden. Respect the host app's permissions and keep real health data out of demo fixtures.
- **Still** follows audio events and amplitude samples from three local tracks. The timer uses a deadline. Music follows the timer when enabled. Playback and timing end on unmount, and history keeps the last 100 sessions. Update the duration, cover and amplitude array together when changing a track.

Repeat the main interactions in a narrow viewport, with storage blocked and with reduced motion. These examples use local state and omit accounts, cloud sync and live payments.
