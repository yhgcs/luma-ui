<p align="center"><a href="README.md">简体中文</a>　·　<strong>English</strong></p>

<h1 align="center"><img src="docs/demos/luma.svg" alt="" width="38" height="38" align="center"> Luma UI</h1>

<p align="center"><strong>40 React components, four working apps and a Codex Skill.</strong><br>Tune the props, copy the running TSX or start with a complete app.</p>

<p align="center">
  <a href="https://yhgcs.github.io/luma-ui/?lang=en#/">Website</a>&nbsp;·&nbsp;<a href="https://yhgcs.github.io/luma-ui/?lang=en#/components">Components</a>&nbsp;·&nbsp;<a href="https://yhgcs.github.io/luma-ui/?lang=en#/examples">Examples</a> &emsp;
  <a href="https://yhgcs.github.io/luma-ui/?lang=en#/docs">Docs</a>&nbsp;·&nbsp;<a href="https://yhgcs.github.io/luma-ui/?lang=en#/skill">AI&nbsp;Skill</a>&nbsp;·&nbsp;<a href="https://www.npmjs.com/package/luma-kit-react">npm</a>
</p>

<a href="https://yhgcs.github.io/luma-ui/?lang=en#/components"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/demos/components-en.webp"><img src="docs/demos/components-en.gif" width="100%" alt="Six live Luma UI interactions. Tilt the pass, fill the rings, flip a boarding pass, compare images, turn a dial and swipe the stack."></picture></a>

<p align="center">
  <a href="https://yhgcs.github.io/luma-ui/?lang=en#/components/tiltcard">TiltCard</a> · <a href="https://yhgcs.github.io/luma-ui/?lang=en#/components/activityrings">ActivityRings</a> · <a href="https://yhgcs.github.io/luma-ui/?lang=en#/components/flipcard">FlipCard</a><br>
  <a href="https://yhgcs.github.io/luma-ui/?lang=en#/components/imagecompare">ImageCompare</a> · <a href="https://yhgcs.github.io/luma-ui/?lang=en#/components/dial">Dial</a> · <a href="https://yhgcs.github.io/luma-ui/?lang=en#/components/cardstack">CardStack</a>
</p>

## Quick start

Install in an existing React app. Luma UI supports React and React DOM 18.2–18.x or 19.x, includes TypeScript declarations and uses native browser APIs for motion.

```sh
npm install luma-kit-react
```

Load the stylesheet once at the app entry. Turn off alerts and switch them back on. The slider remembers its position.

```tsx
'use client'

import { useState } from 'react'
import { Card, Slider, Switch } from 'luma-kit-react'
import 'luma-kit-react/style.css'

export default function Preferences() {
  const [enabled, setEnabled] = useState(true)
  return (
    <Card style={{ display: 'grid', gap: 16, maxWidth: 360 }}>
      <Switch label="Allow alerts" checked={enabled} onCheckedChange={setEnabled} />
      <Slider aria-label="Alert volume" defaultValue={65} disabled={!enabled} />
    </Card>
  )
}
```

Set `data-luma-theme="dark"` on a page or container. Try the [theme editor](https://yhgcs.github.io/luma-ui/?lang=en#/docs) and copy the generated CSS into your project.

## Four apps to try

Open an app by clicking its recording. Choose **View source** to read the running code, jump to a component or download a standalone React project.

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://yhgcs.github.io/luma-ui/?lang=en#/examples/shop"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/demos/shop-en.webp"><img src="docs/demos/shop-en.gif" width="100%" alt="Aural changes from pearl to moss and graphite, selects the Travel Kit and opens the bag"></picture></a>
      <br><br>
      <a href="https://yhgcs.github.io/luma-ui/?lang=en#/examples/shop"><strong>Aural · Headphone store ↗</strong></a>
      <p>Choose a finish and package, then try a simulated checkout.</p>
    </td>
    <td width="50%" valign="top">
      <a href="https://yhgcs.github.io/luma-ui/?lang=en#/examples/studio"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/demos/studio-en.webp"><img src="docs/demos/studio-en.gif" width="100%" alt="Lenso applies a monochrome preset, slides the divider, then tries teal and warm tones"></picture></a>
      <br><br>
      <a href="https://yhgcs.github.io/luma-ui/?lang=en#/examples/studio"><strong>Lenso · Photo studio ↗</strong></a>
      <p>Try a grade and scrub the before-and-after view. Photos stay on your device.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://yhgcs.github.io/luma-ui/?lang=en#/examples/pulse"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/demos/pulse-en.webp"><img src="docs/demos/pulse-en.gif" width="100%" alt="Pulse switches to 30 days and steps, then scrubs the chart to update the daily log"></picture></a>
      <br><br>
      <a href="https://yhgcs.github.io/luma-ui/?lang=en#/examples/pulse"><strong>Pulse · Fitness dashboard ↗</strong></a>
      <p>Scrub a 30-day trend to update the rings, heatmap and workouts together.</p>
    </td>
    <td width="50%" valign="top">
      <a href="https://yhgcs.github.io/luma-ui/?lang=en#/examples/focus"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/demos/focus-en.webp"><img src="docs/demos/focus-en.gif" width="100%" alt="Still starts a 10-second session, spins the record, seeks and pauses the timer"></picture></a>
      <br><br>
      <a href="https://yhgcs.github.io/luma-ui/?lang=en#/examples/focus"><strong>Still · Focus player ↗</strong></a>
      <p>Start a focus session, watch the needle drop and scrub through the waveform.</p>
    </td>
  </tr>
</table>

Each project includes a language switch, CSS, media and the local component package. Unzip it, run `npm install` and start it with `npm run dev`.

## Use with Codex

Run this once with Node.js 22.20+ to install the Skill, component references and all four app templates.

```sh
npx -y skills@1.12.2 add https://yhgcs.github.io/luma-ui/ -g -a codex -y
```

Try this prompt in a new Codex chat.

> Use $luma-ui to turn Pulse into a reading dashboard. Set a daily target with a dial. Update the rings and heatmap as I log books. Start a preview and test mobile and keyboard controls.

[Installation and updates](https://yhgcs.github.io/luma-ui/?lang=en#/skill) · [Components and themes](skills/luma-ui/references/components.en.md) · [Motion and keyboard](skills/luma-ui/references/motion.en.md) · [Project generator](skills/luma-ui/references/pages.en.md)

## Run locally

Use npm and Node.js 20.19+ in the 20.x line, or 22.12+.

```sh
git clone https://github.com/yhgcs/luma-ui.git
cd luma-ui
npm ci
npm run dev
```

Open the URL printed in the terminal. Search with `⌘ K` or `Ctrl K` and use the header to switch languages. Preview links preserve the language, theme and edited props.

Run `npm run offline` for a self-contained `dist/Luma-UI.html`. See the [development guide](docs/DEVELOPMENT.en.md) for testing, builds and downloads.

---

[React package](packages/ui/USAGE.en.md) · [Contributing](CONTRIBUTING.en.md) · [Changelog](CHANGELOG.en.md) · [Media credits](docs/ASSETS.en.md) · [Checksums](https://yhgcs.github.io/luma-ui/downloads/SHA256SUMS) · [MIT License](LICENSE)
