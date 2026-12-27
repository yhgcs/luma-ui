# Luma UI

[体验组件](https://yhgcs.github.io/luma-ui/#/components) · [四个页面案例](https://yhgcs.github.io/luma-ui/#/examples) · [使用指南](https://yhgcs.github.io/luma-ui/#/docs) · [GitHub](https://github.com/yhgcs/luma-ui)

40 accessible React components with TypeScript types, CSS variables, dark mode and reduced motion support.

40 个支持 TypeScript 的 React 组件，使用 ESM、独立样式和 CSS 变量。运行时仅要求宿主提供 React 与 React DOM 18.2+（18 系列）或 19.x。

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

## 导出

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

从 [Skill 安装页](https://yhgcs.github.io/luma-ui/#/skill) 复制一行命令，即可安装组件参考和四个完整的 React 模板。安装 Skill 是可选操作，安装组件库不会写入技能目录。

[MIT License](https://github.com/yhgcs/luma-ui/blob/main/LICENSE)
