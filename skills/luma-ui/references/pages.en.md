# Build from a working app

[简体中文](pages.md) · [Skill guide](guide.en.md) · [Interactive examples](https://yhgcs.github.io/luma-ui/?lang=en#/examples)

## Create a standalone project

Choose a new directory. The installed Skill includes the React package and demo assets. When using scripts from a source checkout, run `npm ci` and `npm run bundle` at the repository root first.

```sh
skill="$HOME/.agents/skills/luma-ui"
[ -f "$skill/SKILL.md" ] || skill="${CODEX_HOME:-$HOME/.codex}/skills/luma-ui"
node "$skill/scripts/create-example.mjs" pulse ./pulse-demo
cd pulse-demo
npm install
npm run build
npm run dev
```

These commands cover global installations made by the skills CLI and installations in the Codex home directory. For a project-local installation use the actual path, such as `.agents/skills/luma-ui`. The generator creates a new folder with a Vite entry point, TypeScript config, dependencies, CSS, assets and an archive in `vendor/`. Installing the toolchain requires an npm cache or a registry connection. Customize the app and provide a running preview.

## Reuse a flow in an existing project

On the website, open an example and choose **View source** or **Download project**. The Skill includes the same implementation in `assets/examples/src/showcase/` and media in `assets/examples/public/`. In the repository these directories live under `apps/site/`. Keep the host's data, authentication, error recovery and interactions. Check notifications, theme, routing and CSS cascade layers. The apps use `copy.ts` and the language supplied by `src/shared.ts`. The toolbar switches languages in place. Keep stored values and user notes stable.

| Template | Live app                                                           | Entry and logic                                | What to test                                                                                                |
| -------- | ------------------------------------------------------------------ | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `shop`   | [Aural](https://yhgcs.github.io/luma-ui/?lang=en#/examples/shop)   | Shop.tsx, cart.ts, storage.ts                  | Pick a finish and package, add to bag, change quantities, revisit delivery, place a demo order and rate it. |
| `studio` | [Lenso](https://yhgcs.github.io/luma-ui/?lang=en#/examples/studio) | Studio.tsx, develop.ts                         | Import a photo, try presets, adjust levels, undo and redo, compare results and export.                      |
| `pulse`  | [Pulse](https://yhgcs.github.io/luma-ui/?lang=en#/examples/pulse)  | Pulse.tsx, activity.ts, storage.ts             | Choose a day, change goals, add and edit a workout, check the linked charts and delete a record.            |
| `focus`  | [Still](https://yhgcs.github.io/luma-ui/?lang=en#/examples/focus)  | Focus.tsx, timer.ts, recordings.ts, storage.ts | Change tracks, scrub, choose a duration, pause and resume. Try the 10-second session to check completion.   |

## State and limits

- **Aural** keys a bag line by finish and package. Quantity and delivery changes update the total. Each variant is capped at nine items. Completing a demo order clears the bag. A production store needs server-side price, stock and payment verification.
- **Lenso** processes JPEG, PNG and WebP files locally, up to 16 MB. The export's long edge is capped at 2560 pixels. Each edit starts from the original pixels. One drag is one undo step. Release temporary URLs when leaving the page. Check canvas permissions before loading remote images.
- **Pulse** groups records by local calendar day. The list, heatmap, chart and rings share the same records and map dates to indices. Sample data can be hidden. Respect the host app's permissions and keep real health data out of demo fixtures.
- **Still** follows audio events and amplitude samples from three local tracks. The timer uses a deadline. Music follows the timer when enabled. Playback and timing end on unmount, and history keeps the last 100 sessions. Update the duration, cover and amplitude array together when changing a track.

Repeat the main interactions in a narrow viewport, with storage blocked and with reduced motion. These examples use local state and omit accounts, cloud sync and live payments.
