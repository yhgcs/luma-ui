# Luma UI

[交互官网](https://yhgcs.github.io/luma-ui/) · [npm](https://www.npmjs.com/package/luma-kit-react) · [组件目录](https://yhgcs.github.io/luma-ui/#/components) · [完整案例](https://yhgcs.github.io/luma-ui/#/examples) · [文档](https://yhgcs.github.io/luma-ui/#/docs) · [Codex Skill](https://yhgcs.github.io/luma-ui/#/skill)

40 个基于 React 与 TypeScript 的开源组件，涵盖表单、动效、手势和图表。在线调整参数、复制实际运行的 TSX，或用配套 Skill 从四个完整应用开始。支持 React 18.2+ 和 19，附带类型声明与 CSS，运行时只需要 React 和 React DOM。

40 accessible React components with live examples, four standalone applications and an installable Codex Skill. [MIT licensed](LICENSE).

[![Luma UI 官网预览](docs/preview.webp)](https://yhgcs.github.io/luma-ui/)

## 快速开始

在已有 React 应用里安装组件库，按需导入组件，并在入口加载一次 `luma-kit-react/style.css`。

```sh
npm install luma-kit-react
```

使用 Codex 时，准备 Node.js 22.20+，即可在任意目录一键安装包含四个页面模板的 [Luma UI Skill](#安装-skill)。

```sh
npx -y skills@1.12.2 add https://yhgcs.github.io/luma-ui/ -g -a codex -y
```

## 在本地运行

需要 Node.js 20.19+（20 系列）或 22.12+ 与 npm。项目使用 npm workspaces，开发与构建命令均在仓库根目录运行。

```sh
git clone https://github.com/yhgcs/luma-ui.git
cd luma-ui
npm ci
npm run dev
```

打开终端打印的本机地址，默认是 [http://127.0.0.1:5173](http://127.0.0.1:5173)。官网会直接使用组件源码。下载区在启动和构建时自动生成，修改组件或文档后可用 `npm run bundle` 刷新。

只想演示时，运行一次 `npm run offline`，双击生成的 `dist/Luma-UI.html`。可以单独复制这一个文件，组件、示例、图片、音乐和下载包都已内嵌。用浏览器打开即可，不需要启动服务。离线预览链接含本机路径，只适用于保存文件的电脑。

- [概览](https://yhgcs.github.io/luma-ui/) 可以切换三组场景、调节亮度与音量、播放原创短曲、选择日期。手机支持左右滑动，沉浸模式可按 Esc 退出。
- [组件](https://yhgcs.github.io/luma-ui/#/components) 提供 40 个可操作示例，可直接查看[本版新增](https://yhgcs.github.io/luma-ui/#/components?group=new)和[动效](https://yhgcs.github.io/luma-ui/#/components?group=motion)。用 ⌘ K 或 Ctrl K 搜索，打开详情调整参数，切换预览外观或复制完整 TSX。点链接图标复制预览地址，可恢复参数和预览外观。链接只包含参数面板设置，不包含用户在示例中输入的表单数据。
- [页面案例](https://yhgcs.github.io/luma-ui/#/examples) 集合四个完整应用。每页都能切换案例、查看每个文件的实际源码、跳转到用过的组件并下载独立项目。
- [快速开始](https://yhgcs.github.io/luma-ui/#/docs) 包含安装命令、首个开关和可交互的主题定制器。
- [AI Skill](https://yhgcs.github.io/luma-ui/#/skill) 提供安装包、按需生成项目的命令，以及可以直接操作的阅读目标和提醒设置示例。

官网使用本地资源，外观和音乐收藏保存在浏览器中。首屏的亮度与音量仅作用于演示，音频不会自动播放。示例没有用户账户和服务端存储。

## 体验四个应用

[![四个应用的交互入口](docs/examples.webp)](https://yhgcs.github.io/luma-ui/#/examples)

| 应用                                                                  | 可以动手试的操作                                                                                                               | 独立项目参数 |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------ |
| [Aural 耳机商店](https://yhgcs.github.io/luma-ui/#/examples/shop)     | 试三款配色，选择套装和配送方式，调整数量，提交模拟订单并评分。没有支付和发货                                                   | `shop`       |
| [Lenso 照片调色台](https://yhgcs.github.io/luma-ui/#/examples/studio) | 导入 JPEG、PNG、WebP，套用预设、调色阶、撤销和重做，拖动分界线比较并导出。照片留在本机，输入上限 16 MB，导出长边上限 2560 像素 | `studio`     |
| [Pulse 运动看板](https://yhgcs.github.io/luma-ui/#/examples/pulse)    | 录入、修改、删除训练，切换日期或目标，让圆环、热力图和趋势图联动。可隐藏示例数据                                               | `pulse`      |
| [Still 专注播放器](https://yhgcs.github.io/luma-ui/#/examples/focus)  | 试播三首短曲、切歌、收藏、拖动波形和设置倒计时。「10 秒体验」便于观察自动收尾，离开页面即停止                                  | `focus`      |

在官网打开「查看源码」后选择「下载独立项目」，解压并在项目内执行 `npm install` 和 `npm run dev`。每个项目都带有 React 19 与 Vite 的配置、所需 TSX、CSS、素材和本地组件包。也可以从本仓库直接生成项目。

```sh
npm run bundle
node skills/luma-ui/scripts/create-example.mjs studio ./studio-demo
cd studio-demo
npm install
npm run dev
```

把 `studio` 换成表中的参数，目标路径必须是新目录。首次安装框架和工具依赖仍需 npm 缓存或可访问的软件源。

## 在另一个应用中使用

除上面的在线安装方式，还可以[下载本地组件包](https://yhgcs.github.io/luma-ui/downloads/luma-kit-react-0.2.0.tgz)放到目标应用的 `vendor/`，在目标项目执行命令并保留该文件。

```sh
npm install ./vendor/luma-kit-react-0.2.0.tgz
```

```tsx
'use client'

import { useState } from 'react'
import { Card, Slider, Switch } from 'luma-kit-react'
import 'luma-kit-react/style.css'

export default function Preferences() {
  const [enabled, setEnabled] = useState(true)
  return (
    <Card style={{ display: 'grid', gap: 16, maxWidth: 360 }}>
      <Switch label="接收提醒" checked={enabled} onCheckedChange={setEnabled} />
      <Slider aria-label="音量" defaultValue={65} disabled={!enabled} />
    </Card>
  )
}
```

在框架指定的全局入口引入一次样式即可。把 `data-luma-theme="dark"` 放在页面或容器上切换外观，可局部覆盖 `--lu-accent`、`--lu-accent-ink`、`--lu-radius`。详见 [组件包说明](packages/ui/README.md) 和 [组件参考](skills/luma-ui/references/components.md)。

## 安装 Skill

使用 [skills CLI](https://github.com/vercel-labs/skills) 和 Node.js 22.20+，无需克隆仓库。以下命令从[官网发现索引](https://yhgcs.github.io/luma-ui/.well-known/agent-skills/index.json)读取带 SHA-256 摘要的完整 Skill，安装到 `~/.agents/skills/luma-ui`。如果已经手动安装过，请先确认目录，避免重复加载。

```sh
npx -y skills@1.12.2 add https://yhgcs.github.io/luma-ui/ -g -a codex -y
```

更新已通过此命令安装的 Skill，可先备份本地修改，再执行 `npx -y skills@1.12.2 update luma-ui -g`。只需要在当前项目中使用时，安装命令去掉 `-g`。安装包附带 40 个组件的参考、React 组件包、四个可离线生成的页面模板、[动效与键盘指南](skills/luma-ui/references/motion.md)和[页面接入说明](skills/luma-ui/references/pages.md)。

也可以选择下面任一方式安装到 `$CODEX_HOME/skills/luma-ui`，未设置时使用 `~/.codex/skills/luma-ui`。

- [下载 Skill ZIP](https://yhgcs.github.io/luma-ui/downloads/luma-ui-skill.zip)，手动将文件夹解压到技能目录，保留已有的自定义文件。
- 源码仓库内执行 `npm ci` 和 `npm run skill:install`。内容相同时跳过安装，已有不同版本时停止。需要升级时运行 `npm run skill:update`，安装器会先把可识别的上一版备份到 Codex 目录下的 `skill-backups/`。
- 使用 [Release](https://github.com/yhgcs/luma-ui/releases) 附件中的独立安装器。下载到当前目录，检查校验值后执行 `npx -y file:./luma-ui-skill-0.2.0.tgz`，可附加 `--update` 备份升级。

在新会话中可这样调用。

> 用 $luma-ui 搭建通知设置面板，关闭通知时禁用音量滑块并记住上次音量。保留键盘操作，覆盖深色模式和保存失败重试。

> 用 $luma-ui 从 Pulse 生成一个独立项目，改成阅读进度看板。保留目标设置、日历热力图和本地记录，运行并验证手机布局。

## 工作区

| 路径                     | 作用                                                     |
| ------------------------ | -------------------------------------------------------- |
| `packages/ui/src`        | 组件、样式和类型，构建后从 dist 分发                     |
| `apps/site/src`          | 首页、目录、配置面板、文档、Skill 引导                   |
| `apps/site/src/examples` | 可运行的独立 TSX 示例，同时作为复制代码的来源            |
| `apps/site/src/showcase` | 完整案例、业务逻辑、样式和源码浏览器                     |
| `skills/luma-ui`         | Skill 原文、界面元数据、参考代码、依赖检查与模板生成脚本 |
| `tests`                  | 组件、示例、技能、浏览器交互与自动化可访问性测试         |
| `scripts`                | 分发包生成、Skill 安装与预览截图                         |

## 校验与构建

```sh
npm test
npm run build
npx playwright install chromium webkit firefox
npm run test:e2e
```

`npm run verify:bundles` 检查已生成的下载包，在临时目录验证 Skill 安装、升级备份、已有目录保护，并逐个对比生成的项目与官网下载内容。`npm run check` 依次构建、执行单测和浏览器测试，浏览器需提前安装。Linux 环境可使用 `npx playwright install --with-deps chromium webkit firefox`。要在独立 React 工程中核对示例类型，可以设置 `LUMA_VERIFY_PROJECT` 为已安装组件包与 React 类型的工程目录后运行 `npm test`。

`npm run build` 生成组件包 `packages/ui/dist`、离线官网 `dist/Luma-UI.html` 和可部署到静态站点子目录的 `apps/site/dist`。使用哈希路由，无需额外路由重写。运行 `npm run preview` 查看生产构建。以下分发包和官网依赖许可 `NOTICES.txt` 在 `apps/site/public/downloads/` 及站点构建产物的 `downloads/` 中。

- `luma-kit-react-0.2.0.tgz` 包含 ESM、类型声明、CSS、说明与许可。
- `luma-ui-skill.zip` 包含可安装的独立 Skill、配套组件包与四个页面模板。
- `luma-ui-skill-0.2.0.tgz` 是供 npx 一键安装的独立命令行包，无额外运行依赖。
- `luma-{shop,studio,pulse,focus}-0.2.0.zip` 分别是四个独立案例的源码工程。
- `luma-ui-0.2.0.zip` 包含组件源码、官网资源、Skill、锁文件、测试与说明。

[SHA256SUMS](https://yhgcs.github.io/luma-ui/downloads/SHA256SUMS) 列出在线分发包的 SHA-256 校验值。[GitHub Actions](https://github.com/yhgcs/luma-ui/actions/workflows/pages.yml) 在拉取请求中验证构建与单元测试，在主分支验证通过后自动部署 GitHub Pages。npm 包由维护者单独发布，步骤见[贡献指南](CONTRIBUTING.md)。

[贡献指南](CONTRIBUTING.md) · [更新记录](CHANGELOG.md) · [媒体来源与生成提示](docs/ASSETS.md) · [MIT](LICENSE)
