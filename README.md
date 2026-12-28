<p align="center"><strong>简体中文</strong>　·　<a href="README.en.md">English</a></p>

<h1 align="center"><img src="docs/demos/luma.svg" alt="" width="38" height="38" align="center"> Luma UI</h1>

<p align="center"><strong>40 个 React 组件，4 个完整应用，配套一个 Codex Skill。</strong><br>在线调整参数，复制正在运行的 TSX，或从一个完整页面开始。</p>

<p align="center">
  <a href="https://yhgcs.github.io/luma-ui/?lang=zh#/">官网</a>　·　
  <a href="https://yhgcs.github.io/luma-ui/?lang=zh#/components">组件</a>　·　
  <a href="https://yhgcs.github.io/luma-ui/?lang=zh#/examples">案例</a>　·　
  <a href="https://yhgcs.github.io/luma-ui/?lang=zh#/docs">文档</a>　·　
  <a href="https://yhgcs.github.io/luma-ui/?lang=zh#/skill">AI Skill</a>　·　
  <a href="https://www.npmjs.com/package/luma-kit-react">npm</a>
</p>

<a href="https://yhgcs.github.io/luma-ui/?lang=zh#/components"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/demos/components-zh.webp"><img src="docs/demos/components-zh.gif" width="100%" alt="Luma UI 交互实录。移动光感卡片、更新活动圆环、翻转登机牌、拖动图像分界线、旋转调节亮度和滑动卡组。"></picture></a>

<p align="center">
  <a href="https://yhgcs.github.io/luma-ui/?lang=zh#/components/tiltcard">光感卡片</a> · <a href="https://yhgcs.github.io/luma-ui/?lang=zh#/components/activityrings">活动圆环</a> · <a href="https://yhgcs.github.io/luma-ui/?lang=zh#/components/flipcard">翻转卡片</a> · <a href="https://yhgcs.github.io/luma-ui/?lang=zh#/components/imagecompare">图像对比</a> · <a href="https://yhgcs.github.io/luma-ui/?lang=zh#/components/dial">旋钮</a> · <a href="https://yhgcs.github.io/luma-ui/?lang=zh#/components/cardstack">层叠卡组</a>
</p>

## 快速开始

在现有 React 项目中安装。支持 React 和 React DOM 18.2–18.x 或 19.x，内置 TypeScript 声明，动效无需额外依赖。

```sh
npm install luma-kit-react
```

在应用入口加载一次样式。试着关掉提醒，再打开它，滑块会记住上次的音量。

```tsx
'use client'

import { useState } from 'react'
import { Card, Slider, Switch } from 'luma-kit-react'
import 'luma-kit-react/style.css'

export default function Preferences() {
  const [enabled, setEnabled] = useState(true)
  return (
    <Card style={{ display: 'grid', gap: 16, maxWidth: 360 }}>
      <Switch label="允许提醒" checked={enabled} onCheckedChange={setEnabled} />
      <Slider aria-label="提醒音量" defaultValue={65} disabled={!enabled} />
    </Card>
  )
}
```

在页面或容器上设置 `data-luma-theme="dark"` 即可切换深色模式。试试[主题编辑器](https://yhgcs.github.io/luma-ui/?lang=zh#/docs)，再把生成的 CSS 复制回项目。

## 四个可以直接操作的应用

点击动图进入应用。右上角的「查看源码」能打开实际运行的文件、跳转到组件文档，也能下载独立的 React 项目。

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://yhgcs.github.io/luma-ui/?lang=zh#/examples/shop"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/demos/shop-zh.webp"><img src="docs/demos/shop-zh.gif" width="100%" alt="用珍珠白、苔藓绿、石墨黑预览同一款耳机，选择旅行套装后打开购物袋"></picture></a>
      <br><br>
      <a href="https://yhgcs.github.io/luma-ui/?lang=zh#/examples/shop"><strong>Aural · 耳机商店 ↗</strong></a>
      <p>切换配色和套装，把耳机加入购物袋。结算全程模拟。</p>
    </td>
    <td width="50%" valign="top">
      <a href="https://yhgcs.github.io/luma-ui/?lang=zh#/examples/studio"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/demos/studio-zh.webp"><img src="docs/demos/studio-zh.gif" width="100%" alt="把峡湾照片改为黑白，拖动分界线，再切换到青橙与暖调"></picture></a>
      <br><br>
      <a href="https://yhgcs.github.io/luma-ui/?lang=zh#/examples/studio"><strong>Lenso · 照片调色台 ↗</strong></a>
      <p>试用预设，拖动分界线对比原图。照片只在本机处理。</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://yhgcs.github.io/luma-ui/?lang=zh#/examples/pulse"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/demos/pulse-zh.webp"><img src="docs/demos/pulse-zh.gif" width="100%" alt="Pulse 从七天切换到三十天，切换至步数并拖动趋势图，联动运动记录"></picture></a>
      <br><br>
      <a href="https://yhgcs.github.io/luma-ui/?lang=zh#/examples/pulse"><strong>Pulse · 运动看板 ↗</strong></a>
      <p>切换时间范围，沿曲线查看每天的圆环和训练记录。</p>
    </td>
    <td width="50%" valign="top">
      <a href="https://yhgcs.github.io/luma-ui/?lang=zh#/examples/focus"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/demos/focus-zh.webp"><img src="docs/demos/focus-zh.gif" width="100%" alt="Still 选择十秒倒计时，黑胶唱片转动，拖动播放位置后暂停计时"></picture></a>
      <br><br>
      <a href="https://yhgcs.github.io/luma-ui/?lang=zh#/examples/focus"><strong>Still · 专注播放器 ↗</strong></a>
      <p>开启倒计时，让唱针落下，再拖动波形定位播放。</p>
    </td>
  </tr>
</table>

下载的项目自带中英文切换、样式、素材和本地组件包。解压后执行 `npm install`、`npm run dev` 即可预览。

## 在 Codex 中使用

准备 Node.js 22.20+，在终端执行一次即可安装 Skill、组件参考和四个应用模板。

```sh
npx -y skills@1.12.2 add https://yhgcs.github.io/luma-ui/ -g -a codex -y
```

打开一个新的 Codex 会话，试试这个需求。

> 用 $luma-ui 把 Pulse 改成阅读看板。用旋钮设置每日目标，让阅读记录同步更新进度圆环和热力图。启动预览，检查手机布局和键盘操作。

[安装与更新](https://yhgcs.github.io/luma-ui/?lang=zh#/skill) · [组件与主题](skills/luma-ui/references/components.md) · [动效与键盘](skills/luma-ui/references/motion.md) · [生成项目](skills/luma-ui/references/pages.md)

## 在本地运行

使用 Node.js 20.19+（20 系列）或 22.12+ 和 npm。

```sh
git clone https://github.com/yhgcs/luma-ui.git
cd luma-ui
npm ci
npm run dev
```

打开终端打印的地址。用 `⌘ K` 或 `Ctrl K` 搜索组件，用右上角的语言按钮切换中英文。分享预览链接时，语言、主题和修改过的参数会一起保留。

执行 `npm run offline` 可生成一份可独立打开的 `dist/Luma-UI.html`。测试、构建与下载清单见[开发指南](docs/DEVELOPMENT.md)。

---

[组件包](packages/ui/README.md) · [贡献指南](CONTRIBUTING.md) · [更新记录](CHANGELOG.md) · [素材来源](docs/ASSETS.md) · [校验值](https://yhgcs.github.io/luma-ui/downloads/SHA256SUMS) · [MIT 许可证](LICENSE)
