# Luma UI 0.5.0 组件与主题参考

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
- `Slider`、`Stepper` 使用数字 `value + onValueChange(number)` 或 `defaultValue`，支持 min、max、step、disabled。默认范围分别为 0–100 和 0–99。Slider 使用 `aria-label` 或外部 label，Stepper 必需 `label`。0.3.0 起可传 `labels={{ decrease: '减少数量', increase: '增加数量' }}` 指定两个按钮的完整读屏名称。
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

## 0.5.0 新增

### 材质与结构

- `AnalogClock` 传 `label`，省略 `seconds` 时显示实时时间，可用 `offsetMinutes` 指定固定 UTC 偏移。受控预览传从午夜起的秒数。`dial`、`ink`、`accent`、`signature`、`numerals` 决定表盘。
- `MaterialPicker` 与 `CardFan` 使用 `label`、`items`、`value + onValueChange(string)` 或 `defaultValue`。每项有唯一 `value`、`label`、可选 `disabled`。前者加 `color` 和 `finish`（metal、matte、woven、pearl），`showLabels` 显示名称。后者加非交互的 `content`，`angle` 调节扇形角度。
- `ExplodedView` 需要 `label` 与由底至顶的装饰层 `layers`，用数字 `value + onValueChange` 或 `defaultValue` 表达分离度，默认 0–100。支持 `tilt`、`spread`、`min`、`max`、`step`、`formatValue`。将实际按钮放在视图外。
- `MorphPanel` 的 `summary` 是触发按钮内容，展开正文为 children。`Envelope` 需要 `label`，支持 `color`、`seal` 与静态卡片 children。两者用 `open + onOpenChange(boolean)` 或 `defaultOpen`。

### 绘制和反馈

- `SignaturePad` 需要 `label`。`value` 或 `defaultValue` 是只读 `SignatureStroke[]`，每笔为 300 × 112 坐标中的点列 `[x, y][]`。`onValueChange` 返回所有笔迹。设置 `ink`、`weight`、`undoLabel`、`clearLabel`。空格起笔和结束，方向键移动。将签名视作私密内容，持久化前明确告诉用户。
- `InkStamp` 用 `label`、children、`pressed + onPressedChange(boolean)` 或 `defaultPressed`。`ink`、`angle` 设置印色及角度。
- `PixelCanvas` 用 `label` 和 `color`（空字符串擦除）。`value` 或 `defaultValue` 是从左上角按行排列的颜色数组，每笔完成后 `onValueChange(string[])` 更新。`grid` 控制网格。`SpritePlayer` 用相同数组构成 `frames`，传 `label`、`fps`、`mode`（loop、once、pingpong）、`paused`、`startFrame`、`onFrameChange(index)`。两者均用 `columns` 与 `rows`，每轴 1–64 格。
- `DPad` 用 `label`、`labels={{up,right,down,left}}`、`repeat` 和 `onPress(direction)`。连发时用函数式状态更新。`Marquee` 用 `label`、`speed`、`reverse`、`fade`、`paused + onPausedChange` 或 `defaultPaused`。循环复制的 children 仅放静态内容，避免重复 id 与焦点。

### 天气与数据

- `Sky` 传十进制 `hour`、`scene`（coast、alpine、sky）、`weather`（clear、cloudy、rain、snow）与 `paused`。装饰用途省略 `label`。`SunPath` 需要 `label`，用 `value + onValueChange` 或 `defaultValue` 选择 0–24 小时，`step` 默认 0.25，`sunrise` 和 `sunset` 来自调用方。
- `WindRose` 用 `label`、`data` 和可选 `labels`，从北顺时针排列，选择值为扇区索引。`RangeBrush` 传 `labels={[起点,终点]}` 与 `data`，选择值是含两端的索引元组。均支持 `value + onValueChange` 或 `defaultValue`、`formatValue`、`accent`、`disabled`。
- `Sankey` 的 `links` 每项有 `id, source, target, value`，可设 `color, targetColor`。`paused` 暂停流光。`DonutChart` 的 `data` 每项有 `id, label, value` 与可选 `color`，支持 `gap`、`thickness`、`center`。均传 `label`，使用唯一的字符串 id 作为 `value` 或 `defaultValue`。`onValueChange(id)` 选择，`formatValue(number)` 显示单位。
- `DataTable` 传 `label`、`rows`、稳定的 `rowKey(row)` 和 `columns`，列含 `key, label, value(row)` 及可选 `render(row), align, sortable`。以 `sort + onSortChange` 或 `defaultSort` 提供 `{key,direction}`，direction 为 asc 或 desc。
- `Combobox` 传 `label`、`items=[{label,value,keywords?,disabled?}]`，使用 `value + onValueChange(string)` 或 `defaultValue`。`keywords` 是字符串数组。提供 `placeholder` 和 `emptyLabel`。只在确认选项后提交值。

