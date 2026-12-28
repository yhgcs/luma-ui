# Changelog

[简体中文](CHANGELOG.md) · [Overview](README.en.md)

## 0.5.0 · 2026-12-28

[20 new components](https://yhgcs.github.io/luma-ui/?lang=en#/components?group=new) bring the library to 100. Seven new bilingual apps include live previews, the running source and standalone downloads. React 18.2–18.x and 19.x keep the same imports and stylesheet.

| App                                                                                    | Try it                                                                                              | New components in use                                         |
| -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| [Atelier · Watch atelier](https://yhgcs.github.io/luma-ui/?lang=en#/examples/atelier)  | Choose a dial, case and strap. Pull the watch apart and save your custom build.                     | `AnalogClock`, `MaterialPicker`, `ExplodedView`, `MorphPanel` |
| [Cirrus · Weather atlas](https://yhgcs.github.io/luma-ui/?lang=en#/examples/cirrus)    | Follow daylight across three locations, explore hourly forecasts and save a window to head outside. | `Sky`, `SunPath`, `WindRose`, `RangeBrush`                    |
| [Posta · Postcard studio](https://yhgcs.github.io/luma-ui/?lang=en#/examples/posta)    | Choose an illustrated card, write a note, sign and stamp it, then export the artwork.               | `Envelope`, `CardFan`, `SignaturePad`, `InkStamp`             |
| [Pico · Pixel animator](https://yhgcs.github.io/luma-ui/?lang=en#/examples/pico)       | Draw a pixel character, duplicate and shift frames, adjust playback and export a sprite sheet.      | `PixelCanvas`, `SpritePlayer`, `DPad`, `Marquee`              |
| [Kino · Short film festival](https://yhgcs.github.io/luma-ui/?lang=en#/examples/kino)  | Browse original posters for a fictional festival, resolve clashes and export your own calendar.     | `Marquee`, `Combobox`, `InkStamp`, `MorphPanel`               |
| [Gridline · Energy dashboard](https://yhgcs.github.io/luma-ui/?lang=en#/examples/grid) | Balance solar and grid power, change loads and scenarios, track cost and export a report.           | `Sankey`, `DonutChart`, `DataTable`, `Combobox`               |
| [Crumb · Bread planner](https://yhgcs.github.io/luma-ui/?lang=en#/examples/crumb)      | Choose a bake, scale ingredients, work backwards from serving time and start a step timer.          | `AnalogClock`, `MorphPanel`, `InkStamp`                       |

- The fifth home scene makes the sky interactive. [DaylightPanel](skills/luma-ui/references/DaylightPanel.tsx) links the time, landscape and showers.
- Each README adds five component recordings and seven app walkthroughs, with still images for reduced motion.
- The Skill includes 20 project templates, the 0.5.0 package and bilingual selection and gesture guides. Run `node skills/luma-ui/scripts/create-example.mjs atelier ./my-watch` from a bundled checkout to create a watch app.
- [GitHub Pages](https://yhgcs.github.io/luma-ui/?lang=en#/) and [vipdev.top](https://vipdev.top/luma-ui/?lang=en#/) serve the same build and downloads.

## 0.4.0 · 2026-12-28

[20 new components](https://yhgcs.github.io/luma-ui/?lang=en#/components) bring the library to 80. The CSS entry point and React peer range are unchanged. Each of the five new apps can be opened, inspected and downloaded separately.

| App                                                                                 | New exports                                                   |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| [Astra · Deep space](https://yhgcs.github.io/luma-ui/?lang=en#/examples/astra)      | `Planet`, `Starfield`, `Compass`, `RadialMenu`                |
| [Fizz · Soda studio](https://yhgcs.github.io/luma-ui/?lang=en#/examples/fizz)       | `LiquidGauge`, `PeelSticker`, `ChoiceChips`, `ConfettiButton` |
| [Folio · Butterfly folio](https://yhgcs.github.io/luma-ui/?lang=en#/examples/folio) | `PageTurn`, `Filmstrip`, `Magnifier`, `Hotspots`              |
| [Relay · Text workflow](https://yhgcs.github.io/luma-ui/?lang=en#/examples/relay)   | `FlowCanvas`, `SplitPane`, `TreeView`, `LogStream`            |
| [Ridge · Trail planner](https://yhgcs.github.io/luma-ui/?lang=en#/examples/ridge)   | `PanZoom`, `PathProgress`, `ElevationChart`, `TimePicker`     |

- The website now has 13 bilingual apps and a fourth home scene. The guide includes a linked [PlanetPanel](skills/luma-ui/references/PlanetPanel.tsx) example.
- The Codex Skill adds five templates, a bundled 0.4.0 archive and bilingual interaction notes.
- Both READMEs add ten recordings with still alternatives for reduced motion.
- Both [GitHub Pages](https://yhgcs.github.io/luma-ui/?lang=en#/) and the [mirror](https://vipdev.top/luma-ui/?lang=en#/) serve the same site and downloads.

## 0.3.0 · 2026-12-28

The package now includes 60 React components. [Try the 20 additions](https://yhgcs.github.io/luma-ui/?lang=en#/components) or [open one of eight working apps](https://yhgcs.github.io/luma-ui/?lang=en#/examples).

- **Halo** combines PowerButton, ColorWheel, XYPad, LevelFader and CoverFlow in a lighting simulator with saved scenes.
- **Alto** uses RouteMap, WheelPicker, SeatMap, SlideConfirm and SplitFlap to pick a departure and seats, confirm a simulated booking and download a sample ticket.
- **Forma** links GradientEditor, BezierEditor, TransformBox, KineticType and Scrubber to edit a poster and export PNG, static SVG or animated SVG.
- **Orbit** combines WeekStrip, BarChart, SwipeActions, ReorderList and CommandPalette for planning, keyboard reordering, rescheduling and undo.
- **Components** include keyboard controls for two-axis inputs, alternatives to dragging and tests for canceled gestures. Stepper now accepts optional localized button `labels`. Existing component imports and stylesheet paths are unchanged.
- **English and Chinese** are available on the site, component pages, example projects, READMEs and developer guides. Switching languages preserves in-progress edits. README recordings have still alternatives for reduced motion.
- **Codex Skill** includes eight bilingual templates, the component archive, keyboard guidance and a linked lighting example. Use `inspect.mjs` to check versions and available templates.

Run `npm install luma-kit-react@0.3.0` to upgrade. For a global skills CLI installation, use `npx -y skills@1.12.2 update luma-ui -g`. Find the standalone installer and snapshots in the [GitHub release](https://github.com/yhgcs/luma-ui/releases/tag/v0.3.0).

## 0.2.0 · First public release

- Published the source and live site on GitHub and [luma-kit-react@0.2.0](https://www.npmjs.com/package/luma-kit-react/v/0.2.0) on npm. Import `luma-kit-react/style.css` once. Local preview users should migrate the dependency, component imports and stylesheet together.
- Added one-command Codex Skill installation, an Agent Skills discovery index, SHA-256 checks and a standalone installer with safe upgrades and backups.
- Added 20 components for a total of 40, including spring motion, card flips, swipe gestures, rolling digits, dials, range sliders, waveforms, image comparison and linked charts.
- Added Aural, Lenso, Pulse and Still with a project switcher, source viewer, standalone downloads and component documentation links.
- Expanded the Skill with motion, keyboard and integration guides plus a project generator for all four templates.
- Included the four apps and all downloads in the offline HTML file. Expanded browser, packaging, template, motion and accessibility checks.

## 0.1.0 · Local preview

- Delivered 20 typed React components, a separate stylesheet, light and dark modes and CSS variables.
- Added three scenes, a player, controls and a calendar. Component previews supported filtering, search and live customization.
- Generated copyable code from the live TSX examples and introduced type checking and browser tests.
- Added shareable previews, an offline single-file website and a Skill with references, dependency inspection, asynchronous actions and a local package.
