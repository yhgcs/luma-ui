# Luma UI

[English usage](https://github.com/yhgcs/luma-ui/blob/main/packages/ui/USAGE.en.md) · [体验组件](https://yhgcs.github.io/luma-ui/?lang=zh#/components) · [20 个页面案例](https://yhgcs.github.io/luma-ui/?lang=zh#/examples) · [使用指南](https://yhgcs.github.io/luma-ui/?lang=zh#/docs) · [GitHub](https://github.com/yhgcs/luma-ui)

100 accessible React components with TypeScript types, CSS variables, dark mode and reduced motion support.

100 个支持 TypeScript 的 React 组件，使用 ESM、独立样式和 CSS 变量。运行时仅要求宿主提供 React 与 React DOM 18.2+（18 系列）或 19.x。

## 使用

```sh
npm install luma-kit-react
```

在框架允许的全局入口引入一次样式。需要使用状态或事件的组件应放在客户端边界内。

```tsx
'use client'

import { useState } from 'react'
import { Button, Card, Switch } from 'luma-kit-react'
import 'luma-kit-react/style.css'

export default function Settings() {
  const [enabled, setEnabled] = useState(true)
  return (
    <Card style={{ display: 'grid', gap: 20 }}>
      <Switch label="允许提醒" checked={enabled} onCheckedChange={setEnabled} />
      <Button variant="solid" onClick={() => setEnabled(true)}>
        恢复默认值
      </Button>
    </Card>
  )
}
```

在根节点或局部容器设置 `data-luma-theme="dark"` 选择深色，默认浅色。组件样式位于 CSS 层 `luma`，可局部覆盖 `--lu-radius`、`--lu-accent`、`--lu-accent-ink` 和 `--lu-on-accent`。

## 0.5.0 新增

[20 个新组件](https://yhgcs.github.io/luma-ui/?lang=zh#/components?group=new)覆盖材质与拆解、手写与纸张、天气、像素动画和数据分析。任意打开一项即可修改参数并复制 TSX。

| 在线案例                                                                         | 0.5.0 组件                                                    |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| [Atelier · 腕表定制](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/atelier) | `AnalogClock`、`MaterialPicker`、`ExplodedView`、`MorphPanel` |
| [Cirrus · 天气景观](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/cirrus)   | `Sky`、`SunPath`、`WindRose`、`RangeBrush`                    |
| [Posta · 手写明信片](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/posta)   | `Envelope`、`CardFan`、`SignaturePad`、`InkStamp`             |
| [Pico · 像素动画](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/pico)       | `PixelCanvas`、`SpritePlayer`、`DPad`、`Marquee`              |
| [Kino · 短片影展](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/kino)       | `Marquee`、`Combobox`、`InkStamp`、`MorphPanel`               |
| [Gridline · 能流看板](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/grid)   | `Sankey`、`DonutChart`、`DataTable`、`Combobox`               |
| [Crumb · 烘焙计划](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/crumb)     | `AnalogClock`、`MorphPanel`、`InkStamp`                       |

让 Sky 和 SunPath 共用小时数，默认每次调整 15 分钟。签名与像素绘制可用受控状态实现撤销。表格和图表共用业务标识，排序后仍选中原来的对象。参见[日光示例](https://github.com/yhgcs/luma-ui/blob/main/skills/luma-ui/references/DaylightPanel.tsx)和[交互参考](https://github.com/yhgcs/luma-ui/blob/main/skills/luma-ui/references/motion.md)。

## 0.4.0 组件

| 在线案例                                                                       | 新增导出                                                      |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| [Astra · 深空观测站](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/astra) | `Planet`、`Starfield`、`Compass`、`RadialMenu`                |
| [Fizz · 气泡调饮](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/fizz)     | `LiquidGauge`、`PeelSticker`、`ChoiceChips`、`ConfettiButton` |
| [Folio · 蝴蝶图鉴](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/folio)   | `PageTurn`、`Filmstrip`、`Magnifier`、`Hotspots`              |
| [Relay · 文本工作流](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/relay) | `FlowCanvas`、`SplitPane`、`TreeView`、`LogStream`            |
| [Ridge · 山径计划](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/ridge)   | `PanZoom`、`PathProgress`、`ElevationChart`、`TimePicker`     |

联动组件时把状态保存在父组件。Planet 与 Compass 共用一个角度，PathProgress 与 ElevationChart 共用 0–100 的进度。缩放地图时保持底图比例。键盘替代操作及取消手势见[动效指南](https://github.com/yhgcs/luma-ui/blob/main/skills/luma-ui/references/motion.md)。

## 0.3.0 组件

| 在线案例                                                                     | 新增导出                                                          |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| [Halo · 灯光实验室](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/halo) | PowerButton、XYPad、ColorWheel、LevelFader、CoverFlow             |
| [Alto · 高山列车](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/alto)   | WheelPicker、SeatMap、RouteMap、SlideConfirm、SplitFlap           |
| [Forma · 动态海报](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/forma) | BezierEditor、Scrubber、GradientEditor、TransformBox、KineticType |
| [Orbit · 每日计划](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/orbit) | WeekStrip、BarChart、SwipeActions、ReorderList、CommandPalette    |

Stepper 新增可选的 `labels={{ decrease: '减少数量', increase: '增加数量' }}`。原有 `label` 仍用于输入框。升级时继续使用原来的导入方式和样式入口。

## 其他导出

- 基础组件有 Button、Badge、Avatar、Card。
- 表单组件有 Input、Textarea、Select、Checkbox、Switch、Slider、Stepper。
- 导航组件有 Segmented、Tabs、Dock、Steps、ActionMenu。
- 动效组件有 MagneticButton、TiltCard、FlipCard、Reaction、TextReveal、CardStack。
- 交互控件有 Dial、RangeSlider、ColorSwatch、Rating、ImageCompare、Waveform。
- 数据展示有 Calendar、Accordion、Progress、RollingNumber、ActivityRings、TrendChart、Heatmap。
- 反馈组件有 Dialog、Toast、Tooltip、Spinner、Sheet。

每个组件均导出同名的 Props 类型，如 `ButtonProps`。使用现代浏览器，Dialog 和 Sheet 依赖原生 `<dialog>`，玻璃材质在缺少背景模糊支持时退回实色。

## 动效与可访问性

动效遵循 `prefers-reduced-motion`。为图表、波形与旋钮提供业务标签和单位，保留清晰的键盘焦点。组件使用原生指针事件和 CSS 或浏览器动画接口，无需安装额外动画依赖。Waveform 接收采样和进度，播放由宿主管理。ImageCompare 接收前后两层，适用于图片或画布。

## Codex Skill

从 [Skill 安装页](https://yhgcs.github.io/luma-ui/?lang=zh#/skill) 复制一行命令，即可安装组件参考和 20 个完整的 React 模板。安装 Skill 是可选操作，安装组件库不会写入技能目录。

[MIT License](https://github.com/yhgcs/luma-ui/blob/main/LICENSE)
