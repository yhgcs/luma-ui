# Luma UI

[简体中文](README.md) · [Components](https://yhgcs.github.io/luma-ui/?lang=en#/components) · [Examples](https://yhgcs.github.io/luma-ui/?lang=en#/examples) · [Guide](https://yhgcs.github.io/luma-ui/?lang=en#/docs) · [GitHub](https://github.com/yhgcs/luma-ui)

100 React components with TypeScript declarations, ESM exports, CSS custom properties, dark mode and reduced motion support. The only runtime peers are React and React DOM, versions 18.2–18.x or 19.x.

## Usage

```sh
npm install luma-kit-react
```

Load the stylesheet once in your framework's global entry. Put components with state or event handlers inside a client boundary.

```tsx
'use client'

import { useState } from 'react'
import { Button, Card, Switch } from 'luma-kit-react'
import 'luma-kit-react/style.css'

export default function Settings() {
  const [enabled, setEnabled] = useState(true)
  return (
    <Card style={{ display: 'grid', gap: 20 }}>
      <Switch label="Allow alerts" checked={enabled} onCheckedChange={setEnabled} />
      <Button variant="solid" onClick={() => setEnabled(true)}>
        Restore defaults
      </Button>
    </Card>
  )
}
```

Set `data-luma-theme="dark"` on the root or a container. The default theme is light. Styles use the `luma` cascade layer. Override `--lu-radius`, `--lu-accent`, `--lu-accent-ink` and `--lu-on-accent` locally.

## New in 0.5.0

[Try the 20 new components](https://yhgcs.github.io/luma-ui/?lang=en#/components?group=new). Explore layered materials, paper and ink, weather, pixel animation and data analysis. Edit props and copy a working TSX example.

| App                                                                                    | Components in 0.5.0                                           |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| [Atelier · Watch atelier](https://yhgcs.github.io/luma-ui/?lang=en#/examples/atelier)  | `AnalogClock`, `MaterialPicker`, `ExplodedView`, `MorphPanel` |
| [Cirrus · Weather atlas](https://yhgcs.github.io/luma-ui/?lang=en#/examples/cirrus)    | `Sky`, `SunPath`, `WindRose`, `RangeBrush`                    |
| [Posta · Postcard studio](https://yhgcs.github.io/luma-ui/?lang=en#/examples/posta)    | `Envelope`, `CardFan`, `SignaturePad`, `InkStamp`             |
| [Pico · Pixel animator](https://yhgcs.github.io/luma-ui/?lang=en#/examples/pico)       | `PixelCanvas`, `SpritePlayer`, `DPad`, `Marquee`              |
| [Kino · Short film festival](https://yhgcs.github.io/luma-ui/?lang=en#/examples/kino)  | `Marquee`, `Combobox`, `InkStamp`, `MorphPanel`               |
| [Gridline · Energy dashboard](https://yhgcs.github.io/luma-ui/?lang=en#/examples/grid) | `Sankey`, `DonutChart`, `DataTable`, `Combobox`               |
| [Crumb · Bread planner](https://yhgcs.github.io/luma-ui/?lang=en#/examples/crumb)      | `AnalogClock`, `MorphPanel`, `InkStamp`                       |

Share the hour between Sky and SunPath. The default step is 15 minutes. Use controlled values for signature or pixel history. Keep row IDs stable across sorts so a chart and table retain the same selection. See the [daylight example](https://github.com/yhgcs/luma-ui/blob/main/skills/luma-ui/references/DaylightPanel.tsx) and [interaction guide](https://github.com/yhgcs/luma-ui/blob/main/skills/luma-ui/references/motion.en.md).

## Added in 0.4.0

| App                                                                                 | New exports                                                   |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| [Astra · Deep space](https://yhgcs.github.io/luma-ui/?lang=en#/examples/astra)      | `Planet`, `Starfield`, `Compass`, `RadialMenu`                |
| [Fizz · Soda studio](https://yhgcs.github.io/luma-ui/?lang=en#/examples/fizz)       | `LiquidGauge`, `PeelSticker`, `ChoiceChips`, `ConfettiButton` |
| [Folio · Butterfly folio](https://yhgcs.github.io/luma-ui/?lang=en#/examples/folio) | `PageTurn`, `Filmstrip`, `Magnifier`, `Hotspots`              |
| [Relay · Text workflow](https://yhgcs.github.io/luma-ui/?lang=en#/examples/relay)   | `FlowCanvas`, `SplitPane`, `TreeView`, `LogStream`            |
| [Ridge · Trail planner](https://yhgcs.github.io/luma-ui/?lang=en#/examples/ridge)   | `PanZoom`, `PathProgress`, `ElevationChart`, `TimePicker`     |

Keep one owner for shared state. Pass `value` and `onValueChange` to Planet and Compass. For a route, bind PathProgress and ElevationChart to one 0–100 value. Use the same image aspect ratio across zoom levels. The [gesture guide](https://github.com/yhgcs/luma-ui/blob/main/skills/luma-ui/references/motion.en.md) lists keyboard alternatives and cancellation behavior.

## Added in 0.3.0

| Interactive example                                                               | New exports                                                       |
| --------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| [Halo · Light lab](https://yhgcs.github.io/luma-ui/?lang=en#/examples/halo)       | PowerButton, XYPad, ColorWheel, LevelFader, CoverFlow             |
| [Alto · Alpine railway](https://yhgcs.github.io/luma-ui/?lang=en#/examples/alto)  | WheelPicker, SeatMap, RouteMap, SlideConfirm, SplitFlap           |
| [Forma · Motion poster](https://yhgcs.github.io/luma-ui/?lang=en#/examples/forma) | BezierEditor, Scrubber, GradientEditor, TransformBox, KineticType |
| [Orbit · Daily planner](https://yhgcs.github.io/luma-ui/?lang=en#/examples/orbit) | WeekStrip, BarChart, SwipeActions, ReorderList, CommandPalette    |

For localized Stepper controls, supply `labels={{ decrease: 'Decrease quantity', increase: 'Increase quantity' }}`. The existing `label` still names the input. Earlier projects can keep their imports and stylesheet.

## Other exports

| Group                | Components                                                                       |
| -------------------- | -------------------------------------------------------------------------------- |
| Basics               | Button, Badge, Avatar, Card                                                      |
| Forms                | Input, Textarea, Select, Checkbox, Switch, Slider, Stepper                       |
| Navigation           | Segmented, Tabs, Dock, Steps, ActionMenu                                         |
| Motion               | MagneticButton, TiltCard, FlipCard, Reaction, TextReveal, CardStack              |
| Interactive controls | Dial, RangeSlider, ColorSwatch, Rating, ImageCompare, Waveform                   |
| Data display         | Calendar, Accordion, Progress, RollingNumber, ActivityRings, TrendChart, Heatmap |
| Feedback             | Dialog, Toast, Tooltip, Spinner, Sheet                                           |

Each component has a named props type such as `ButtonProps`. Dialog and Sheet use the native `<dialog>` element. Glass surfaces fall back to a solid fill when backdrop blur is unavailable.

## Interaction and accessibility

Motion respects `prefers-reduced-motion`. Give charts, waveforms and dials descriptive labels and units. Keep keyboard focus visible. Interactions use native pointer events, CSS and browser animation APIs. Waveform takes samples and progress while the parent controls playback. ImageCompare takes two layers, including images or canvases.

## Codex Skill

[Install the optional Skill](https://yhgcs.github.io/luma-ui/?lang=en#/skill) separately for reference material and 20 standalone React templates. Installing the library leaves your skills directory untouched.

[MIT License](https://github.com/yhgcs/luma-ui/blob/main/LICENSE)
