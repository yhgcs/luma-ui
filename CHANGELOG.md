# 更新记录

[English](CHANGELOG.en.md) · [项目首页](README.md)

## 0.5.0 · 2026-12-28

[20 个新组件](https://yhgcs.github.io/luma-ui/?lang=zh#/components?group=new)让组件总数达到 100。新增七个可在线操作、阅读源码和下载的页面案例，支持中英文切换。React 18.2 至 18.x 和 19.x 仍可使用原来的导入路径与样式入口。

| 应用                                                                             | 可以体验的操作                                                 | 使用的新增组件                                                |
| -------------------------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------- |
| [Atelier · 腕表定制](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/atelier) | 选择表盘、表壳和表带。拖动拆解腕表，再保存专属配置。           | `AnalogClock`、`MaterialPicker`、`ExplodedView`、`MorphPanel` |
| [Cirrus · 天气景观](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/cirrus)   | 追随日光穿过三个地点，查看逐小时的天气，收藏适合出行的时间段。 | `Sky`、`SunPath`、`WindRose`、`RangeBrush`                    |
| [Posta · 手写明信片](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/posta)   | 选一张原创风景卡，写下寄语、落笔签名、盖上邮戳，再导出为图片。 | `Envelope`、`CardFan`、`SignaturePad`、`InkStamp`             |
| [Pico · 像素动画](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/pico)       | 画出像素角色，复制和移动每一帧，调节播放速度并导出精灵图。     | `PixelCanvas`、`SpritePlayer`、`DPad`、`Marquee`              |
| [Kino · 短片影展](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/kino)       | 浏览原创海报和虚构片单，处理撞场，把个人观影计划导入日历。     | `Marquee`、`Combobox`、`InkStamp`、`MorphPanel`               |
| [Gridline · 能流看板](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/grid)   | 分配光伏与电网供电，切换设备和场景，追踪用电成本并导出报表。   | `Sankey`、`DonutChart`、`DataTable`、`Combobox`               |
| [Crumb · 烘焙计划](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/crumb)     | 搭配面包配方，按份量换算食材，从出炉时间反推步骤并启动计时。   | `AnalogClock`、`MorphPanel`、`InkStamp`                       |

- 官网新增第五个可交互场景。用[日光示例](skills/luma-ui/references/DaylightPanel.tsx)学习联动天空、时间和雨景。
- 两份 README 各新增五组组件与七个页面的循环录屏。偏好减少动态效果时展示静态封面。
- Skill 包含 20 个项目模板、完整的 0.5.0 组件包、双语选型与手势指南。用 `node skills/luma-ui/scripts/create-example.mjs atelier ./my-watch` 从已打包的源码树生成腕表项目。
- [GitHub Pages](https://yhgcs.github.io/luma-ui/?lang=zh#/) 与 [vipdev.top](https://vipdev.top/luma-ui/?lang=zh#/) 提供相同的构建和下载清单。

## 0.4.0 · 2026-12-28

[新增 20 个组件](https://yhgcs.github.io/luma-ui/?lang=zh#/components)，组件总数达到 80。样式入口和 React 兼容范围保持不变。五个新增应用均提供在线交互、源码和独立工程下载。

| 在线案例                                                                       | 新增导出                                                      |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| [Astra · 深空观测站](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/astra) | `Planet`、`Starfield`、`Compass`、`RadialMenu`                |
| [Fizz · 气泡调饮](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/fizz)     | `LiquidGauge`、`PeelSticker`、`ChoiceChips`、`ConfettiButton` |
| [Folio · 蝴蝶图鉴](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/folio)   | `PageTurn`、`Filmstrip`、`Magnifier`、`Hotspots`              |
| [Relay · 文本工作流](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/relay) | `FlowCanvas`、`SplitPane`、`TreeView`、`LogStream`            |
| [Ridge · 山径计划](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/ridge)   | `PanZoom`、`PathProgress`、`ElevationChart`、`TimePicker`     |

- 官网新增深空场景，完整中英文应用共 13 个。[PlanetPanel](skills/luma-ui/references/PlanetPanel.tsx) 演示用同一角度驱动行星仪和航向标尺。
- Codex Skill 增加五个模板、0.4.0 本地组件包和双语交互指南。
- 两份 README 各新增十段实录，并为减弱动态效果提供静态封面。
- [GitHub Pages](https://yhgcs.github.io/luma-ui/?lang=zh#/) 与[镜像站](https://vipdev.top/luma-ui/?lang=zh#/) 同步提供官网和下载。

## 0.3.0 · 2026-12-28

一次安装提供 60 个 React 组件。[体验本版 20 个新组件](https://yhgcs.github.io/luma-ui/?lang=zh#/components)或[浏览八个可运行应用](https://yhgcs.github.io/luma-ui/?lang=zh#/examples)。

- **Halo 灯光实验室**用 PowerButton、ColorWheel、XYPad、LevelFader、CoverFlow 模拟灯光并保存场景。
- **Alto 高山列车**用 RouteMap、WheelPicker、SeatMap、SlideConfirm、SplitFlap 完成选班、选座、确认与下载样票。订票过程为模拟。
- **Forma 动态海报**用 GradientEditor、BezierEditor、TransformBox、KineticType、Scrubber 编辑构图，导出 PNG、静态或循环动画 SVG。
- **Orbit 每日计划**用 WeekStrip、BarChart、SwipeActions、ReorderList、CommandPalette 组织任务。支持键盘排序、侧滑改期、删除和撤销。
- **组件与官网**新增双轴键盘输入、拖动替代操作和手势取消测试。Stepper 的可选 `labels` 可本地化两个按钮名称。组件导出与全局样式入口保持兼容。
- **中英双语**覆盖官网、组件参考、应用、独立项目、README 与开发指南。切换语言会保留自定义参数和输入。README 增加真实交互实录与减少动态效果时显示的静态图。
- **Skill**包含八套中英文项目模板、组件包、键盘操作指南和联动调灯示例。安装前可用 `inspect.mjs` 核对依赖与可用模板。

升级现有项目可执行 `npm install luma-kit-react@0.3.0`。使用 skills CLI 全局安装的用户可运行 `npx -y skills@1.12.2 update luma-ui -g`。独立安装器和源码快照见 [GitHub Release](https://github.com/yhgcs/luma-ui/releases/tag/v0.3.0)。

## 0.2.0 · 首个公开版本

- 在 GitHub 开源并提供交互官网。组件包发布为 [luma-kit-react@0.2.0](https://www.npmjs.com/package/luma-kit-react/v/0.2.0)，全局样式入口为 `luma-kit-react/style.css`。使用早期本地预览包的项目，需要同时替换依赖名、组件导入和样式路径。
- 新增支持一行命令安装的 Codex Skill、Agent Skills 发现索引和 SHA-256 校验。独立安装器支持重复安装检查和备份升级。

- 新增 20 个组件，共 40 个。支持弹簧跟随、翻转卡片、手势卡组、数字滚动、旋钮、双端滑块、波形、照片对比和联动图表。
- 新增 Aural、Lenso、Pulse、Still 四个完整应用，提供案例切换、源码浏览、独立工程下载和组件文档跳转。
- 更新 Luma UI Skill。加入动效、键盘与页面接入指南，支持从四个模板创建独立项目和备份升级已有 Skill。
- 单文件官网内嵌四个应用和全部下载内容。新增跨浏览器流程、源码与打包一致性、模板生成、动效和无障碍检查。

## 0.1.0 · 本地预览

- 提供 20 个 React 组件、独立样式、类型声明、浅深色外观和 CSS 变量。
- 官网包含三组可切换场景、播放器、控制面板和日历。组件目录支持分类、搜索与实时参数调整。
- 预览代码由正在运行的 TSX 示例生成，配有类型校验和跨浏览器回归测试。
- 支持复制带配置的预览链接和生成可离线演示的单文件官网。
- Luma UI Skill 提供组件参考、依赖检查脚本、异步操作示例和离线组件压缩包。
