# 贡献指南

[English](CONTRIBUTING.en.md) · [项目首页](README.md)

## 开发回路

使用 `npm ci` 安装依赖，`npm run dev` 启动官网。官网开发服务器通过 Vite 别名引用组件源码，发布包从编译后的 ESM 入口加载。完成修改后运行 `npm run check`。

## 添加组件

1. 在 `packages/ui/src` 声明组件及同名 Props 类型，并从 `components.ts` 导出。`index.ts` 在公共导出上保留 React 客户端边界，纯浏览器构建使用同一套 `components.ts` 导出。内部模块的相对 import 使用 `.js`，确保产物可单独加载。组件包保持 React 与 React DOM 为 peer 依赖。
2. 在 `style.css` 的 `luma` 层使用 `lu-` 类名与 CSS 自定义属性，避免污染宿主样式。需要交互时优先原生按钮、输入框和对话框。验证受控与非受控行为、焦点、禁用状态、深色和减少动态效果。
3. 在官网的 `catalog.ts`、`controls.ts`、`api.ts` 注册中英文名、分类、演示参数和说明。`examples/` 中按组件名建立独立 TSX 文件，参照 `Switch.tsx`。只从 React、组件包、`../i18n` 的 `useT` 和类型模块 `../controls` 导入。用 `const t = useT()` 和 `t('中文原文')` 标注固定文案，参数使用 `settings: Settings<'组件名'>`。代码导出器会用当前参数生成独立文件，不执行用户输入。
4. 补充实际页面上的交互测试，并更新技能的 `references/components.md` 和英文版 `references/components.en.md`、组件包说明与展示数量。`tests/gallery.test.tsx` 会对照全部公开导出，编译默认值与非默认值两套示例。
5. 在 `npm run build` 后检查打包文件。新增文件若位于新的顶层目录，请同步 `scripts/downloads.mjs` 的公开目录清单。避免将本地凭据、测试轨迹或私有素材放进公开目录。

## 中英文与演示录制

- 把界面、控件和 API 的英文文案加入 `apps/site/src/locales/en.json`。组件名、路由、选项值和用户文本不经过翻译。运行 `npm test` 时，中英文示例的默认与自定义参数会分别编译。
- 页面案例通过 `showcase/copy.ts` 和 `useCopy()` 提供独立项目需要的英文文案。检查语言切换前后的状态、无障碍名称、窄屏排版和下载包。
- 官网运行后，在另一个终端执行 `node scripts/record-demos.mjs`，用 Playwright Chromium 和 FFmpeg 生成 `docs/demos` 中的 GIF 与静态封面。可用 `node scripts/record-demos.mjs studio en` 只录制英文修图案例。录制只操作本地演示。
- README 两个版本的动图、图片替代文本、组件链接和安装命令需要同步更新。开发命令与下载清单见[开发指南](docs/DEVELOPMENT.md)。

## 添加页面案例

1. 将页面、样式和业务逻辑放入 `apps/site/src/showcase`。在 `cases.ts` 登记路由、组件和源码列表，在 `Showcase.tsx` 增加封面、懒加载入口，并检查整站搜索和组件详情的双向跳转。
2. 同步 `skills/luma-ui/scripts/projects.mjs` 的项目清单与 `references/pages.md`。使用官网共享的资源路径、通知接口和明确的主题边界，以便同一份源码可在独立项目运行。新资源需进入源码包和单文件官网，并在 `docs/ASSETS.md` 记录来源。
3. 测试主流程、无数据状态、窄屏和键盘操作。涉及本地状态时验证刷新恢复和存储不可用时的行为。对照下载包与 `create-example.mjs` 生成的目录，在新目录里执行 `npm install` 和 `npm run build`。

## 版本准备

库版本以 `packages/ui/package.json` 为准，同步 workspace 依赖、锁文件、文档安装示例和更新记录。构建后在另一个 React 项目里安装 tgz，确认样式、类型与交互。对照官网 Skill 压缩包内的 tgz 与独立下载版本。在 GitHub Actions 上确认主分支构建和 Pages 部署通过。

### 发布检查

1. 在干净的检出目录执行 `npm ci`、`npm run check`。通过官网子路径测试组件详情、完整案例、Skill 安装和各项下载。
2. 将 `apps/site/public/downloads/` 下当前版本的 `luma-kit-react-<version>.tgz` 用作待发布文件。先对该文件运行 `npm publish --dry-run --ignore-scripts --access public <文件路径>`，核对名称、版本、内容和完整性。
3. 由授权维护者登录 npm，在确认新版本未占用后，对已检验的同一文件执行 `npm stage publish --ignore-scripts --access public <文件路径>`。使用支持 [staged publishing](https://docs.npmjs.com/staged-publishing/) 的 npm CLI，在账号设置的 Staged Packages 确认包名、版本和校验值，再完成双重验证。也可按项目权限使用 `npm publish` 直接发布。不要把登录凭据写进仓库或构建日志。
4. 通过 `npm view luma-kit-react@<version> dist.integrity` 对照发布结果，在独立项目从注册表安装验证后再标记发布。在 GitHub Release 附上组件包、Skill、独立工程、离线官网及对应的校验文件。
