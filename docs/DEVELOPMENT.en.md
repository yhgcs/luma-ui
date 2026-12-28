# Development and distribution

[简体中文](DEVELOPMENT.md) · [Overview](../README.en.md) · [Contributing](../CONTRIBUTING.en.md)

## Run the website

Use Node.js 20.19+ in the 20.x line, or 22.12+, and npm. Run workspace commands from the repository root.

```sh
git clone https://github.com/yhgcs/luma-ui.git
cd luma-ui
npm ci
npm run dev
```

Open the URL printed in the terminal, normally [127.0.0.1:5173](http://127.0.0.1:5173/?lang=en). The website imports the library source directly. Downloads are built on start and during production builds. Use `npm run bundle` to refresh them after editing a component or guide.

For a portable preview, run `npm run offline`. Open `dist/Luma-UI.html` directly in a browser. The file includes both languages, components, apps, images, music and downloads. Its local preview links contain a filesystem path and work only where that path exists.

- On the [overview](https://yhgcs.github.io/luma-ui/?lang=en#/), change scenes, brightness and volume, play an original track or choose a date. Swipe between cards on mobile. Press Esc to leave immersive mode.
- [Components](https://yhgcs.github.io/luma-ui/?lang=en#/components) has 60 live examples, including [20 additions](https://yhgcs.github.io/luma-ui/?lang=en#/components?group=new) and a [motion collection](https://yhgcs.github.io/luma-ui/?lang=en#/components?group=motion). Use ⌘ K or Ctrl K to search. Open a component to customize props, change the preview theme and copy TSX. Preview links include language, edited props and appearance. Form data typed inside the example stays private.
- In [Examples](https://yhgcs.github.io/luma-ui/?lang=en#/examples), switch apps, read source files, follow component links or download a standalone project.
- [Get started](https://yhgcs.github.io/luma-ui/?lang=en#/docs) includes installation, an interactive switch, a linked lighting panel and a theme editor.
- The [Skill page](https://yhgcs.github.io/luma-ui/?lang=en#/skill) offers an installer, project generation commands and live reading-goal and notification panels.

Use `?lang=en#/docs` or `?lang=zh#/docs` for a language-specific link. Without a parameter the site uses your saved language, then English for English-language browsers and Chinese otherwise. Language changes preserve edits in place. Theme and favorite tracks are stored locally. Brightness and volume affect the demo. Audio starts on user interaction.

## Build an app from an example

[![The eight interactive apps](examples.en.webp)](https://yhgcs.github.io/luma-ui/?lang=en#/examples)

| Added in 0.3.0                                                                  | Interaction                                                                       | Template |
| ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | -------- |
| [Halo Light lab](https://yhgcs.github.io/luma-ui/?lang=en#/examples/halo)       | Tune color, intensity and direction. Save a scene in the lamp simulator.          | `halo`   |
| [Alto Alpine railway](https://yhgcs.github.io/luma-ui/?lang=en#/examples/alto)  | Choose a train and seats, slide to book, then download or cancel a sample ticket. | `alto`   |
| [Forma Motion poster](https://yhgcs.github.io/luma-ui/?lang=en#/examples/forma) | Shape type, color and timing. Export a PNG, SVG still or looping SVG animation.   | `forma`  |
| [Orbit Daily planner](https://yhgcs.github.io/luma-ui/?lang=en#/examples/orbit) | Plan the week, reorder, reschedule and search tasks stored in your browser.       | `orbit`  |

Choose **View source → Download project**. Unzip the project and run `npm install` and `npm run dev`. Each project includes React 19 and Vite configuration, TypeScript, component styles, a local package, demo assets and English and Chinese copy. Alternatively, from a local clone run the following.

```sh
npm run bundle
node skills/luma-ui/scripts/create-example.mjs halo ./halo-demo
cd halo-demo
npm install
npm run dev
```

Substitute `halo`, `alto`, `forma`, `orbit`, `shop`, `studio`, `pulse` or `focus` and a new target directory. Installing the toolchain requires registry access or an npm cache. See [app behavior and limits](../skills/luma-ui/references/pages.en.md).

## Install or update the Skill

For Node.js 22.20+ and [skills CLI](https://github.com/vercel-labs/skills), the command below reads the [discovery index](https://yhgcs.github.io/luma-ui/.well-known/agent-skills/index.json), checks the SHA-256 digest and installs the full Skill into `~/.agents/skills/luma-ui`. Omit `-g` for a local installation.

```sh
npx -y skills@1.12.2 add https://yhgcs.github.io/luma-ui/ -g -a codex -y
```

Back up any local edits before running `npx -y skills@1.12.2 update luma-ui -g` for a global CLI installation. The Skill includes the package, references and eight templates. Choose a single installation path to avoid duplicate Skills.

- [Download the Skill ZIP](https://yhgcs.github.io/luma-ui/downloads/luma-ui-skill.zip) and extract its directory into `$CODEX_HOME/skills` or `~/.codex/skills`. Preserve existing custom files.
- From a clone run `npm ci` and `npm run skill:install`. The installer skips identical content and stops on differences. Use `npm run skill:update` to back up a recognized installation to `skill-backups/` in the Codex directory before updating.
- For a release snapshot, download the standalone installer from [Releases](https://github.com/yhgcs/luma-ui/releases) and verify its digest. Run `npx -y file:./luma-ui-skill-0.3.0.tgz` in the same directory. Append `--update` for a backup and upgrade.

Try a new chat with the following request.

> Use $luma-ui to turn Pulse into a reading dashboard. Keep the goal editor, heatmap and local records, start a preview and check the mobile layout.

## Workspace

| Path                     | Contents                                                                  |
| ------------------------ | ------------------------------------------------------------------------- |
| `packages/ui/src`        | Components, CSS and types compiled into dist                              |
| `apps/site/src`          | Home, gallery, playground, guides and language support                    |
| `apps/site/src/examples` | Running TSX modules that also supply copyable code                        |
| `apps/site/src/showcase` | Apps, business logic, styles, translations and source viewer              |
| `skills/luma-ui`         | Skill, metadata, references, dependency inspection and project generation |
| `tests`                  | Component, snippet, Skill, browser and accessibility coverage             |
| `scripts`                | Bundles, installers, offline build and demo recordings                    |

## Record the README demos

Start the dev server on port 5173. With Playwright Chromium and FFmpeg on your machine, run `node scripts/record-demos.mjs` in another terminal. The recorder drives the real components and apps and writes looping GIFs plus still WebP covers to `docs/demos/`. On clients that support the reduced motion media query, the README uses the still image when requested.

To refresh a single demo, run `node scripts/record-demos.mjs shop en`. The scene can be a gallery (`components`, `controls`, `journey`, `planning` or `motion`) or an app. Use `halo`, `alto`, `forma`, `orbit`, `shop`, `studio`, `pulse` or `focus` and the language can be `zh` or `en`.

## Test and build

```sh
npm run build
npm test
npx playwright install chromium webkit firefox
npm run test:e2e
```

`npm run verify:bundles` checks checksums, installs the Skill in a temporary directory, verifies backups and overwrite protection, and compares generated projects with downloads. `npm run check` runs the build, unit tests and browser suite. Install browsers first. On Linux, use `npx playwright install --with-deps chromium webkit firefox` if necessary. Set `LUMA_VERIFY_PROJECT` to a consumer project with React types and the component package installed to check snippets against that project.

`npm run build` generates `packages/ui/dist`, `dist/Luma-UI.html` and `apps/site/dist`. Hash routes work under static hosting subpaths. Use `npm run preview` for a production preview. Downloads live in `apps/site/public/downloads/` and the built site's `downloads/` directory.

| File                                                             | Contents                                               |
| ---------------------------------------------------------------- | ------------------------------------------------------ |
| `luma-kit-react-0.3.0.tgz`                                       | ESM, declarations, CSS, documentation and license      |
| `luma-ui-skill.zip`                                              | Standalone Skill, package and eight project templates  |
| `luma-ui-skill-0.3.0.tgz`                                        | Self-contained command-line installer                  |
| `luma-{halo,alto,forma,orbit,shop,studio,pulse,focus}-0.3.0.zip` | Standalone app projects                                |
| `luma-ui-0.3.0.zip`                                              | Source, site, Skill, lockfile, tests and documentation |
| `NOTICES.txt`                                                    | License notices for the website                        |

[SHA256SUMS](https://yhgcs.github.io/luma-ui/downloads/SHA256SUMS) covers the current website downloads. [GitHub Actions](https://github.com/yhgcs/luma-ui/actions/workflows/pages.yml) verifies pull requests and deploys the checked main branch to GitHub Pages. Authorized maintainers publish npm packages separately. See [Contributing](../CONTRIBUTING.en.md).
