# Luma UI 0.2.0 组件与主题参考

[English](components.en.md) · [中文在线参考](https://yhgcs.github.io/luma-ui/?lang=zh#/components)

```tsx
import { Button, Switch } from 'luma-kit-react'
import 'luma-kit-react/style.css'
```

## 导出与回调

- `Button` 的 `variant` 可选 primary、solid、secondary、ghost、danger，`size` 可选 sm、md、lg。`loading` 期间禁用。`pill` 为胶囊形。默认 `type="button"`，提交表单要显式设为 submit。
- `Card` 的 `variant` 可选 outline、soft、elevated、glass。`Avatar` 必传 `name`，可传 `src`、`fallback`、`size`。`Badge` 接受 `tone` 与 `dot`，内容作为 children。
- `Input`、`Textarea`、`Select` 使用原生 `value`、`defaultValue` 和 `onChange(event)`。传 `label`、`hint` 或 `error` 关联说明。`Input` 支持 `leading` 和 `trailing`。`Select` 为单选，传 option 子元素或 `options={[{ value, label, disabled }]}`。`className` 给字段外层，ref 指向原生表单控件。
- `Checkbox`、`Switch` 使用 `label` 和 `checked + onCheckedChange(boolean)` 或 `defaultChecked`。两者也接受原生 `onChange`。`Switch` 的 `tone` 仅为 accent 或 success。
- `Slider`、`Stepper` 使用数字 `value + onValueChange(number)` 或 `defaultValue`，支持 min、max、step、disabled。默认范围分别为 0–100 和 0–99。Slider 使用 `aria-label` 或外部 label，Stepper 必需 `label`。
- `Segmented` 必传 `label` 与 `options`，每项有 `label`、唯一字符串 `value` 和可选 `disabled`。可设 `stretch`。`Tabs` 必传 `label` 与 `items`，每项还需要 `content`。使用 `value + onValueChange(string)` 或 `defaultValue`。左右方向键切换，Home、End 跳转。
- `Accordion` 传 `items={[{value, title, content}]}`。即使只允许展开一项，`value`、`defaultValue` 和 `onValueChange` 也使用字符串数组。`multiple` 允许多项展开。
- `Calendar` 使用 Date 对象。可传 `locale`、`weekStartsOn={0}`（默认 1 代表周一）、`value` 或 `defaultValue` 和 `onValueChange(date)`。回调为本地时间中午，请按年月日读取。方向键在日期上移动，Enter 确认，Page Up/Down 跨月，Shift 加 Page Up/Down 跨年。
- `Progress` 使用 `value`、`max`、`tone` 和 `aria-label`。`Spinner` 使用 `size` 和 `label`。Badge、Progress、Toast 的 tone 支持 neutral、accent、success、warning、danger。
- `Dialog` 必传 `open`、`onOpenChange`、`title`。说明用 `description`，操作区用 `footer`，`closeOnBackdrop` 默认开启。处理关闭请求后调用方需更新 open。`Toast` 同为受控，消息通过 children 传递，`duration` 单位毫秒，0 表示手动关闭。`Tooltip` 传 `content`，只包裹一个可聚焦、支持 aria-describedby 的元素，`side` 可选 top 或 bottom，`delay` 单位毫秒。

## 0.2.0 新增

### 动效与手势

- `MagneticButton` 沿用 Button 的属性。`strength` 是吸附上限，0 至 24 像素。`TiltCard` 包裹内容，`angle` 限制在 0 至 30 度，`glare` 控制光斑，`disabled` 关闭跟随。
- `FlipCard` 传 `front`、`back` 和 `label`，可用 `axis="x"` 或 `"y"`，受控时传 `flipped` 和 `onFlippedChange(boolean)`，也可以提供 `defaultFlipped`。两面都使用静态内容。
- `CardStack` 使用 `label` 与 `items={[{id,content}]}`，传 `index` 和 `onIndexChange(number)` 或 `defaultIndex`。`labels` 可设置上一张和下一张按钮的名称。
- `Reaction` 传 `label`，配合 `active` 与 `onActiveChange(boolean)` 或 `defaultActive`。`count` 为调用方算好的数字。支持 `color` 和 `disabled`。
- `TextReveal` 传 `text`、`effect`（rise、blur、wave）和毫秒间隔 `stagger`。进入视口时播放。更换 key 可以重播。

### 数值、媒体和选项

- `Dial` 和 `Waveform` 需要 `label`，用 `value` 和 `onValueChange(number)` 或 `defaultValue`。可传 min、max、step、disabled、color 和 `formatValue(n)`。Dial 的 size 是直径。Waveform 另需 `samples` 振幅数组，可设 height。
- `RangeSlider` 的 `value` 或 `defaultValue` 是两个数构成的元组，`onValueChange([low, high])` 收到有序区间。`label` 为整个范围命名，`labels={[下限名称,上限名称]}` 给两个端点命名。支持 min、max、step、formatValue 和 disabled。
- `ColorSwatch` 传 `label` 与 `options={[{value,label,color,disabled}]}`，用 `value` 和 `onValueChange(string)` 或 `defaultValue`，尺寸为 sm、md、lg。`Rating` 传 `label`、数值 `value` 与 `onValueChange(number)` 或 `defaultValue`。`max` 为 1 至 10，0 分表示未评分。两者均支持 disabled。
- `ImageCompare` 传 `label`、`before`、`after`，内容可以是图像、SVG 或画布。`aspectRatio` 为数值宽高比，`labels` 是前后说明元组。`value` 与 `onValueChange(number)` 或 `defaultValue` 控制左图占比，范围 0 至 100。

### 导航与面板

- `Dock` 传 `label` 和 `items={[{value,label,icon,disabled}]}`，配合 `value` 与 `onValueChange(string)` 或 `defaultValue`。`magnification` 取 0 至 0.82。方向键移动工具焦点，Enter 或空格选定。
- `Steps` 必需 `label`、字符串列表 `items` 和从 0 开始的 `current`。传 `onStepChange(index)` 后可以回到已完成步骤，前进前由页面校验数据。
- `ActionMenu` 传 `label`、`trigger`、`items={[{value,label,icon,disabled,danger}]}` 和 `onSelect(value)`。trigger 放图标或文字，label 包含可见文本。`align` 取 start 或 end。
- `Sheet` 传 `open`、`onOpenChange`、`title`，内容为 children。支持 description、footer、closeLabel、closeOnBackdrop、width。`side` 为 right、left 或 bottom，底部把手支持拖动关闭。

### 数据展示

- `RollingNumber` 传数值 `value`，可设 decimals、minDigits、group、locale、duration。数字分组和小数精度由组件处理，单位放在旁边。
- `ActivityRings` 传 `label` 和 `rings={[{label,value,max,color,endColor}]}`。每环独立计算进度，max 默认 100。可选 size、thickness 和中心 children。
- `TrendChart` 和 `Heatmap` 传 `label`、`data={[{label,value}]}`。使用 `index` 与 `onIndexChange(number)` 或 `defaultIndex`，支持 `color` 和 `formatValue(n)`。TrendChart 可设 height 和 area。Heatmap 按列排布，rows 默认 7，max 用于统一颜色刻度。

## 样式

组件样式放在 CSS 层 `luma`。局部自定义覆盖放在主题边界或其内层。`--lu-accent` 控制主要背景色，`--lu-on-accent` 为其上文字，`--lu-accent-ink` 用于强调文字和焦点。`--lu-bg`、`--lu-panel`、`--lu-soft` 是表面色，`--lu-ink` 与 `--lu-muted` 为文字色。`--lu-radius` 接受带单位的值。

```css
.preferences {
  --lu-radius: 16px;
  --lu-accent: #00765d;
  --lu-on-accent: #fff;
  --lu-accent-ink: #00765d;
}
[data-luma-theme='dark'] .preferences {
  --lu-accent-ink: #67dfbf;
}
```

接入多语言应用时，使用项目中的翻译机制传入可见文案和辅助标签。日期与滚动数字可传 `locale`，关闭按钮用 `closeLabel`，双端控件用 `labels`，评分与单位分别用 `formatLabel` 和 `formatValue`。

交互细节可在本项目官网 `#/components/switch` 等路径直接体验。其他组件的路径为组件名全小写。访问 `#/components?group=new` 体验本版新增的 20 个组件，`#/components?group=motion` 只看动效分类。
