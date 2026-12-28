# Contributing to Luma UI

[简体中文](CONTRIBUTING.md) · [Overview](README.en.md) · [Development guide](docs/DEVELOPMENT.en.md)

## Local workflow

Install with `npm ci` and start the website with `npm run dev`. The dev server resolves components through a Vite alias. Consumers load the compiled ESM entry point. Run `npm run check` after making changes.

## Add a component

1. Define the component and its matching Props type in `packages/ui/src`. Export both from `components.ts`. The public `index.ts` preserves the React client boundary. Browser builds share the same exports. Use `.js` for relative imports so the compiled package loads independently. Keep React and React DOM as peer dependencies.
2. In `style.css`, use the `luma` cascade layer, `lu-` classes and CSS custom properties. Prefer native buttons, inputs and dialogs. Cover controlled and uncontrolled use, focus, disabled state, dark mode and reduced motion.
3. Register names, groups, controls and API details in `catalog.ts`, `controls.ts` and `api.ts`. Model a standalone example on `apps/site/src/examples/Switch.tsx`. Only import from React, the package, `../controls` for types and `../i18n` for `useT`. Use `settings: Settings<'Switch'>` with your component's name. The exporter serializes settings without executing user input.
4. Add interaction tests. Update both component references in `skills/luma-ui/references`, package documentation and component counts. `tests/gallery.test.tsx` checks the public exports and compiles each example with default and custom settings in both languages.
5. Inspect output after `npm run build`. If a new asset falls outside the source archive's allowlist, update `scripts/downloads.mjs` and verify the resulting ZIP.

## Translation and recordings

- Put English versions of site copy, control labels and API descriptions in `apps/site/src/locales/en.json`. In examples, use `const t = useT()` and `t('中文原文')` for static labels. Keep prop names, route IDs, option values and typed text stable.
- The standalone apps use `useCopy()` and `showcase/copy.ts`. Check state, focus, accessible names, small screens and downloaded projects in both languages.
- With the dev server running, use `node scripts/record-demos.mjs` in a second terminal. Playwright Chromium and FFmpeg create the GIFs and stills in `docs/demos`. For one recording, use a command such as `node scripts/record-demos.mjs studio en`. The script drives local demos only.
- Keep media, alt text, deep links and installation commands in sync across both READMEs.

## Add a full example

1. Put the entry point, styles and business logic in `apps/site/src/showcase`. Register its route, component dependencies and files in `cases.ts`. Add a cover and lazy entry in `Showcase.tsx`. Check global search and links from component pages.
2. Update the project manifest in `skills/luma-ui/scripts/projects.mjs` and both versions of the pages reference. Use the shared asset, notice and language interfaces and an explicit theme boundary so the same source runs independently. Include new assets in the source archive and offline site. Record provenance in [the media notes](docs/ASSETS.en.md).
3. Test the main flow, empty states, small screens and keyboard navigation. Check refresh and blocked storage. Compare the ZIP with the output of `create-example.mjs`. Install and build in a fresh directory.

## Prepare a release

Use `packages/ui/package.json` as the version source. Keep workspace dependencies, the lockfile, installation examples and release notes in sync. Install the archive into another React project and check types, styles and interaction. Compare the Skill's copy of the package with the direct download. Check CI and GitHub Pages.

1. Run `npm ci` and `npm run check` from a clean checkout. Test component pages, apps, Skill installation and downloads under the deployed subpath.
2. Use the generated `apps/site/public/downloads/luma-kit-react-<version>.tgz`. Run `npm publish --dry-run --ignore-scripts --access public <file>` and verify the name, version, contents and integrity.
3. An authorized maintainer can sign into npm and, after checking version availability, use `npm stage publish --ignore-scripts --access public <file>` with a CLI supporting [staged publishing](https://docs.npmjs.com/staged-publishing/). Review the package, version and digest in Staged Packages and complete authentication. Direct publishing is also possible when allowed by the project. Keep credentials out of source and logs.
4. Compare `npm view luma-kit-react@<version> dist.integrity` with the local artifact. Install from the registry into a clean project before tagging. Attach the package, Skill, standalone projects, offline site and matching checksums to the release.
