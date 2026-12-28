# 本地开发与分发

[English](DEVELOPMENT.en.md) · [项目首页](../README.md) · [贡献指南](../CONTRIBUTING.md)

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

- [概览](https://yhgcs.github.io/luma-ui/) 可以切换五个场景、拖动太阳改变天色、调节亮度与音量、播放原创短曲、选择日期。手机支持左右滑动，沉浸模式可按 Esc 退出。
- [组件](https://yhgcs.github.io/luma-ui/?lang=zh#/components) 提供 100 个可操作示例，可直接查看[本版新增](https://yhgcs.github.io/luma-ui/?lang=zh#/components?group=new)和[动效](https://yhgcs.github.io/luma-ui/?lang=zh#/components?group=motion)。用 ⌘ K 或 Ctrl K 搜索，打开详情调整参数，切换预览外观或复制完整 TSX。点链接图标复制预览地址，可恢复语言、参数和预览外观。链接只包含参数面板设置，不包含用户在示例中输入的表单数据。
- [页面案例](https://yhgcs.github.io/luma-ui/?lang=zh#/examples) 集合 20 个完整应用。每页都能切换案例、查看每个文件的实际源码、跳转到用过的组件并下载独立项目。
- [快速开始](https://yhgcs.github.io/luma-ui/?lang=zh#/docs) 包含安装命令、首个开关、行星仪联动、灯光面板、日光与时间联动和可交互的主题定制器。
- [AI Skill](https://yhgcs.github.io/luma-ui/?lang=zh#/skill) 提供安装包、按需生成项目的命令，以及可以直接操作的阅读目标和提醒设置示例。

官网支持中英文切换。`?lang=en#/docs` 与 `?lang=zh#/docs` 可直接打开对应语言。没有指定语言时优先读取浏览器内保存的选择，再按浏览器语言选择英文或默认中文。切换时不清空已填表单和调试参数。

官网使用本地资源，外观和音乐收藏保存在浏览器中。首屏的亮度与音量仅作用于演示，音频不会自动播放。示例没有用户账户和服务端存储。

## 体验 20 个应用

[![20 个应用的交互入口](examples.webp)](https://yhgcs.github.io/luma-ui/?lang=zh#/examples)

| 应用                                                                             | 可以动手试的操作                                                                                                               | 独立项目参数 |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------ |
| [Atelier · 腕表定制](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/atelier) | 选择表盘、表壳和表带。拖动拆解腕表，再保存专属配置。                                                                           | `atelier`    |
| [Cirrus · 天气景观](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/cirrus)   | 追随日光穿过三个地点，查看逐小时的天气，收藏适合出行的时间段。                                                                 | `cirrus`     |
| [Posta · 手写明信片](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/posta)   | 选一张原创风景卡，写下寄语、落笔签名、盖上邮戳，再导出为图片。                                                                 | `posta`      |
| [Pico · 像素动画](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/pico)       | 画出像素角色，复制和移动每一帧，调节播放速度并导出精灵图。                                                                     | `pico`       |
| [Kino · 短片影展](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/kino)       | 浏览原创海报和虚构片单，处理撞场，把个人观影计划导入日历。                                                                     | `kino`       |
| [Gridline · 能流看板](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/grid)   | 分配光伏与电网供电，切换设备和场景，追踪用电成本并导出报表。                                                                   | `grid`       |
| [Crumb · 烘焙计划](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/crumb)     | 搭配面包配方，按份量换算食材，从出炉时间反推步骤并启动计时。                                                                   | `crumb`      |
| [Astra · 深空观测站](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/astra)   | 旋转三颗虚构行星，调整观测方向，保存带坐标的观测笔记。                                                                         | `astra`      |
| [Fizz · 气泡调饮](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/fizz)       | 挑选果味和配料，观察杯中液面，保存一张专属饮品配方。                                                                           | `fizz`       |
| [Folio · 蝴蝶图鉴](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/folio)     | 翻阅原创蝶翼图版，放大细节，收集喜欢的图案并写下批注。                                                                         | `folio`      |
| [Relay · 文本工作流](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/relay)   | 搭建文本处理流程，逐步查看结果并导出整理后的数据。                                                                             | `relay`      |
| [Ridge · 山径计划](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/ridge)     | 缩放地形图，联动路线与海拔曲线，安排出发时间并回放行程。                                                                       | `ridge`      |
| [Halo 灯光实验室](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/halo)       | 调节色彩、亮度和光照位置，保存自己的灯光场景。灯具为模拟效果。                                                                 | `halo`       |
| [Alto 高山列车](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/alto)         | 选班次与座位，滑动确认，下载或取消模拟车票。                                                                                   | `alto`       |
| [Forma 动态海报](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/forma)       | 改变字形、渐变与节奏。导出 PNG、静态 SVG 或循环动画 SVG。                                                                      | `forma`      |
| [Orbit 每日计划](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/orbit)       | 安排任务，拖动排序，侧滑改期，按名称搜索。记录留在本机。                                                                       | `orbit`      |
| [Aural 耳机商店](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/shop)        | 试三款配色，选择套装和配送方式，调整数量，提交模拟订单并评分。没有支付和发货                                                   | `shop`       |
| [Lenso 照片调色台](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/studio)    | 导入 JPEG、PNG、WebP，套用预设、调色阶、撤销和重做，拖动分界线比较并导出。照片留在本机，输入上限 16 MB，导出长边上限 2560 像素 | `studio`     |
| [Pulse 运动看板](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/pulse)       | 录入、修改、删除训练，切换日期或目标，让圆环、热力图和趋势图联动。可隐藏示例数据                                               | `pulse`      |
| [Still 专注播放器](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/focus)     | 试播三首短曲、切歌、收藏、拖动波形和设置倒计时。「10 秒体验」便于观察自动收尾，离开页面即停止                                  | `focus`      |

在官网打开「查看源码」后选择「下载独立项目」，解压并在项目内执行 `npm install` 和 `npm run dev`。每个项目都带有 React 19 与 Vite 的配置、所需 TSX、CSS、素材和本地组件包。也可以从本仓库直接生成项目。

```sh
npm run bundle
node skills/luma-ui/scripts/create-example.mjs atelier ./atelier-demo
cd atelier-demo
npm install
npm run dev
```

把 `astra` 换成表中的参数，目标路径必须是新目录。首次安装框架和工具依赖仍需 npm 缓存或可访问的软件源。

## 安装 Skill

使用 [skills CLI](https://github.com/vercel-labs/skills) 和 Node.js 22.20+，无需克隆仓库。以下命令从[官网发现索引](https://yhgcs.github.io/luma-ui/.well-known/agent-skills/index.json)读取带 SHA-256 摘要的完整 Skill，安装到 `~/.agents/skills/luma-ui`。如果已经手动安装过，请先确认目录，避免重复加载。

```sh
npx -y skills@1.12.2 add https://yhgcs.github.io/luma-ui/ -g -a codex -y
```

更新已通过此命令安装的 Skill，可先备份本地修改，再执行 `npx -y skills@1.12.2 update luma-ui -g`。只需要在当前项目中使用时，安装命令去掉 `-g`。安装包附带 100 个组件的参考、React 组件包、20 个可离线生成的页面模板、[动效与键盘指南](../skills/luma-ui/references/motion.md)和[页面接入说明](../skills/luma-ui/references/pages.md)。

也可以选择下面任一方式安装到 `$CODEX_HOME/skills/luma-ui`，未设置时使用 `~/.codex/skills/luma-ui`。

- 从镜像直装可运行 `npx -y https://vipdev.top/luma-ui/downloads/luma-ui-skill-0.5.0.tgz`。升级直装版时在同一命令末尾加 `--update`，安装器会先备份旧版。
- [下载 Skill ZIP](https://yhgcs.github.io/luma-ui/downloads/luma-ui-skill.zip)，手动将文件夹解压到技能目录，保留已有的自定义文件。
- 源码仓库内执行 `npm ci` 和 `npm run skill:install`。内容相同时跳过安装，已有不同版本时停止。需要升级时运行 `npm run skill:update`，安装器会先把可识别的上一版备份到 Codex 目录下的 `skill-backups/`。
- 使用 [Release](https://github.com/yhgcs/luma-ui/releases) 附件中的独立安装器。下载到当前目录，检查校验值后执行 `npx -y file:./luma-ui-skill-0.5.0.tgz`，可附加 `--update` 备份升级。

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

## 录制 README 动图

先在 5173 端口启动开发服务器。安装 Playwright Chromium 和 FFmpeg 后，在另一个终端运行 `node scripts/record-demos.mjs`。录制脚本会操作真实组件与页面，把循环 GIF 和静态 WebP 封面保存到 `docs/demos/`。开启“减少动态效果”后，支持该媒体查询的客户端会显示静态封面。

单独更新英文商店演示时，可以运行 `node scripts/record-demos.mjs shop en`。第一个参数可选组件组 `cosmos`、`delight`、`reading`、`workflow`、`explore`、`components`、`controls`、`journey`、`planning`、`motion`，或页面 `astra`、`fizz`、`folio`、`relay`、`ridge`、`halo`、`alto`、`forma`、`orbit`、`shop`、`studio`、`pulse`、`focus`，第二个参数可选 `zh` 或 `en`。

## 校验与构建

```sh
npm test
npm run build
npx playwright install chromium webkit firefox
npm run test:e2e
```

`npm run verify:bundles` 检查已生成的下载包，在临时目录验证 Skill 安装、升级备份、已有目录保护，并逐个对比生成的项目与官网下载内容。`npm run check` 依次构建、执行单测和浏览器测试，浏览器需提前安装。Linux 环境可使用 `npx playwright install --with-deps chromium webkit firefox`。要在独立 React 工程中核对示例类型，可以设置 `LUMA_VERIFY_PROJECT` 为已安装组件包与 React 类型的工程目录后运行 `npm test`。

`npm run build` 生成组件包 `packages/ui/dist`、离线官网 `dist/Luma-UI.html` 和可部署到静态站点子目录的 `apps/site/dist`。使用哈希路由，无需额外路由重写。运行 `npm run preview` 查看生产构建。以下分发包和官网依赖许可 `NOTICES.txt` 在 `apps/site/public/downloads/` 及站点构建产物的 `downloads/` 中。

- `luma-kit-react-0.5.0.tgz` 包含 ESM、类型声明、CSS、说明与许可。
- `luma-ui-skill.zip` 包含可安装的独立 Skill、配套组件包与 20 个页面模板。
- `luma-ui-skill-0.5.0.tgz` 是供 npx 一键安装的独立命令行包，无额外运行依赖。
- `luma-{atelier,cirrus,posta,pico,kino,grid,crumb,astra,fizz,folio,relay,ridge,halo,alto,forma,orbit,shop,studio,pulse,focus}-0.5.0.zip` 分别是 20 个独立案例的源码工程。
- `luma-ui-0.5.0.zip` 包含组件源码、官网资源、Skill、锁文件、测试与说明。

[SHA256SUMS](https://yhgcs.github.io/luma-ui/downloads/SHA256SUMS) 列出在线分发包的 SHA-256 校验值。[GitHub Actions](https://github.com/yhgcs/luma-ui/actions/workflows/pages.yml) 在拉取请求中验证构建与单元测试，在主分支验证通过后自动部署 GitHub Pages。npm 包由授权维护者单独发布，见[贡献指南](../CONTRIBUTING.md)。

## 同步静态镜像

[第二个官网入口](https://vipdev.top/luma-ui/) 与 Pages 使用同一份站点源码。在仓库根目录执行以下命令，发布程序只上传已构建的静态文件，包含隐藏的 Skill 索引。日常开发和 GitHub Pages 部署可以独立运行。

```sh
npm run check
npm run test:deploy
npm run deploy:site -- --dry-run

export LUMA_HOST=deploy@server.example.org
export LUMA_URL=https://example.org/luma-ui/
export LUMA_SITE_DIR=/var/www/luma-ui
export LUMA_BACKUP_DIR=/var/backups/luma-ui
npm run deploy:site
```

本地需要 Python 3.9+ 和已核对主机指纹的 OpenSSH。可在本机 SSH 配置中指定别名、密钥和端口。Linux 源站需要 Python 3.9+、curl、支持 `renameat2` 目录交换的 glibc 和文件系统。使用可写入专用目录及站点父目录的授权账号。已有站点应为名为 `luma-ui` 的真实目录，备份目录与站点位于同一文件系统、置于站点外，权限为 `0700`。HTTPS 站点应允许从回环地址访问 `/luma-ui/`、`.well-known/agent-skills/` 和下载文件。

发布程序会检查下载清单、传输包的 SHA-256 和备份的每个文件，保留旧标签页可能需要的带哈希资源和旧版下载地址。目录切换后自动从源站校验首页、发现索引、Skill 压缩包、下载清单与三张场景图。检查失败时换回旧目录。保留输出中的 `Rollback ID`，需要手动回退时在同一配置下运行 `npm run deploy:rollback -- <Rollback-ID>`。如果当前版本或备份已改变，回退会停止。服务器配置、GitHub Pages 和 npm 版本不受此命令影响。

带宽有限的源站可以在 GitHub Pages 上线后执行 `npm run deploy:site -- --discovery-via-pages`。本机 curl 会先验证两个站点的 Skill ZIP 摘要一致。此选项仅让镜像的标准发现索引指向 Pages 加速下载。镜像页面默认提供的 npx 直装命令、手动 ZIP 和全部项目仍由镜像独立提供。