## 0.4.0 新增

点击组件名可查看参数类型和可运行代码。控件组合与键盘约定见[动效指南](motion.md)。

### [Astra · 深空观测站](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/astra)

- [Planet](https://yhgcs.github.io/luma-ui/?lang=zh#/components/planet) 拖动带光影和环带的球体，观察不同经度的纹理。 `label`、`value / defaultValue`、`onValueChange`、`surface`、`rings`、`size`、`disabled`。拖动或按左右键旋转。Page Up 和 Page Down 每次转动 15°。球面与环带在本地绘制。
- [Starfield](https://yhgcs.github.io/luma-ui/?lang=zh#/components/starfield) 让多层星点沿视线飞行，靠近光心时改变透视。 `count`、`speed`、`color`、`paused`、`interactive`。给父容器设置高度。移入时光心随指针偏移，离开可视区或启用减少动态效果时静止。
- [Compass](https://yhgcs.github.io/luma-ui/?lang=zh#/components/compass) 拖动环绕一周的方位刻度，平滑越过正北。 `label`、`value / defaultValue`、`onValueChange`、`directions`、`disabled`。按方向键微调，Home 指向正北。将同一个角度传给 Planet 可联动两个控件。
- [RadialMenu](https://yhgcs.github.io/luma-ui/?lang=zh#/components/radialmenu) 从中心展开一圈快捷操作，沿圆周选择。 `label`、`trigger`、`items`、`onSelect`、`radius`。用简短文字或图标。方向键沿圆周移动，按 Esc 返回触发器。

### [Fizz · 气泡调饮](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/fizz)

- [LiquidGauge](https://yhgcs.github.io/luma-ui/?lang=zh#/components/liquidgauge) 数值改变时双层波浪随水位上升和回落。 `label`、`value`、`color`、`shape`、`size`、`bubbles`、`paused`、`children`。数值范围 0–100。用 fill 让波浪铺满自定义容器。建议把读数放在高对比度背景上。
- [PeelSticker](https://yhgcs.github.io/luma-ui/?lang=zh#/components/peelsticker) 从贴纸右下角揭开表层，查看藏在下面的内容。 `label`、`children / reveal`、`open / defaultOpen`、`onOpenChange`、`size`、`disabled`。拖动右下角，或用点按、空格键切换。下层内容应为非交互元素。
- [ChoiceChips](https://yhgcs.github.io/luma-ui/?lang=zh#/components/choicechips) 点选可组合的标签，达到上限时保留取消入口。 `label`、`options`、`value / defaultValue`、`onValueChange`、`limit`、`disabled`。达到上限时仍可取消已选项。用稳定的 value 表示选项，界面翻译只改 label。
- [ConfettiButton](https://yhgcs.github.io/luma-ui/?lang=zh#/components/confettibutton) 按下按钮，让碎纸沿不同轨迹弹起、翻滚并落下。 `children`、`particles`、`colors`、`onClick`、`disabled`。点击或按回车触发。需要等待提交结果时，先在 onClick 中调用 preventDefault 阻止庆祝动画。

### [Folio · 蝴蝶图鉴](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/folio)

- [PageTurn](https://yhgcs.github.io/luma-ui/?lang=zh#/components/pageturn) 拖动页边翻阅插图，用方向键逐页阅读。 `label`、`items`、`index / defaultIndex`、`onIndexChange`、`controls`、`labels`。从右向左拖过约四分之一页，松开翻页。方向键和 Home、End 也可以翻阅。
- [Filmstrip](https://yhgcs.github.io/luma-ui/?lang=zh#/components/filmstrip) 沿胶片滚动浏览，选中的缩略图自动进入视野。 `label`、`items`、`index / defaultIndex`、`onIndexChange`、`size`。横向滚动选择帧，或用方向键移动焦点。缩略图里只放展示内容。
- [Magnifier](https://yhgcs.github.io/luma-ui/?lang=zh#/components/magnifier) 在图像上移动圆形镜片，放大查看局部纹理。 `label`、`src / alt`、`zoom / size`、`active / defaultActive`、`onActiveChange`。点击开关镜片，移动指针或用方向键查看细节。按 Home 回到中心，Esc 收起镜片。
- [Hotspots](https://yhgcs.github.io/luma-ui/?lang=zh#/components/hotspots) 将说明锚定在画面坐标上，点按标记阅读详情。 `label`、`children`、`points`、`value / defaultValue`、`onValueChange`。点击同一标记或按 Esc 关闭说明。使用百分比坐标让标记跟随图像缩放。

### [Relay · 文本工作流](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/relay)

- [FlowCanvas](https://yhgcs.github.io/luma-ui/?lang=zh#/components/flowcanvas) 移动流程节点，跟随连线上的光点查看处理顺序。 `label`、`nodes / defaultNodes`、`onNodesChange`、`edges`、`value / defaultValue`、`onValueChange`、`height / nodeWidth`、`movable / animated`、`snap`。拖动节点或用方向键移动，按住 Shift 增大步幅。节点坐标基于扣除边距后的区域。
- [SplitPane](https://yhgcs.github.io/luma-ui/?lang=zh#/components/splitpane) 拖动分隔条，或用键盘重新分配两个窗格的空间。 `label`、`first / second`、`direction`、`value / defaultValue`、`onValueChange`、`min / max`。拖动分隔线或按方向键调整比例，双击或按 Enter 还原。上下布局需要给容器设置高度。
- [TreeView](https://yhgcs.github.io/luma-ui/?lang=zh#/components/treeview) 展开嵌套分组，通过方向键在层级间穿行。 `label`、`items`、`value / defaultValue`、`onValueChange`、`expanded / defaultExpanded`、`onExpandedChange`。左右键展开、折叠或回到父级，上下键移动。按首字母跳转，Enter 选择叶子项。
- [LogStream](https://yhgcs.github.io/luma-ui/?lang=zh#/components/logstream) 逐行查看带级别的消息，向上翻阅时暂停跟随。 `label`、`entries`、`height`、`following / defaultFollowing`、`onFollowingChange`、`labels`。追加日志时自动跟随。向上滚动暂停，再点跟随按钮跳到最新一行。为每一行提供稳定的 id。

### [Ridge · 山径计划](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/ridge)

- [PanZoom](https://yhgcs.github.io/luma-ui/?lang=zh#/components/panzoom) 拖动画面、双指缩放，或用键盘定位目标。 `label`、`children`、`value / defaultValue`、`onValueChange`、`maxScale`、`controls / labels`、`disabled`。双击或双指缩放，按住 Alt 滚动可定点缩放。用 + 和 − 控制比例，方向键平移，Home 复位。
- [PathProgress](https://yhgcs.github.io/luma-ui/?lang=zh#/components/pathprogress) 沿自定义折线拖动游标，按实际路径长度读取进度。 `label`、`points`、`track / thickness`、`value / defaultValue`、`onValueChange`、`step`、`formatValue`、`color`、`disabled`。沿折线拖动或按方向键移动。用父容器限定宽高，路径以百分比坐标绘制。
- [ElevationChart](https://yhgcs.github.io/luma-ui/?lang=zh#/components/elevationchart) 沿渐变面积图查看高度，游标在采样点之间连续插值。 `label`、`values`、`formatHeight`、`height`、`value / defaultValue`、`onValueChange`、`step`、`formatValue`、`color`、`disabled`。点按或拖动游标读取插值。传入等间隔采样点，用相同进度关联路线和图表。
- [TimePicker](https://yhgcs.github.io/luma-ui/?lang=zh#/components/timepicker) 旋转表针或用方向键选择小时和分钟。 `label`、`labels`、`value / defaultValue`、`onValueChange`、`minuteStep`、`size`、`disabled`。外圈选择 1–12 时，内圈选择 13–23 时与零时。按 Enter 切换时、分，方向键调整。

## 0.3.0 新增

### 光线和空间控制

- [PowerButton](https://yhgcs.github.io/luma-ui/?lang=zh#/components/powerbutton) 按下带背光的实体按键，切换电源状态。 `label`、`pressed / defaultPressed`、`onPressedChange`、`size`、`color`、`disabled`。用 aria-pressed 区分开关状态。保持 label 不变，另用文字显示当前状态。
- [XYPad](https://yhgcs.github.io/luma-ui/?lang=zh#/components/xypad) 拖动交点，同时调整两个独立的参数。 `label`、`labels`、`value / defaultValue`、`onValueChange`、`grid`、`height`、`color`、`disabled`。左下角为原点，两轴范围均为 0–100。按 Tab 在两轴之间移动，方向键微调。
- [ColorWheel](https://yhgcs.github.io/luma-ui/?lang=zh#/components/colorwheel) 绕圆心选择色相，靠近中心降低饱和度。 `label`、`labels`、`value / defaultValue`、`onValueChange`、`lightness`、`size`、`disabled`。按顺时针改变色相。中心为灰色，边缘饱和度最高。明度单独控制。
- [LevelFader](https://yhgcs.github.io/luma-ui/?lang=zh#/components/levelfader) 上下推拉带灯刻度，精细调整强度或增益。 `label`、`value / defaultValue`、`onValueChange`、`min / max / step`、`formatValue`、`segments`、`showValue`、`height`、`color`、`disabled`。将相邻推子的范围和高度设为相同值，便于对比。支持上下方向键和 Page Up、Page Down。
- [CoverFlow](https://yhgcs.github.io/luma-ui/?lang=zh#/components/coverflow) 横向滑动封面，按松手速度选择下一张。 `label`、`items`、`index / defaultIndex`、`onIndexChange`、`size`、`disabled`。每个封面都是按钮，请使用非交互内容。点按两侧封面、滑动或用方向键切换。

### 铁路与确认流程

- [WheelPicker](https://yhgcs.github.io/luma-ui/?lang=zh#/components/wheelpicker) 上下拨动选项，松手后让选中项吸附到中线。 `label`、`items`、`index / defaultIndex`、`onIndexChange`、`rows`、`itemHeight`、`disabled`。上下拖动有惯性，开启减少动态效果后只按实际距离移动。也支持点选和方向键。
- [SeatMap](https://yhgcs.github.io/luma-ui/?lang=zh#/components/seatmap) 跨过走道选择座位，自动避开已占用的位置。 `label`、`rows`、`unavailable`、`value / defaultValue`、`onValueChange`、`limit`、`disabled`。用 null 留出走道。方向键绕过空位和不可用位置。限选 1 个时，点选新座位自动替换。
- [RouteMap](https://yhgcs.github.io/luma-ui/?lang=zh#/components/routemap) 沿弧线选择站点，观察已走过的路程。 `label`、`stops`、`index / defaultIndex`、`onIndexChange`、`color`、`disabled`。适合少量站点。标记使用短名称，在图外补充全称与时间。
- [SlideConfirm](https://yhgcs.github.io/luma-ui/?lang=zh#/components/slideconfirm) 将滑块推至终点确认操作，松手太早会自动滑回。 `label`、`confirmLabel / successLabel`、`confirmed / defaultConfirmed`、`onConfirmedChange`、`disabled`。拖过九成后松手，或连续点按两次。聚焦后按回车或空格也能确认。业务提交由调用方处理。
- [SplitFlap](https://yhgcs.github.io/luma-ui/?lang=zh#/components/splitflap) 字符改变时，每块机械字牌独立翻落。 `text`、`label`、`size`、`duration`。适合短站名或时刻表。只为改变的字符翻页，读屏器会读出完整内容。

### 创意编辑

- [BezierEditor](https://yhgcs.github.io/luma-ui/?lang=zh#/components/beziereditor) 拖动两个控制点，调整速度与回弹幅度。 `label`、`value / defaultValue`、`onValueChange`、`progress`、`disabled`。拖动控制点设置 CSS 缓动曲线。Tab 在四个坐标间移动，X 范围 0–1，Y 可在 −0.5 到 1.5 之间回弹。
- [Scrubber](https://yhgcs.github.io/luma-ui/?lang=zh#/components/scrubber) 左右拖动刻度带，或轻点刻线精确定位读数。 `label`、`value / defaultValue`、`onValueChange`、`min / max / step`、`formatValue`、`tickSpacing`、`majorEvery`、`disabled`。刻度向左移动时读数增加。点按、拖动或用方向键定位。
- [GradientEditor](https://yhgcs.github.io/luma-ui/?lang=zh#/components/gradienteditor) 拖动色标调整分布，增删颜色并实时预览渐变。 `label`、`value / defaultValue`、`onValueChange`、`maxStops`、`labels`、`disabled`。拖动色标调整位置，点按下方色块修改当前颜色。新色标插入最长区间，保留至少两个色标。
- [TransformBox](https://yhgcs.github.io/luma-ui/?lang=zh#/components/transformbox) 移动画布上的内容，拖动角标旋转或等比缩放。 `label`、`children`、`value / defaultValue`、`onValueChange / onCommit`、`handles`、`labels`、`disabled`。给父容器设置高度。拖动内容移动中心，左上角旋转，右下角缩放。Tab 依次调整四个参数。
- [KineticType](https://yhgcs.github.io/luma-ui/?lang=zh#/components/kinetictype) 让文字沿波浪或弧线起伏，或逐个拉伸字符。 `text`、`effect`、`amplitude`、`progress`、`duration`。适合标题与短句，沿用父级字体。默认播放一次，传入进度可与时间轴联动。

### 日程和命令

- [WeekStrip](https://yhgcs.github.io/luma-ui/?lang=zh#/components/weekstrip) 逐周浏览日期，用小圆点标出有安排的日子。 `label`、`value / defaultValue`、`onValueChange`、`marks`、`locale / weekStartsOn`、`labels`。按左右方向键选择日期，Page Up 和 Page Down 切换周。使用本地日期，跨月仍保留星期位置。
- [BarChart](https://yhgcs.github.io/luma-ui/?lang=zh#/components/barchart) 点选数据柱查看数值，比较零线两侧的变化。 `label`、`data`、`index / defaultIndex`、`onIndexChange`、`formatValue`、`height`、`color`。按比例自动放置零线。按方向键逐项比较，颜色之外也会显示具体数值。
- [SwipeActions](https://yhgcs.github.io/luma-ui/?lang=zh#/components/swipeactions) 将内容滑向一侧，展开归档与删除等快捷操作。 `label`、`children`、`actions`、`onAction`、`open / defaultOpen`、`onOpenChange`。向行尾的反方向滑动，或点击更多按钮。按 Esc 收起。会删除数据的操作应允许撤销。
- [ReorderList](https://yhgcs.github.io/luma-ui/?lang=zh#/components/reorderlist) 拖动手柄调整列表顺序，或用方向键移动一项。 `label`、`items`、`onOrderChange`、`labels`、`disabled`。拖动手柄排序，按 Esc 取消拖动。也可以用方向键，或点按手柄后选择上移、下移。用回调返回的新顺序更新列表。
- [CommandPalette](https://yhgcs.github.io/luma-ui/?lang=zh#/components/commandpalette) 输入关键词快速查找命令，按回车执行选择。 `title`、`open / onOpenChange`、`commands`、`onSelect`、`placeholder / empty / closeLabel`。面板内按上下方向键选择，回车执行，Esc 关闭。打开快捷键由宿主绑定，避免多个面板同时响应。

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
