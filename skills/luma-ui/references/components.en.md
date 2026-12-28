# Components and themes · Luma UI 0.5.0

[简体中文](components.md) · [Skill guide](guide.en.md) · [Live component reference](https://yhgcs.github.io/luma-ui/?lang=en#/components)

```tsx
import { Button, Switch } from 'luma-kit-react'
import 'luma-kit-react/style.css'
```

## Basic controls and forms

- `Button` supports `primary`, `solid`, `secondary`, `ghost` and `danger` variants. Pick `sm`, `md` or `lg` for size. Use `loading` to disable during work and `pill` for rounded ends. The default type is `button`. Set `type="submit"` explicitly in forms.
- `Card` supports `outline`, `soft`, `elevated` and `glass`. `Avatar` requires `name` and takes `src`, `fallback` and `size`. `Badge` takes `tone`, `dot` and children.
- `Input`, `Textarea` and `Select` accept native `value`, `defaultValue` and `onChange(event)`. Use `label`, `hint` and `error` for associated text. `Input` supports `leading` and `trailing`. Supply option children or `options={[{ value, label, disabled }]}` for a single selection. `className` applies to the field wrapper and `ref` points to the native control.
- `Checkbox` and `Switch` use `label`, `checked` with `onCheckedChange(boolean)` or `defaultChecked`. Both accept native `onChange`. Switch tones are `accent` and `success`.
- `Slider` and `Stepper` take a numeric `value` with `onValueChange(number)` or `defaultValue`. They support `min`, `max`, `step` and `disabled`. Default ranges are 0–100 and 0–99 respectively. Label Slider via `aria-label` or an external label. Stepper requires `label`. From 0.3.0, set `labels={{ decrease: 'Decrease quantity', increase: 'Increase quantity' }}` to provide localized names for both buttons.
- `Segmented` requires `label` and `options` with labels, unique string values and optional disabled flags. Use `stretch` to fill the row. `Tabs` takes `label` and `items` that also include `content`. Both accept `value` with `onValueChange(string)` or `defaultValue`. Use Left, Right, Home and End.
- `Accordion` takes `items={[{value, title, content}]}`. Its `value`, `defaultValue` and `onValueChange` always use string arrays. Set `multiple` to allow several open panels.
- `Calendar` takes dates, a `locale`, `weekStartsOn` (0 for Sunday, 1 for Monday by default) and `value` or `defaultValue`. `onValueChange(date)` returns local noon. Read the local year, month and day. Arrow keys navigate and Enter selects. Page Up/Down moves by month, with Shift by year.
- `Progress` takes `value`, `max`, `tone` and `aria-label`. `Spinner` takes `size` and `label`. Badge, Progress and Toast support neutral, accent, success, warning and danger tones.
- `Dialog` requires `open`, `onOpenChange` and `title`. Add `description` and `footer`. Backdrop dismissal is enabled by default. Update `open` on a close request. `Toast` is also controlled. Use children for the message, and `duration` in ms or 0 for manual dismissal. `Tooltip` takes `content`, one focusable child that forwards `aria-describedby`, a top or bottom `side` and a `delay` in ms.

## Motion and gestures

- `MagneticButton` uses Button props and a `strength` of 0–24 px. `TiltCard` wraps content, limits `angle` to 0–30 degrees, and offers `glare` and `disabled`.
- `FlipCard` requires `front`, `back` and `label`. Use the x or y `axis`, `flipped` with `onFlippedChange(boolean)` or `defaultFlipped`. Keep both faces static.
- `CardStack` takes `label`, `items={[{id,content}]}` and `index` with `onIndexChange(number)` or `defaultIndex`. `labels` customizes the previous and next button names.
- `Reaction` takes `label` and `active` with `onActiveChange(boolean)` or `defaultActive`. Calculate `count` in the parent. Customize `color` or set `disabled`.
- `TextReveal` takes `text`, an `effect` of rise, blur or wave, and `stagger` in ms. It runs when in view. Change its key to replay.

## Values, media and choices

- `Dial` and `Waveform` require `label`. Use `value` with `onValueChange(number)` or `defaultValue`. Both support min, max, step, disabled, color and `formatValue(n)`. Dial's size is its diameter. Waveform requires an array of amplitudes in `samples` and accepts height.
- `RangeSlider` takes a pair of numbers for `value` or `defaultValue`. `onValueChange([low, high])` receives the ordered pair. Name the range with `label` and each thumb with `labels={['Minimum', 'Maximum']}`. Supports min, max, step, formatValue and disabled.
- `ColorSwatch` takes `label`, `options={[{value,label,color,disabled}]}`, `value` with `onValueChange(string)` or `defaultValue` and sizes sm, md, lg. `Rating` takes `label`, a numeric `value` with `onValueChange(number)` or `defaultValue`. Set `max` from 1 to 10. A score of 0 means unrated. Both support `disabled`.
- `ImageCompare` takes `label`, `before` and `after`. Use images, SVG or canvas. Supply a numeric `aspectRatio` and a pair of captions as `labels`. Control the visible percentage of the left image (0–100) via `value` with `onValueChange(number)` or `defaultValue`.

## Navigation and panels

- `Dock` takes `label` and `items={[{value,label,icon,disabled}]}`. Use `value` with `onValueChange(string)` or `defaultValue`. `magnification` spans 0–0.82. Arrow keys move focus and Enter or Space selects.
- `Steps` requires `label`, a string array of `items` and a zero-based `current`. Supply `onStepChange(index)` for revisiting completed steps. Validate the current step in the parent.
- `ActionMenu` takes `label`, `trigger`, `items={[{value,label,icon,disabled,danger}]}` and `onSelect(value)`. Use text or icons for the trigger and include any visible text in the label. `align` accepts start or end.
- `Sheet` takes `open`, `onOpenChange`, `title` and children. It supports description, footer, closeLabel, closeOnBackdrop and width. Set `side` to right, left or bottom. Drag a bottom sheet's handle to dismiss.

## Data display

- `RollingNumber` takes a numeric `value` and optional decimals, minDigits, group, locale and duration. Put units next to it.
- `ActivityRings` takes `label` and `rings={[{label,value,max,color,endColor}]}`. Each ring has its own range with max defaulting to 100. Set size, thickness or center children.
- `TrendChart` and `Heatmap` take `label`, `data={[{label,value}]}`, `index` with `onIndexChange(number)` or `defaultIndex`, `color` and `formatValue(n)`. TrendChart takes height and area. Heatmap fills columns with 7 rows by default. Use max to share a color scale.

## New in 0.5.0

### Materials and structure

- `AnalogClock` takes a `label`. Leave `seconds` unset for live time, optionally with a fixed UTC `offsetMinutes`. Set seconds since midnight to freeze a preview. Style it with `dial`, `ink`, `accent`, `signature` and `numerals`.
- `MaterialPicker` and `CardFan` take a `label`, `items` and `value + onValueChange(string)` or `defaultValue`. Each item has a unique `value`, `label` and optional `disabled`. Swatches add `color` and `finish` (metal, matte, woven, pearl). Set `showLabels` to display names. Cards add non-interactive `content`. Set `angle` on the fan.
- `ExplodedView` needs a `label` and decorative `layers` from back to front. Use numeric `value + onValueChange` or `defaultValue` for separation, normally 0–100. Adjust `tilt`, `spread`, `min`, `max`, `step` or `formatValue`. Keep buttons outside the view.
- `MorphPanel` uses `summary` as its trigger and children as its body. `Envelope` takes `label`, optional `color` and `seal`, and a static note as children. Both support `open + onOpenChange(boolean)` or `defaultOpen`.

### Drawing and feedback

- `SignaturePad` needs `label`. Its `value` or `defaultValue` is a readonly `SignatureStroke[]`, each stroke a list of `[x,y]` points in a 300 × 112 space. `onValueChange` returns all strokes. Set `ink`, `weight`, `undoLabel` and `clearLabel`. Use Space to start or end a stroke and arrows to move. Explain any persistence of personal signatures before storing them.
- `InkStamp` uses `label`, children and `pressed + onPressedChange(boolean)` or `defaultPressed`. Style the impression with `ink` and `angle`.
- `PixelCanvas` needs `label` and `color` (empty to erase). Use a row-major color array for `value` or `defaultValue`. `onValueChange(string[])` commits each stroke. Toggle `grid`. `SpritePlayer` accepts an array of these `frames` plus `label`, `fps`, `mode` (loop, once, pingpong), `paused`, `startFrame` and `onFrameChange(index)`. Both take `columns` and `rows` between 1 and 64.
- `DPad` takes `label`, `labels={{up,right,down,left}}`, `repeat` and `onPress(direction)`. Use functional updates for repeated steps. `Marquee` takes `label`, `speed`, `reverse`, `fade` and `paused + onPausedChange` or `defaultPaused`. Keep duplicated children static, without duplicate IDs or focus targets.

### Weather and data

- `Sky` takes decimal `hour`, `scene` (coast, alpine, sky), `weather` (clear, cloudy, rain, snow) and `paused`. Omit `label` for decoration. `SunPath` needs `label` and uses `value + onValueChange` or `defaultValue` for 0–24 hours. `step` defaults to 0.25. Provide `sunrise` and `sunset`.
- `WindRose` takes `label`, `data` and optional `labels` clockwise from north. It selects a sector index. `RangeBrush` takes `labels={[start,end]}` and `data`. Its selection is an inclusive index pair. Both support `value + onValueChange` or `defaultValue`, `formatValue`, `accent` and `disabled`.
- `Sankey` takes `links` with `id, source, target, value` and optional `color, targetColor`. Use `paused` to stop highlights. `DonutChart` takes `data` with `id, label, value` and optional `color`, plus `gap`, `thickness` or `center`. Give both a `label` and unique string IDs as `value` or `defaultValue`. Select with `onValueChange(id)` and show units with `formatValue(number)`.
- `DataTable` needs `label`, `rows`, stable `rowKey(row)` and `columns` with `key, label, value(row)` and optional `render(row), align, sortable`. Use `sort + onSortChange` or `defaultSort` with `{key,direction}` where direction is asc or desc.
- `Combobox` uses `label`, `items=[{label,value,keywords?,disabled?}]` and `value + onValueChange(string)` or `defaultValue`. Keywords are strings in an array. Localize `placeholder` and `emptyLabel`. Only confirmed selections commit.

## New in 0.4.0

Open a component for prop types and runnable examples. For interaction contracts, see [motion and keyboard controls](motion.en.md).

### [Astra · Deep space](https://yhgcs.github.io/luma-ui/?lang=en#/examples/astra)

- [Planet](https://yhgcs.github.io/luma-ui/?lang=en#/components/planet) Rotate a shaded sphere to inspect the surface at different longitudes. `label`, `value / defaultValue`, `onValueChange`, `surface`, `rings`, `size`, `disabled`. Drag or use arrow keys to rotate. Page Up and Page Down turn by 15°. The globe and rings render locally.
- [Starfield](https://yhgcs.github.io/luma-ui/?lang=en#/components/starfield) Move the vanishing point through a field of stars at different depths. `count`, `speed`, `color`, `paused`, `interactive`. Set the parent height. The vanishing point follows the pointer. Motion pauses offscreen and for reduced motion.
- [Compass](https://yhgcs.github.io/luma-ui/?lang=en#/components/compass) Scrub through bearings on a continuous scale that wraps at north. `label`, `value / defaultValue`, `onValueChange`, `directions`, `disabled`. Use arrows for small changes and Home for north. Share a bearing with Planet to synchronize both controls.
- [RadialMenu](https://yhgcs.github.io/luma-ui/?lang=en#/components/radialmenu) Fan actions out from a central button and navigate around the circle. `label`, `trigger`, `items`, `onSelect`, `radius`. Use icons or short labels. Arrow keys move around the circle and Escape returns to the trigger.

### [Fizz · Soda studio](https://yhgcs.github.io/luma-ui/?lang=en#/examples/fizz)

- [LiquidGauge](https://yhgcs.github.io/luma-ui/?lang=en#/components/liquidgauge) Watch two waves rise and settle as a value changes. `label`, `value`, `color`, `shape`, `size`, `bubbles`, `paused`, `children`. Use a value from 0 to 100 and fill to fit a custom vessel. Keep text on a contrasting background.
- [PeelSticker](https://yhgcs.github.io/luma-ui/?lang=en#/components/peelsticker) Peel back the lower corner to reveal the content underneath. `label`, `children / reveal`, `open / defaultOpen`, `onOpenChange`, `size`, `disabled`. Drag the lower corner, click or press Space. Keep the underlying content non-interactive.
- [ChoiceChips](https://yhgcs.github.io/luma-ui/?lang=en#/components/choicechips) Combine options as chips and remove selections even at the limit. `label`, `options`, `value / defaultValue`, `onValueChange`, `limit`, `disabled`. Selected chips stay removable at the limit. Keep values stable when translating labels.
- [ConfettiButton](https://yhgcs.github.io/luma-ui/?lang=en#/components/confettibutton) Launch a spray of tumbling confetti on activation. `children`, `particles`, `colors`, `onClick`, `disabled`. Click or press Enter to celebrate. Call preventDefault in onClick to skip the burst while an action is pending.

### [Folio · Butterfly folio](https://yhgcs.github.io/luma-ui/?lang=en#/examples/folio)

- [PageTurn](https://yhgcs.github.io/luma-ui/?lang=en#/components/pageturn) Drag the page edge or press the arrow keys to turn illustrated pages. `label`, `items`, `index / defaultIndex`, `onIndexChange`, `controls`, `labels`. Drag left past a quarter of the page and release. Arrow keys, Home and End also turn pages.
- [Filmstrip](https://yhgcs.github.io/luma-ui/?lang=en#/components/filmstrip) Browse thumbnails on a scrolling strip that keeps the selection in view. `label`, `items`, `index / defaultIndex`, `onIndexChange`, `size`. Scroll and select a frame or use arrow keys. Keep thumbnails free of interactive controls.
- [Magnifier](https://yhgcs.github.io/luma-ui/?lang=en#/components/magnifier) Move a circular lens across an image to inspect fine details. `label`, `src / alt`, `zoom / size`, `active / defaultActive`, `onActiveChange`. Click to toggle the lens. Move with the pointer or arrows, press Home to center and Escape to close.
- [Hotspots](https://yhgcs.github.io/luma-ui/?lang=en#/components/hotspots) Anchor notes to an image and tap a marker to inspect its details. `label`, `children`, `points`, `value / defaultValue`, `onValueChange`. Tap the same marker or press Escape to dismiss it. Use percentage coordinates to follow image resizing.

### [Relay · Text workflow](https://yhgcs.github.io/luma-ui/?lang=en#/examples/relay)

- [FlowCanvas](https://yhgcs.github.io/luma-ui/?lang=en#/components/flowcanvas) Drag nodes and trace the order of operations along animated connections. `label`, `nodes / defaultNodes`, `onNodesChange`, `edges`, `value / defaultValue`, `onValueChange`, `height / nodeWidth`, `movable / animated`, `snap`. Drag a node or move it with arrow keys. Hold Shift for larger steps. Coordinates exclude the canvas margins.
- [SplitPane](https://yhgcs.github.io/luma-ui/?lang=en#/components/splitpane) Drag a divider or use the keyboard to resize adjacent panels. `label`, `first / second`, `direction`, `value / defaultValue`, `onValueChange`, `min / max`. Drag or use arrows to resize. Double-click or press Enter to reset. Give a vertical split a height.
- [TreeView](https://yhgcs.github.io/luma-ui/?lang=en#/components/treeview) Open nested groups and move through the hierarchy with arrow keys. `label`, `items`, `value / defaultValue`, `onValueChange`, `expanded / defaultExpanded`, `onExpandedChange`. Left and Right navigate branches. Up and Down move focus. Jump by initial or press Enter to select a leaf.
- [LogStream](https://yhgcs.github.io/luma-ui/?lang=en#/components/logstream) Follow incoming messages and pause automatic scrolling to read older entries. `label`, `entries`, `height`, `following / defaultFollowing`, `onFollowingChange`, `labels`. New entries follow automatically. Scroll up to pause, then resume to jump to the latest line. Keep row ids stable.

### [Ridge · Trail planner](https://yhgcs.github.io/luma-ui/?lang=en#/examples/ridge)

- [PanZoom](https://yhgcs.github.io/luma-ui/?lang=en#/components/panzoom) Pan a surface, pinch to zoom or explore with the keyboard. `label`, `children`, `value / defaultValue`, `onValueChange`, `maxScale`, `controls / labels`, `disabled`. Double-click, pinch or hold Alt and scroll to zoom. Use + and − to scale, arrows to pan, and Home to reset.
- [PathProgress](https://yhgcs.github.io/luma-ui/?lang=en#/components/pathprogress) Drag a cursor along a custom route and measure progress by path length. `label`, `points`, `track / thickness`, `value / defaultValue`, `onValueChange`, `step`, `formatValue`, `color`, `disabled`. Drag along the route or use the arrows. Size the parent and supply the path in percentage coordinates.
- [ElevationChart](https://yhgcs.github.io/luma-ui/?lang=en#/components/elevationchart) Read interpolated heights along a filled profile with a movable cursor. `label`, `values`, `formatHeight`, `height`, `value / defaultValue`, `onValueChange`, `step`, `formatValue`, `color`, `disabled`. Tap or drag to inspect interpolated values. Pass evenly spaced samples and share progress with a route.
- [TimePicker](https://yhgcs.github.io/luma-ui/?lang=en#/components/timepicker) Set hours and minutes with analog hands or arrow keys. `label`, `labels`, `value / defaultValue`, `onValueChange`, `minuteStep`, `size`, `disabled`. Use the outer ring for 1–12 and the inner ring for 13–23 and midnight. Enter switches units. Arrows adjust the time.

## New in 0.3.0

### Light and spatial controls

- [PowerButton](https://yhgcs.github.io/luma-ui/?lang=en#/components/powerbutton) Press a tactile, backlit button to toggle the power. `label`, `pressed / defaultPressed`, `onPressedChange`, `size`, `color`, `disabled`. Keep the label stable. Use aria-pressed for state and provide a visible status next to the button.
- [XYPad](https://yhgcs.github.io/luma-ui/?lang=en#/components/xypad) Drag the crosshair to adjust two independent parameters at once. `label`, `labels`, `value / defaultValue`, `onValueChange`, `grid`, `height`, `color`, `disabled`. Both axes run from 0 to 100, from the lower left. Tab between axes and fine-tune with arrow keys.
- [ColorWheel](https://yhgcs.github.io/luma-ui/?lang=en#/components/colorwheel) Move around the wheel for hue and toward the center for less saturation. `label`, `labels`, `value / defaultValue`, `onValueChange`, `lightness`, `size`, `disabled`. Hue runs clockwise. Move from neutral at the center to full saturation at the rim. Set lightness separately.
- [LevelFader](https://yhgcs.github.io/luma-ui/?lang=en#/components/levelfader) Drag the illuminated fader vertically to adjust intensity or gain. `label`, `value / defaultValue`, `onValueChange`, `min / max / step`, `formatValue`, `segments`, `showValue`, `height`, `color`, `disabled`. Use matching heights and scales for adjacent channels. Adjust with Up, Down, Page Up and Page Down.
- [CoverFlow](https://yhgcs.github.io/luma-ui/?lang=en#/components/coverflow) Swipe between covers. A quick flick carries you to the next one. `label`, `items`, `index / defaultIndex`, `onIndexChange`, `size`, `disabled`. Each cover is a button. Use non-interactive content. Tap a side cover, swipe or press an arrow key to switch.

### Railway and confirmation

- [WheelPicker](https://yhgcs.github.io/luma-ui/?lang=en#/components/wheelpicker) Flick the wheel vertically to snap the selected item to the center. `label`, `items`, `index / defaultIndex`, `onIndexChange`, `rows`, `itemHeight`, `disabled`. Flick to coast through options. Reduced motion removes inertia. Tap or use the arrow keys for exact selection.
- [SeatMap](https://yhgcs.github.io/luma-ui/?lang=en#/components/seatmap) Pick seats across aisles while skipping unavailable places. `label`, `rows`, `unavailable`, `value / defaultValue`, `onValueChange`, `limit`, `disabled`. Use null for aisles. Arrows skip gaps and unavailable seats. With a limit of one, a new seat replaces the previous one.
- [RouteMap](https://yhgcs.github.io/luma-ui/?lang=en#/components/routemap) Choose stops along a curved path and track the distance covered. `label`, `stops`, `index / defaultIndex`, `onIndexChange`, `color`, `disabled`. For short itineraries. Use compact station labels, then show the full stop name and time below.
- [SlideConfirm](https://yhgcs.github.io/luma-ui/?lang=en#/components/slideconfirm) Slide all the way to confirm. Release early to return to the start. `label`, `confirmLabel / successLabel`, `confirmed / defaultConfirmed`, `onConfirmedChange`, `disabled`. Slide past 90% and release, tap twice, or focus and press Enter or Space. Handle any transaction in your app.
- [SplitFlap](https://yhgcs.github.io/luma-ui/?lang=en#/components/splitflap) Watch each mechanical tile flip as the message changes. `text`, `label`, `size`, `duration`. Use for short codes or times. Only changed tiles flip. Screen readers receive the entire message.

### Creative editing

- [BezierEditor](https://yhgcs.github.io/luma-ui/?lang=en#/components/beziereditor) Drag two control points to adjust acceleration and overshoot. `label`, `value / defaultValue`, `onValueChange`, `progress`, `disabled`. Drag handles to edit a CSS easing curve. Tab through four coordinates. X spans 0–1 and Y spans −0.5–1.5 for overshoot.
- [Scrubber](https://yhgcs.github.io/luma-ui/?lang=en#/components/scrubber) Drag the scale or tap a tick to fine-tune the reading. `label`, `value / defaultValue`, `onValueChange`, `min / max / step`, `formatValue`, `tickSpacing`, `majorEvery`, `disabled`. The value increases as the scale moves left. Tap, drag or use the arrow keys.
- [GradientEditor](https://yhgcs.github.io/luma-ui/?lang=en#/components/gradienteditor) Move stops, add or remove colors, and preview the gradient as you edit. `label`, `value / defaultValue`, `onValueChange`, `maxStops`, `labels`, `disabled`. Drag stops and use the color well to edit the selected one. New stops split the widest gap. Keep at least two.
- [TransformBox](https://yhgcs.github.io/luma-ui/?lang=en#/components/transformbox) Move content on a canvas and drag the corner handles to rotate or resize. `label`, `children`, `value / defaultValue`, `onValueChange / onCommit`, `handles`, `labels`, `disabled`. Give the parent a height. Drag to move, rotate at the top left or scale at the bottom right. Tab through all four parameters.
- [KineticType](https://yhgcs.github.io/luma-ui/?lang=en#/components/kinetictype) Animate type along a wave or an arc, or stretch individual letters. `text`, `effect`, `amplitude`, `progress`, `duration`. For short headings. Inherits the surrounding typeface. Plays once unless driven by progress.

### Planning and commands

- [WeekStrip](https://yhgcs.github.io/luma-ui/?lang=en#/components/weekstrip) Browse dates by week, with dots under days that have plans. `label`, `value / defaultValue`, `onValueChange`, `marks`, `locale / weekStartsOn`, `labels`. Use Left and Right to move by day and Page Up and Page Down by week. Local dates preserve the weekday across months.
- [BarChart](https://yhgcs.github.io/luma-ui/?lang=en#/components/barchart) Select a bar to see its value and compare changes above and below zero. `label`, `data`, `index / defaultIndex`, `onIndexChange`, `formatValue`, `height`, `color`. Zero is positioned automatically. Arrow through values for precise comparisons in addition to color.
- [SwipeActions](https://yhgcs.github.io/luma-ui/?lang=en#/components/swipeactions) Swipe a row to reveal quick actions such as archive and delete. `label`, `children`, `actions`, `onAction`, `open / defaultOpen`, `onOpenChange`. Swipe away from the trailing edge or use the menu button. Press Escape to close. Offer undo for destructive actions.
- [ReorderList](https://yhgcs.github.io/luma-ui/?lang=en#/components/reorderlist) Drag a handle to reorder the list, or move an item with the arrow keys. `label`, `items`, `onOrderChange`, `labels`, `disabled`. Drag a handle to reorder and press Escape to cancel. You can also use the arrow keys or tap the handle for move buttons. Apply the new order in the parent.
- [CommandPalette](https://yhgcs.github.io/luma-ui/?lang=en#/components/commandpalette) Filter commands by keyword and press Enter to run the selected action. `title`, `open / onOpenChange`, `commands`, `onSelect`, `placeholder / empty / closeLabel`. Use Up and Down, Enter to run, and Escape to close. Bind the opening shortcut in the host to avoid collisions.

## Themes and localization

The library uses the `luma` cascade layer. Scope overrides to a theme boundary or an inner container. `--lu-accent` controls the main fill, `--lu-on-accent` its text, and `--lu-accent-ink` highlighted text and focus outlines. Surface tokens include `--lu-bg`, `--lu-panel` and `--lu-soft`. Text tokens include `--lu-ink` and `--lu-muted`. Supply a unit for `--lu-radius`.

```css
.preferences {
  --lu-radius: 16px;
  --lu-accent: #00765d;
  --lu-on-accent: #fff;
  --lu-accent-ink: #00765d;
}
[data-luma-theme='dark'] .preferences {
  --lu-accent-ink: #67dfbf;
}
```

Use your app's own translation system for strings, including accessible names. Set `locale` on Calendar and RollingNumber when needed. Use `closeLabel` for dismiss buttons, `labels` for paired controls, `formatLabel` for star ratings and `formatValue` for units. The [live examples](https://yhgcs.github.io/luma-ui/?lang=en#/components) include localized snippets. Explore [20 additions](https://yhgcs.github.io/luma-ui/?lang=en#/components?group=new) or the [motion collection](https://yhgcs.github.io/luma-ui/?lang=en#/components?group=motion).
