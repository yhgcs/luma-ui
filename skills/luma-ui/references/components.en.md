# Components and themes · Luma UI 0.2.0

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
- `Slider` and `Stepper` take a numeric `value` with `onValueChange(number)` or `defaultValue`. They support `min`, `max`, `step` and `disabled`. Default ranges are 0–100 and 0–99 respectively. Label Slider via `aria-label` or an external label. Stepper requires `label`.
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
