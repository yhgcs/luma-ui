---
name: luma-ui
description: Build, migrate and test React interfaces with Luma UI (luma-kit-react). Use when a request names Luma UI, $luma-ui, its package or a bundled template, or when the target app uses it. 为使用 Luma UI 的项目选择组件、实现手势动效与主题、迁移现有页面、验证键盘和窄屏操作。内置 100 个组件的双语参考和 20 套 React 模板，含 Atelier 腕表、Cirrus 天气、Posta 手写明信片、Pico 像素动画、Kino 影展、Gridline 能流和 Crumb 烘焙。避免用于无关的通用 UI 或同名视频工具。
---

# Luma UI

[English integration guide](references/guide.en.md) · [Components](references/components.en.md) · [Motion](references/motion.en.md) · [App templates](references/pages.en.md)

[npm 包](https://www.npmjs.com/package/luma-kit-react) · [在线组件与参数](https://yhgcs.github.io/luma-ui/#/components) · [完整应用](https://yhgcs.github.io/luma-ui/#/examples) · [安装与更新](https://yhgcs.github.io/luma-ui/#/skill) · [源码](https://github.com/yhgcs/luma-ui)

## 选择入口

- 从 20 个完整案例新建项目时，先读[页面案例](references/pages.md)。用 `node <技能目录>/scripts/create-example.mjs <模板标识> <新目录>` 生成独立 React 19 项目。例如选用 `atelier` 制作腕表，`grid` 制作用能看板，`pico` 制作像素编辑器。脚本只复制本地文件，目标必须是尚不存在的目录。随后使用项目包管理器安装、构建并在浏览器跑通业务流程。
- 直接从源仓库复制的 Skill 缺少模板素材。需要独立项目时，从[官网](https://yhgcs.github.io/luma-ui/#/skill)安装完整 Skill，或在源码树中先运行 `npm ci` 和 `npm run bundle`。
- 已有项目走下面的接入流程。借鉴案例时可从 `assets/examples/src/showcase` 选择所需源码，带上引用的辅助文件、素材和样式。避免替换宿主入口或锁文件。
- 只需要一个组件，查[组件与主题参考](references/components.md)。涉及手势、进出场、数字滚动或图表，再读[动效与键盘](references/motion.md)和[可运行的联动示例](references/MotionPanel.tsx)。

## 接入已有工程

1. 先读目标应用的入口、组件、锁文件和项目约定。确认用户想改的是页面、主题还是库本身，保留原有业务行为。仅需使用组件时，不修改组件库源码。
2. 在目标应用目录运行 `node <本技能目录>/scripts/inspect.mjs .`。它只读取依赖和本地资源。先用工程已安装的版本，具体签名以该版本的类型声明为准。0.1.0 提供 20 个组件，0.2.0 提供 40 个，0.3.0 提供 60 个，0.4.0 提供 80 个。接入 0.5.0 新控件前核对升级范围。源码仓库内的官网通过 workspace 和 Vite 别名使用本地实现。
3. 目标工程未安装库且任务包含接入时，检查 React 与 React DOM 版本。0.5.0 的 100 个组件使用 React 18.2+ 的 18 系列或 React 19。优先从 npm 安装 `luma-kit-react`，遵循项目的包管理器和版本约定。例如执行 `npm install luma-kit-react`，需要与本版示例一致时用 `luma-kit-react@0.5.0`。若发现项目使用旧的本地预览包，先确认迁移范围，连同依赖名、组件引用和样式路径一起迁移。
4. 仅在离线环境或要求本地分发时，使用技能自带的 `assets/luma-kit-react-0.5.0.tgz`，源码树内可运行 `npm run bundle` 生成。将压缩包复制到可随项目提交的相对路径，如 `vendor/`，保留文件并遵循其包管理器。例如 `npm install ./vendor/luma-kit-react-0.5.0.tgz`。不要将技能目录的绝对路径写进依赖或锁文件。安装前确认不会覆盖不同内容的同名文件。React 不兼容时不要强制升级或忽略 peer 依赖。
5. 从 `luma-kit-react` 命名导入，在框架允许的全局样式入口引入一次 `luma-kit-react/style.css`。使用状态与事件的 React Server Components 项目需要客户端边界。保留宿主路由、国际化、表单验证与数据请求。

## 组合与定制

- 按宿主项目的国际化方式提供文案、日期、数字和读屏标签。切换语言时保留业务标识、表单值和用户输入。官网使用 `?lang=zh` 与 `?lang=en` 选择语言，下载的 20 个项目内置语言切换。
- 联动日光、天气和时间时先读 [DaylightPanel.tsx](references/DaylightPanel.tsx)。用 `hour` 驱动景观，以采样索引表达区间。在表格和图表间同步选择时保留稳定 id，表格排序后复查选择。绘制类操作按完整笔划合并历史，区分预览和导出，验证取消输入、透明像素及减少动态效果。
- 处理旋转视图时先看 [PlanetPanel.tsx](references/PlanetPanel.tsx)。让 Planet 与 Compass 共享一个角度。地图、图像、画布和日志的交互组合见[动效与键盘](references/motion.md)。通过 [页面案例](references/pages.md) 核对每个模板的存储、导出和验证步骤。
- 联动多个控件可从 [LightPanel.tsx](references/LightPanel.tsx) 开始。用 PowerButton 控制是否可调，保留 ColorWheel 的色相与饱和度、LevelFader 的亮度。处理双轴输入、滑动确认、拖动排序、动画导出前先读 [交互约定](references/motion.md)。
- 按 [组件与主题参考](references/components.md) 选用真实导出。需要联动开关、滑块、对话框、异步保存与错误处理时看 [通知设置示例](references/NotificationSettings.tsx)。缺少的业务组件可用语义 HTML 和现有原语组合，避免虚构导入。
- 交互状态保留一个来源。受控组件读当前值并响应回调，非受控组件只传初始值。迁移时保留提交、取消、异常、禁用与恢复焦点行为。将模拟数据和真实保存区分开。
- 优先在目标容器覆盖 `--lu-*` 变量，按需设置 `data-luma-theme="dark"` 或 `"light"`。复用现有主题来源。内容页优先用实色，玻璃面板要在实际背景上检查文字、焦点和禁用状态。
- 新增库组件时同步 `packages/ui/src/components.ts` 的公开导出、样式、官网目录和参数、独立示例、属性说明、技能参考和测试。遵守该仓库的 CONTRIBUTING.md。

## 验证

运行目标工程已有的类型检查、相关测试与构建。操作实际发生变化的路径，检查窄屏溢出、键盘焦点、浅深色、减少动态效果以及错误恢复。确认压缩包能从其他工作目录安装。交付时说明接入位置、实现的状态，以及尚未实测的环境。
