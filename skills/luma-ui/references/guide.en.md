# Luma UI with Codex

[简体中文](../SKILL.md) · [Components](https://yhgcs.github.io/luma-ui/?lang=en#/components) · [Examples](https://yhgcs.github.io/luma-ui/?lang=en#/examples) · [Install the Skill](https://yhgcs.github.io/luma-ui/?lang=en#/skill) · [Source](https://github.com/yhgcs/luma-ui)

## Choose a starting point

- To start with one of the 20 working apps, read [the examples guide](pages.en.md). Run `node <skill-dir>/scripts/create-example.mjs <template-id> <new-folder>`. The script creates a new React 19 project from local files. Use `atelier` for a watch configurator, `grid` for the energy dashboard or `pico` for pixel animation. Install the dependencies, build the project and try the main flow in a browser.
- A bare copy of this directory from GitHub omits bundled assets. Install the complete Skill from the website or run `npm ci` and `npm run bundle` in the repository first.
- For an existing app, follow the steps below. Reuse only the needed code from `assets/examples/src/showcase`, including imported helpers, assets and styles. Keep the host app's entry point and lockfile.
- For a single component, see the [component reference](components.en.md). For gestures, transitions, animated numbers and charts, also read [motion and keyboard controls](motion.en.md) and [MotionPanel.tsx](MotionPanel.tsx).

## Integrate into an existing project

1. Inspect the app entry point, components, lockfile and conventions. Establish which page, theme or library behavior the user wants to change. Keep existing business logic intact. Consuming the library normally requires no changes to its source.
2. From the target app run `node <skill-dir>/scripts/inspect.mjs .`. This reads local metadata and assets. Check the installed version's declarations first. Version 0.1.0 includes 20 components. Versions 0.2.0, 0.3.0 and 0.4.0 include 40, 60 and 80 respectively. Verify the upgrade scope before adding newer components. This repository's own site uses workspaces and Vite aliases.
3. When adding Luma UI, check React and React DOM compatibility. The 100 components in 0.5.0 support React 18 from 18.2, and React 19. Follow the project's package manager and version policy. Run `npm install luma-kit-react` or pin `luma-kit-react@0.5.0` to match these examples. For an older preview package, migrate the dependency name, imports and stylesheet together within the agreed scope.
4. For local distribution, copy `assets/luma-kit-react-0.5.0.tgz` from the installed Skill to a tracked path such as `vendor/`, then run `npm install ./vendor/luma-kit-react-0.5.0.tgz`. Keep the archive. Avoid machine-specific dependency paths and overwriting an unrelated file. Resolve incompatible React peer versions before installation.
5. Use named imports from `luma-kit-react`. Load `luma-kit-react/style.css` once at the app's global style entry. Stateful or interactive examples need a client boundary in React Server Components. Respect existing routing, localization, validation and data fetching.

## Compose and customize

- [DaylightPanel.tsx](DaylightPanel.tsx) uses one hour to animate a landscape. Use sample indices for a time range and stable IDs to share selections across sorted tables and charts. In drawing tools, group a stroke into one undo step. Verify input cancellation, transparent pixels and reduced motion in the preview and export.
- [PlanetPanel.tsx](PlanetPanel.tsx) shares one angle between Planet and Compass. See [gesture patterns](motion.en.md) for maps, image inspection, workflow editors and activity logs. Read [app templates](pages.en.md) for persistence and test flows.
- [LightPanel.tsx](LightPanel.tsx) links the power, hue, saturation and brightness controls without erasing values on power-off. Check [motion and keyboard controls](motion.en.md) before adding a two-axis input, slide confirmation, drag sorting or a motion export.
- Choose real exports from the [reference](components.en.md). See [NotificationSettings.tsx](NotificationSettings.tsx) for switches, sliders, dialog confirmation, async saving and errors. Compose missing business controls with semantic HTML and existing primitives.
- Give each state one owner. Controlled components use the current value and a callback. Uncontrolled components take an initial value. Preserve submit, cancel, errors, disabled states and focus restoration. Keep demo data distinct from persisted records.
- Scope `--lu-*` variables to the relevant container. Use the app's existing theme source and set `data-luma-theme="dark"` or `"light"` as needed. Check text, focus rings and disabled controls against the actual background, especially on glass.
- Keep stored IDs, field values and user input stable across locales. Translate labels, format dates and numbers for the active language, and test both keyboard and touch.
- When extending this library, update the public exports, styles, gallery, controls, example, API docs, translations, Skill references and tests. Follow the repository's [contribution guide](https://github.com/yhgcs/luma-ui/blob/main/CONTRIBUTING.en.md).

## Verify

Run the target project's type checks, relevant tests and build. Exercise affected paths on narrow screens, in both themes, with keyboard navigation, with reduced motion and after a failed operation. Test local archives from a different directory. Report the integration points, implemented behavior and any unverified environments.
