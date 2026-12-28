import type { ComponentName } from './catalog'

type Row = [property: string, type: string, usage: string]
const size: Row = ['size', "'sm' | 'md' | 'lg'", '默认为 md。']
const tone: Row = [
  'tone',
  "'neutral' | 'accent' | 'success' | 'warning' | 'danger'",
  '同时提供文字说明，避免仅靠颜色传达状态。',
]
const disabled: Row = ['disabled', 'boolean', '禁用输入与操作。']
const fields: Row[] = [
  ['label', 'ReactNode', '和内部表单控件自动关联。'],
  ['hint / error', 'ReactNode', '错误信息优先显示，并关联 aria-describedby。'],
  ['value / defaultValue', 'string', '分别用于受控值和初始值。'],
  ['onChange', 'ChangeEventHandler', '通过 event.target.value 读取当前输入。'],
  disabled,
]
const toggles: Row[] = [
  ['label', 'ReactNode', '点击文字也可以切换。无文字时请传 aria-label。'],
  ['checked / defaultChecked', 'boolean', '分别控制当前勾选和初始勾选。'],
  ['onCheckedChange', '(checked: boolean) => void', '直接获得布尔值，也支持原生 onChange。'],
  disabled,
]
const numeric: Row[] = [
  ['value / defaultValue', 'number', '当前数值或初始值。'],
  ['onValueChange', '(next: number) => void', '数值确认后触发。'],
  ['step', 'number', '每次调整的间隔，默认为 1。'],
  disabled,
]
const selection: Row[] = [
  ['label', 'string', '必填。为整个选项组提供可访问名称。'],
  ['value / defaultValue', 'string', '传入某一选项的 value，默认使用首个可用选项。'],
  ['onValueChange', '(next: string) => void', '在选择变更时获取选项的值。'],
]
const opened: Row[] = [
  ['open', 'boolean', '必填。由调用方持有显示状态。'],
  ['onOpenChange', '(open: boolean) => void', '必填。接收关闭请求并更新状态。'],
  ['closeLabel', 'string', '设置关闭按钮的可访问名称。'],
]
const scale: Row[] = [
  ['min / max', 'number', '默认范围为 0 到 100。'],
  ['formatValue', '(value: number) => string', '格式化读数，附上单位。'],
  ...numeric,
]
const point: Row[] = [
  ['label', 'string', '必填。描述数据集的含义。'],
  ['data', 'DataPoint[]', '按顺序传入包含 label 和数值 value 的数据点。'],
  ['index / defaultIndex', 'number', '当前索引或初始索引，默认选中最后一项。'],
  ['onIndexChange', '(index: number) => void', '选择数据点时触发。'],
  ['formatValue', '(value: number) => string', '格式化读数。'],
  ['color', 'string', '图表主色，支持 CSS 颜色。'],
]
export const api: Record<ComponentName, { tip: string; rows: Row[] }> = {
  Sky: {
    tip: '试试日落前后。只作装饰时省略 label，组件会自动暂停离屏动效。',
    rows: [
      ['label', 'string', '说明画面的天气和时刻。'],
      ['hour', 'number', '使用当地小时数，支持小数，跨午夜自动回绕。'],
      ['weather', 'clear / cloudy / rain / snow', '默认 clear，每种天气有独立的色彩和粒子。'],
      ['scene', 'coast / alpine / sky', '默认海岸，也可只画天空。'],
      ['paused', 'boolean', '暂停云层、水面和降水，保留静态画面。'],
    ],
  },
  AnalogClock: {
    tip: '不传 seconds 时读取系统时间，适合用同一个时刻对照多个时区。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['seconds', 'number', '从午夜开始的秒数，传值后暂停走时。'],
      ['offsetMinutes', 'number', '实时模式下相对 UTC 的固定分钟偏移，默认本地时区。'],
      ['size', 'number', '直径为 56–1024 像素，受父容器宽度限制。'],
      ['dial / ink / accent', 'string', '分别为表盘、刻度与指针、秒针颜色。'],
      ['signature / numerals', 'string / boolean', '设置表盘短铭文与小时数字。'],
    ],
  },
  MaterialPicker: {
    tip: '使用方向键试色。为每个材质提供有意义的文字名称。',
    rows: [
      ...selection,
      ['items', 'MaterialOption[]', '每项包含 value、label、color，可设 finish 和 disabled。'],
      ['items[].finish', 'metal / matte / woven / pearl', '默认为拉丝金属，支持哑光、织物和珠光。'],
      ['showLabels', 'boolean', '在样片下方显示文字。'],
      disabled,
    ],
  },
  ExplodedView: {
    tip: '向上拖动展开，向下合拢。方向键微调，Home 和 End 直达两端。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['layers', 'ReactNode[]', '按从底到顶的顺序提供等大的装饰层。请把操作按钮放在视图外。'],
      ['tilt', 'number', '展开时绕水平轴旋转的角度，默认 52°。'],
      ['spread', 'number', '最远两层的间距占容器宽度的百分比，默认 80。'],
      ...scale,
    ],
  },
  MorphPanel: {
    tip: '面板保持子元素状态。按 Escape 收起并将焦点还给标题。',
    rows: [
      ['summary', 'ReactNode', '始终可见的按钮内容，请勿嵌套其他控件。'],
      ['children', 'ReactNode', '展开后显示的内容，可以包含表单。'],
      ['open / defaultOpen', 'boolean', '当前或初始展开状态。'],
      ['onOpenChange', '(open: boolean) => void', '展开或收起时触发。'],
      disabled,
    ],
  },
  Envelope: {
    tip: '点按、回车或空格翻开信封。为纸片弹出预留上方空间。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['children', 'ReactNode', '展示在信封中的非交互内容。'],
      ['seal', 'ReactNode', '在蜡封上显示图标或字母。'],
      ['color', 'string', '信封纸张的基色。'],
      ['open / defaultOpen', 'boolean', '当前或初始展开状态。'],
      ['onOpenChange', '(open: boolean) => void', '展开或收起时触发。'],
      disabled,
    ],
  },
  CardFan: {
    tip: '拖动或点按卡片边缘，键盘用户可通过方向键切换。',
    rows: [
      ...selection,
      [
        'items',
        'FanItem[]',
        '每张卡包含 value、label、content 和可选的 disabled。卡面不应包含可聚焦控件。',
      ],
      ['angle', 'number', '相邻卡片的扇形夹角，范围为 0–30°。'],
      disabled,
    ],
  },
  SignaturePad: {
    tip: '用触控笔或手指书写。空格落笔，再按空格结束。用方向键移动，Shift 加速，Escape 取消当前笔。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      [
        'value / defaultValue',
        'readonly SignatureStroke[]',
        '每笔是一列 [x, y] 坐标，逻辑画布为 300 × 112。',
      ],
      [
        'onValueChange',
        '(strokes: readonly SignatureStroke[]) => void',
        '落笔完成、撤销或清空时返回全部笔迹。',
      ],
      ['ink / weight', 'string / number', '笔迹颜色和线宽，线宽范围为 0.5–18。'],
      ['undoLabel / clearLabel', 'string', '本地化撤销与清空按钮。'],
      disabled,
    ],
  },
  InkStamp: {
    tip: '保持按钮名称不变，使用按下状态表达确认与撤回。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['children', 'ReactNode', '印章上的文字或图标。'],
      ['pressed / defaultPressed', 'boolean', '控制当前或初始盖章状态。'],
      ['onPressedChange', '(next: boolean) => void', '每次盖章或撤销时接收布尔值。'],
      ['ink / angle', 'string / number', '印泥颜色与旋转角度，默认 −12°。'],
      disabled,
    ],
  },
  SunPath: {
    tip: '沿弧线选择一天中的时刻。日出和日落由调用方提供。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['sunrise / sunset', 'number', '本地十进制小时，默认 6 和 18。'],
      ['value / defaultValue', 'number', '以小时为单位，从 0 到 24。'],
      ['step', 'number', '默认 0.25 小时，即 15 分钟。'],
      ['onValueChange', '(hour: number) => void', '时刻变化时返回十进制小时。'],
      ['formatValue', '(hour: number) => string', '自定义辅助技术读出的时刻。'],
      disabled,
    ],
  },
  WindRose: {
    tip: '从正北顺时针传入等间隔数据，拖动选区或用方向键对比。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['data / labels', 'number[] / string[]', '各扇区数值和可选短标签，负值按零处理。'],
      ['value / defaultValue', 'number', '当前或初始扇区索引，从零开始。'],
      ['onValueChange', '(index: number) => void', '方向改变时返回索引。'],
      ['formatValue', '(index: number, value: number) => string', '为当前方向补充单位和读数。'],
      ['accent', 'string', '设置扇区颜色。'],
      disabled,
    ],
  },
  RangeBrush: {
    tip: '拖动两侧手柄或平移选框。Tab 依次聚焦两个端点，方向键按样本移动。',
    rows: [
      ['labels', '[string, string]', '分别描述起点与终点。'],
      ['data', 'number[]', '按时间或采样顺序排列，允许负数。'],
      ['value / defaultValue', '[number, number]', '包含两端的样本索引区间，从零开始。'],
      ['onValueChange', '(range: [number, number]) => void', '更新时返回有序的起止索引。'],
      ['formatValue', '(index: number) => string', '将索引格式化为时间或名称。'],
      ['accent', 'string', '设置趋势线与手柄颜色。'],
      disabled,
    ],
  },
  PixelCanvas: {
    tip: '拖动连续绘制，一笔只触发一次提交。方向键移动，回车或空格上色，Delete 擦除。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['columns / rows', 'number', '列数和行数范围为 1–64，默认 12 列，行数默认与列数一致。'],
      ['color', 'string', '使用空字符串擦除，否则传入 CSS 颜色。'],
      ['value / defaultValue', 'PixelFrame', '按行展开的颜色数组，左上角为首格。'],
      ['onValueChange', '(frame: string[]) => void', '返回绘制后的完整画布，便于维护撤销栈。'],
      ['grid', 'boolean', '显示辅助网格，默认开启。'],
      disabled,
    ],
  },
  SpritePlayer: {
    tip: '按相同网格尺寸提供所有帧。离屏、切换标签页或开启减少动态效果时自动暂停。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['columns / rows', 'number', '列数和行数范围为 1–64，默认 12 列，行数默认与列数一致。'],
      ['frames', 'readonly PixelFrame[]', '每帧是按行展开的颜色数组，空字符串表示透明。'],
      ['mode', 'loop / pingpong / once', '默认循环。往返模式不会重复首尾两帧。'],
      ['fps / startFrame', 'number / number', '帧率为 0.25–60，起始索引默认为 0。'],
      ['paused', 'boolean', '暂停时保留当前帧。'],
      ['onFrameChange', '(index: number) => void', '播放时通知当前帧索引。'],
    ],
  },
  DPad: {
    tip: '支持点按、长按和键盘方向键。连续移动时请使用函数式状态更新。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['labels', 'Record<PadDirection, string>', '为 up、right、down、left 指定本地化名称。'],
      ['onPress', '(direction: PadDirection) => void', '按下及持续连发时通知方向。'],
      ['repeat', 'boolean', '长按 370 毫秒后开始连发，默认开启。'],
      disabled,
    ],
  },
  Marquee: {
    tip: '点击切换暂停，左右键或拖动可手动滚动。减少动态效果时仍可手动浏览。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['children', 'ReactNode', '只放非交互内容，第二份循环副本会对辅助技术隐藏。'],
      ['speed', 'number', '每秒移动的像素数，默认为 37。'],
      ['reverse / fade', 'boolean', '反向滚动或关闭边缘渐隐。'],
      ['paused / defaultPaused', 'boolean', '当前或初始暂停状态。'],
      ['onPausedChange', '(next: boolean) => void', '手动暂停或恢复时触发。'],
    ],
  },
  Sankey: {
    tip: '适合对比两列之间的流量。点选流带或用 Tab 和回车追踪一条路径。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['links', 'readonly SankeyLink[]', '提供唯一 id、source、target 和正数 value，节点按名称汇总。'],
      ['links[].color / targetColor', 'string', '指定流带起点和终点的颜色。'],
      ['value / defaultValue', 'string', '当前或初始选项的 id。'],
      ['onValueChange', '(id: string) => void', '选中图形后接收其 id。'],
      ['formatValue', '(value: number) => string', '格式化读数。'],
      ['paused', 'boolean', '停止流带上的光点。'],
      disabled,
    ],
  },
  DonutChart: {
    tip: '点击弧段或使用 Tab 和回车。无正数时保留空环，避免显示无效百分比。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['data', 'readonly DonutSlice[]', '每项提供唯一 id、label、value 及可选 color。'],
      ['center', 'ReactNode', '自定义中心内容，默认显示合计或所选项。'],
      ['thickness / gap', 'number', '环宽为 3–32 个视图单位，间距按周长百分比计算。'],
      ['value / defaultValue', 'string', '当前或初始选项的 id。'],
      ['onValueChange', '(id: string) => void', '选中图形后接收其 id。'],
      ['formatValue', '(value: number) => string', '格式化读数。'],
      disabled,
    ],
  },
  DataTable: {
    tip: '点击列头排序，或用 Tab 和回车操作。使用稳定的行标识保持行移动效。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      [
        'rows / rowKey',
        'readonly Row[] / (row: Row) => string',
        '传入数据和唯一标识函数，排序不会修改原数组。',
      ],
      ['columns', 'readonly DataColumn<Row>[]', '每列提供 key、label 和返回字符串或数值的 value 函数。'],
      [
        'columns[].render / sortable / align',
        'function / boolean / string',
        '自定义内容、是否排序和对齐方式。排序始终基于 value。',
      ],
      ['sort / defaultSort', 'DataSort', '通过 key 和 direction（asc 或 desc）设置排序。'],
      ['onSortChange', '(sort: DataSort) => void', '在切换排序列或方向时触发。'],
      ['empty', 'ReactNode', '没有数据时横跨所有列的占位内容。'],
    ],
  },
  Combobox: {
    tip: '输入过滤选项，用上下键和回车选择。Escape 撤销尚未提交的搜索，输入法选字时不会提前确认。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      [
        'items',
        'readonly ComboOption[]',
        '每项包含 value、label 和可选的 keywords 字符串数组及 disabled。',
      ],
      ['value / defaultValue', 'string', '选中项的标识，默认无选中项。'],
      ['onValueChange', '(value: string) => void', '确认选项后触发，不会提交搜索文本。'],
      ['placeholder / emptyLabel', 'string', '设置输入提示和空结果文案。'],
      disabled,
    ],
  },
  Planet: {
    tip: '拖动或按左右键旋转。Page Up 和 Page Down 每次转动 15°。球面与环带在本地绘制。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['value / defaultValue', 'number', '当前角度或初始角度，以度为单位，自动环绕 360°。'],
      ['onValueChange', '(degrees: number) => void', '拖动或键盘调整时返回 0–359 的整数。'],
      ['surface', "'gas' | 'ice' | 'volcanic'", '选择气态、冰原或火山纹理。'],
      ['rings', 'boolean', '显示环带，气态行星默认开启。'],
      ['size', 'number', '设置画布宽度，单位为像素，自动适应窄容器。'],
      ['disabled', 'boolean', '禁用交互，保留显示。'],
    ],
  },
  Starfield: {
    tip: '给父容器设置高度。移入时光心随指针偏移，离开可视区或启用减少动态效果时静止。',
    rows: [
      ['count', 'number', '星点数量，最多 2000。'],
      ['speed', 'number', '相对速度 0–12，设为 0 时静止。'],
      ['color', 'string', '支持 CSS 颜色或主题变量。'],
      ['paused', 'boolean', '暂停飞行并保留当前航程。'],
      ['interactive', 'boolean', '是否让光心跟随指针。'],
    ],
  },
  Compass: {
    tip: '按方向键微调，Home 指向正北。将同一个角度传给 Planet 可联动两个控件。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['value / defaultValue', 'number', '当前角度或初始角度，以度为单位，自动环绕 360°。'],
      ['onValueChange', '(degrees: number) => void', '拖动或键盘调整时返回 0–359 的整数。'],
      ['directions', 'readonly [string, string, string, string]', '依次传入北、东、南、西的简写。'],
      ['disabled', 'boolean', '禁用交互，保留显示。'],
    ],
  },
  RadialMenu: {
    tip: '用简短文字或图标。方向键沿圆周移动，按 Esc 返回触发器。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['trigger', 'ReactNode', '中央触发按钮的内容。'],
      ['items', '{id, label, icon?, disabled?}[]', '环绕排列的操作，建议 3–8 项。'],
      ['onSelect', '(id: string) => void', '选择操作时传回标识。'],
      ['radius', 'number', '轨道半径，单位为像素。'],
    ],
  },
  LiquidGauge: {
    tip: '数值范围 0–100。用 fill 让波浪铺满自定义容器。建议把读数放在高对比度背景上。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['value', 'number', '液位百分比，超出范围时自动限制。'],
      ['color', 'string', '支持 CSS 颜色或主题变量。'],
      ['shape', "'circle' | 'rounded' | 'fill'", '圆形、圆角方形或充满父容器。'],
      ['size', 'number', '独立显示时的宽度。'],
      ['bubbles', 'number', '气泡数量，范围 0–60。'],
      ['paused', 'boolean', '暂停波纹与气泡动画。'],
      ['children', 'ReactNode', '覆盖在液面上的读数或图案。'],
    ],
  },
  PeelSticker: {
    tip: '拖动右下角，或用点按、空格键切换。下层内容应为非交互元素。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['children / reveal', 'ReactNode', '覆盖层和下层内容。'],
      ['open / defaultOpen', 'boolean', '当前或初始揭开状态。'],
      ['onOpenChange', '(open: boolean) => void', '揭开或复原时触发。'],
      ['size', 'number', '圆形贴纸的直径。'],
      ['disabled', 'boolean', '禁用交互，保留显示。'],
    ],
  },
  ChoiceChips: {
    tip: '达到上限时仍可取消已选项。用稳定的 value 表示选项，界面翻译只改 label。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['options', '{value, label, disabled?}[]', '提供唯一标识与可见标签。'],
      ['value / defaultValue', 'readonly string[]', '当前或初始选中项。'],
      ['onValueChange', '(items: string[]) => void', '返回新的选择列表。'],
      ['limit', 'number', '允许选中的最大数量，默认不限制。'],
      ['disabled', 'boolean', '禁用交互，保留显示。'],
    ],
  },
  ConfettiButton: {
    tip: '点击或按回车触发。需要等待提交结果时，先在 onClick 中调用 preventDefault 阻止庆祝动画。',
    rows: [
      ['children', 'ReactNode', '按钮标题和图标。'],
      ['particles', 'number', '碎纸数量，最大 90。'],
      ['colors', 'readonly string[]', '依次循环的碎纸配色。'],
      ['onClick', 'MouseEventHandler', '支持原生按钮事件和属性。'],
      ['disabled', 'boolean', '禁用交互，保留显示。'],
    ],
  },
  PageTurn: {
    tip: '从右向左拖过约四分之一页，松开翻页。方向键和 Home、End 也可以翻阅。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['items', 'PageItem[]', '每项提供唯一 id、可读名称 label 和展示内容 content。'],
      ['index / defaultIndex', 'number', '当前或初始索引，从 0 开始。'],
      ['onIndexChange', '(index: number) => void', '选择新索引时触发。'],
      ['controls', 'boolean', '是否显示上一页、下一页与页码。'],
      ['labels', '{ previous, next }', '为翻页按钮提供本地化名称。'],
    ],
  },
  Filmstrip: {
    tip: '横向滚动选择帧，或用方向键移动焦点。缩略图里只放展示内容。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['items', 'PageItem[]', '每项提供唯一 id、可读名称 label 和展示内容 content。'],
      ['index / defaultIndex', 'number', '当前或初始索引，从 0 开始。'],
      ['onIndexChange', '(index: number) => void', '选择新索引时触发。'],
      ['size', 'number', '单帧边长为 32–140 像素。'],
    ],
  },
  Magnifier: {
    tip: '点击开关镜片，移动指针或用方向键查看细节。按 Home 回到中心，Esc 收起镜片。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['src / alt', 'string', '图片地址和替代文字。'],
      ['zoom / size', 'number', '放大倍数和镜片直径。直径会适配画面。'],
      ['active / defaultActive', 'boolean', '是否显示放大镜，支持受控和非受控。'],
      ['onActiveChange', '(visible: boolean) => void', '开关镜片时触发。'],
    ],
  },
  Hotspots: {
    tip: '点击同一标记或按 Esc 关闭说明。使用百分比坐标让标记跟随图像缩放。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['children', 'ReactNode', '被标注的图片或插画。'],
      ['points', 'Hotspot[]', '包含 id、label、detail，x 和 y 是 0–100 的坐标。'],
      ['value / defaultValue', 'string | null', '当前或初始标记 id，null 表示收起。'],
      ['onValueChange', '(id: string | null) => void', '展开或收起说明时触发。'],
    ],
  },
  FlowCanvas: {
    tip: '拖动节点或用方向键移动，按住 Shift 增大步幅。节点坐标基于扣除边距后的区域。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['nodes / defaultNodes', 'FlowNode[]', '节点含 id、label、0–100 的 x 和 y，可附带图标与说明。'],
      ['onNodesChange', '(nodes: FlowNode[]) => void', '返回移动后的节点数组。'],
      ['edges', 'FlowEdge[]', '通过 from 和 to 连接节点，active 控制高亮。'],
      ['value / defaultValue', 'string', '当前或初始选中的项目 id。'],
      ['onValueChange', '(id: string) => void', '选择项目时触发。'],
      ['height / nodeWidth', 'number', '画布高度和节点宽度，单位为像素。'],
      ['movable / animated', 'boolean', '分别允许重新定位和连线流动。'],
      ['snap', 'number', '每次吸附的百分比间隔。'],
    ],
  },
  SplitPane: {
    tip: '拖动分隔线或按方向键调整比例，双击或按 Enter 还原。上下布局需要给容器设置高度。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['first / second', 'ReactNode', '两侧窗格的内容。'],
      ['direction', "'horizontal' | 'vertical'", '左右排列或上下排列。'],
      ['value / defaultValue', 'number', '受控值或初始值，取值范围为 0–100。'],
      ['onValueChange', '(value: number) => void', '交互时返回新的数值。'],
      ['min / max', 'number', '第一个窗格的占比范围，默认 15–85。'],
    ],
  },
  TreeView: {
    tip: '左右键展开、折叠或回到父级，上下键移动。按首字母跳转，Enter 选择叶子项。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['items', 'TreeItem[]', '节点支持 id、label、icon 和递归的 children。'],
      ['value / defaultValue', 'string', '当前或初始选中的项目 id。'],
      ['onValueChange', '(id: string) => void', '选择项目时触发。'],
      ['expanded / defaultExpanded', 'string[]', '当前或初始展开的分组 id。'],
      ['onExpandedChange', '(ids: string[]) => void', '分组开合时返回最新 id 列表。'],
    ],
  },
  LogStream: {
    tip: '追加日志时自动跟随。向上滚动暂停，再点跟随按钮跳到最新一行。为每一行提供稳定的 id。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['entries', 'LogEntry[]', '包括 id、message、可选 time 和级别 level。'],
      ['height', 'number', '显示区域高度，单位为像素。'],
      ['following / defaultFollowing', 'boolean', '受控或初始自动跟随状态。'],
      ['onFollowingChange', '(live: boolean) => void', '暂停或恢复跟随时触发。'],
      ['labels', '{ pause, resume, info, success, warning, error }', '自定义跟随按钮和四种级别文案。'],
    ],
  },
  PanZoom: {
    tip: '双击或双指缩放，按住 Alt 滚动可定点缩放。用 + 和 − 控制比例，方向键平移，Home 复位。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['children', 'ReactNode', '需要平移和放大的画面。用 data-no-pan 排除自定义控件。'],
      ['value / defaultValue', 'Viewport', '包含 scale 和相对视口中心的百分比偏移 x、y。'],
      ['onValueChange', '(view: Viewport) => void', '平移或缩放时返回受约束的视图。'],
      ['maxScale', 'number', '比例上限，范围为 1–16。'],
      ['controls / labels', 'boolean / { zoomIn, zoomOut, reset }', '控制按钮的显示和本地化名称。'],
      ['disabled', 'boolean', '禁用交互，保留显示。'],
    ],
  },
  PathProgress: {
    tip: '沿折线拖动或按方向键移动。用父容器限定宽高，路径以百分比坐标绘制。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['points', 'PathPoint[]', '从左上角计算的 x、y 坐标，取值为 0–100。'],
      ['track / thickness', 'string / number', '底线颜色和描边宽度，单位为像素。'],
      ['value / defaultValue', 'number', '受控值或初始值，取值范围为 0–100。'],
      ['onValueChange', '(value: number) => void', '交互时返回新的数值。'],
      ['step', 'number', '每次变化的百分比步长。'],
      ['formatValue', '(percent: number) => string', '为读屏工具格式化当前位置。'],
      ['color', 'string', '支持 CSS 颜色或主题变量。'],
      ['disabled', 'boolean', '禁用交互，保留显示。'],
    ],
  },
  ElevationChart: {
    tip: '点按或拖动游标读取插值。传入等间隔采样点，用相同进度关联路线和图表。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['values', 'number[]', '按顺序传入等间距的高度数据。'],
      ['formatHeight', '(height: number) => string', '自定义读数和单位。'],
      ['height', 'number', '显示区域高度，单位为像素。'],
      ['value / defaultValue', 'number', '受控值或初始值，取值范围为 0–100。'],
      ['onValueChange', '(value: number) => void', '交互时返回新的数值。'],
      ['step', 'number', '每次变化的百分比步长。'],
      ['formatValue', '(percent: number) => string', '为读屏工具格式化当前位置。'],
      ['color', 'string', '支持 CSS 颜色或主题变量。'],
      ['disabled', 'boolean', '禁用交互，保留显示。'],
    ],
  },
  TimePicker: {
    tip: '外圈选择 1–12 时，内圈选择 13–23 时与零时。按 Enter 切换时、分，方向键调整。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['labels', '{ hour, minute }', '小时与分钟的可访问名称。'],
      ['value / defaultValue', 'string', '24 小时制 HH:mm，初始值应与分钟步长对齐。'],
      ['onValueChange', '(time: string) => void', '返回完整的 HH:mm 字符串。'],
      ['minuteStep', '1 | 5 | 10 | 15 | 30', '选择分钟时的步长。'],
      ['size', 'number', '表盘直径，单位为像素。'],
      ['disabled', 'boolean', '禁用交互，保留显示。'],
    ],
  },
  PowerButton: {
    tip: '用 aria-pressed 区分开关状态。保持 label 不变，另用文字显示当前状态。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['pressed / defaultPressed', 'boolean', '受控或初始电源状态。'],
      ['onPressedChange', '(on: boolean) => void', '点击或按空格键时切换。'],
      ['size', 'number', '以像素指定大小。'],
      ['color', 'string', 'CSS 颜色，可传入主题变量。'],
      ['disabled', 'boolean', '禁用交互，保留显示。'],
    ],
  },
  XYPad: {
    tip: '左下角为原点，两轴范围均为 0–100。按 Tab 在两轴之间移动，方向键微调。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['labels', 'readonly [string, string]', '分别设置两条轴的读屏名称。'],
      ['value / defaultValue', 'readonly [number, number]', '受控的坐标对或一组初始值。'],
      ['onValueChange', '(point: [number, number]) => void', '接收一对新数值。'],
      ['grid', 'number', '每个方向的网格数，范围 2–40。'],
      ['height', 'number', '显示区域高度，单位为像素。'],
      ['color', 'string', 'CSS 颜色，可传入主题变量。'],
      ['disabled', 'boolean', '禁用交互，保留显示。'],
    ],
  },
  ColorWheel: {
    tip: '按顺时针改变色相。中心为灰色，边缘饱和度最高。明度单独控制。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['labels', 'readonly [string, string]', '分别设置两条轴的读屏名称。'],
      ['value / defaultValue', 'readonly [number, number]', '色相为 0–359 度，饱和度为 0–100%。'],
      ['onValueChange', '(point: [number, number]) => void', '接收一对新数值。'],
      ['lightness', 'number', 'HSL 明度，默认 55%，范围 1–99。'],
      ['size', 'number', '以像素指定大小。'],
      ['disabled', 'boolean', '禁用交互，保留显示。'],
    ],
  },
  LevelFader: {
    tip: '将相邻推子的范围和高度设为相同值，便于对比。支持上下方向键和 Page Up、Page Down。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['value / defaultValue', 'number', '受控读数或初始读数。'],
      ['onValueChange', '(n: number) => void', '调整数值时回调。'],
      ['min / max / step', 'number', '默认从 0 到 100，步长为 1。'],
      ['formatValue', '(n: number) => string', '显示带单位的读数。'],
      ['segments', 'number', '灯格数，范围 4–64。'],
      ['showValue', 'boolean', '是否显示当前读数，默认开启。'],
      ['height', 'number', '显示区域高度，单位为像素。'],
      ['color', 'string', 'CSS 颜色，可传入主题变量。'],
      ['disabled', 'boolean', '禁用交互，保留显示。'],
    ],
  },
  CoverFlow: {
    tip: '每个封面都是按钮，请使用非交互内容。点按两侧封面、滑动或用方向键切换。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      [
        'items',
        '{ id: string; label: string; content: ReactNode }[]',
        '按显示顺序提供唯一标识、名称和封面。',
      ],
      ['index / defaultIndex', 'number', '选中项的索引，从 0 开始。'],
      ['onIndexChange', '(index: number) => void', '选择发生变化时收到新索引。'],
      ['size', 'number', '以像素指定大小。'],
      ['disabled', 'boolean', '禁用交互，保留显示。'],
    ],
  },
  WheelPicker: {
    tip: '上下拖动有惯性，开启减少动态效果后只按实际距离移动。也支持点选和方向键。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['items', 'readonly string[]', '有序的选项文本。'],
      ['index / defaultIndex', 'number', '选中项的索引，从 0 开始。'],
      ['onIndexChange', '(index: number) => void', '选择发生变化时收到新索引。'],
      ['rows', '3 | 5 | 7', '可见行数，默认为 5。'],
      ['itemHeight', 'number', '单行高度，范围 26–72 像素。'],
      ['disabled', 'boolean', '禁用交互，保留显示。'],
    ],
  },
  SeatMap: {
    tip: '用 null 留出走道。方向键绕过空位和不可用位置。限选 1 个时，点选新座位自动替换。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['rows', '(string | null)[][]', '逐行提供唯一座位号或走道。'],
      ['unavailable', 'readonly string[]', '不可选择的座位号。'],
      ['value / defaultValue', 'readonly string[]', '受控或初始选座列表。'],
      ['onValueChange', '(seats: string[]) => void', '返回所有选中的座位。'],
      ['limit', 'number', '最大选择数，默认 1。'],
      ['disabled', 'boolean', '禁用交互，保留显示。'],
    ],
  },
  RouteMap: {
    tip: '适合少量站点。标记使用短名称，在图外补充全称与时间。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['stops', 'readonly string[]', '按经过顺序排列的站点简称。'],
      ['index / defaultIndex', 'number', '选中项的索引，从 0 开始。'],
      ['onIndexChange', '(index: number) => void', '选择发生变化时收到新索引。'],
      ['color', 'string', 'CSS 颜色，可传入主题变量。'],
      ['disabled', 'boolean', '禁用交互，保留显示。'],
    ],
  },
  SlideConfirm: {
    tip: '拖过九成后松手，或连续点按两次。聚焦后按回车或空格也能确认。业务提交由调用方处理。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['confirmLabel / successLabel', 'string', '再次点按时的提示和完成文案。'],
      ['confirmed / defaultConfirmed', 'boolean', '受控或初始完成状态。'],
      [
        'onConfirmedChange',
        '(done: boolean) => void',
        '确认后收到 true，下一次操作前将受控值重置为 false。',
      ],
      ['disabled', 'boolean', '禁用交互，保留显示。'],
    ],
  },
  SplitFlap: {
    tip: '适合短站名或时刻表。只为改变的字符翻页，读屏器会读出完整内容。',
    rows: [
      ['text', 'string', '要显示的文本。'],
      ['label', 'string', '可选，默认朗读原文。'],
      ['size', 'number', '以像素指定大小。'],
      ['duration', 'number', '动画时长，单位为毫秒。'],
    ],
  },
  BezierEditor: {
    tip: '拖动控制点设置 CSS 缓动曲线。Tab 在四个坐标间移动，X 范围 0–1，Y 可在 −0.5 到 1.5 之间回弹。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['value / defaultValue', 'BezierCurve', '依次传入 x1、y1、x2、y2。'],
      ['onValueChange', '(curve: BezierCurve) => void', '接收可用于 cubic-bezier 的四元组。'],
      ['progress', 'number', '可选轨迹点，传入曲线参数 t，范围 0–1。'],
      ['disabled', 'boolean', '禁用交互，保留显示。'],
    ],
  },
  Scrubber: {
    tip: '刻度向左移动时读数增加。点按、拖动或用方向键定位。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['value / defaultValue', 'number', '受控读数或初始读数。'],
      ['onValueChange', '(n: number) => void', '调整数值时回调。'],
      ['min / max / step', 'number', '默认从 0 到 100，步长为 1。'],
      ['formatValue', '(n: number) => string', '显示带单位的读数。'],
      ['tickSpacing', 'number', '相邻刻线的距离，单位为像素。'],
      ['majorEvery', 'number', '每隔多少步显示主刻度，默认 10。'],
      ['disabled', 'boolean', '禁用交互，保留显示。'],
    ],
  },
  GradientEditor: {
    tip: '拖动色标调整位置，点按下方色块修改当前颜色。新色标插入最长区间，保留至少两个色标。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      [
        'value / defaultValue',
        'readonly GradientStop[]',
        '按位置排列，offset 取 0–100，color 使用六位十六进制颜色。',
      ],
      ['onValueChange', '(stops: GradientStop[]) => void', '接收渐变的所有色标。'],
      ['maxStops', 'number', '色标数量上限，默认 8。'],
      ['labels', '{stop, color, add, remove}', '色标、取色、添加和删除的读屏名称。'],
      ['disabled', 'boolean', '禁用交互，保留显示。'],
    ],
  },
  TransformBox: {
    tip: '给父容器设置高度。拖动内容移动中心，左上角旋转，右下角缩放。Tab 依次调整四个参数。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['children', 'ReactNode', '放入非交互内容，使用父容器裁切。'],
      [
        'value / defaultValue',
        'TransformValue',
        'x、y 是百分比中心坐标，scale 为 0.35–2.2，rotate 为 −180 到 180 度。',
      ],
      [
        'onValueChange / onCommit',
        '(value: TransformValue) => void',
        '分别用于实时预览和操作结束时的保存。',
      ],
      ['handles', 'boolean', '显示边框与角标，默认开启。'],
      ['labels', '{scale, rotate}', '缩放与旋转的读屏名称。'],
      ['disabled', 'boolean', '禁用交互，保留显示。'],
    ],
  },
  KineticType: {
    tip: '适合标题与短句，沿用父级字体。默认播放一次，传入进度可与时间轴联动。',
    rows: [
      ['text', 'string', '要显示的文本。'],
      ['effect', "'wave' | 'arc' | 'stretch'", '选择波浪、弧形或拉伸。'],
      ['amplitude', 'number', '形变幅度，范围 0–1.5。'],
      ['progress', 'number', '传入 0 到 1 之间的进度，替代自动播放。'],
      ['duration', 'number', '动画时长，单位为毫秒。'],
    ],
  },
  WeekStrip: {
    tip: '按左右方向键选择日期，Page Up 和 Page Down 切换周。使用本地日期，跨月仍保留星期位置。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['value / defaultValue', 'Date', '受控或初始日期，默认为今天。'],
      ['onValueChange', '(date: Date) => void', '返回所选日期的本地正午。'],
      ['marks', 'readonly Date[]', '需要圆点标记的日期。'],
      ['locale / weekStartsOn', 'string / 0 | 1', '本地化日期，0 为周日，1 为周一。'],
      ['labels', '{previous, next}', '前后周按钮的名称。'],
    ],
  },
  BarChart: {
    tip: '按比例自动放置零线。按方向键逐项比较，颜色之外也会显示具体数值。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['data', '{label: string; value: number; color?: string}[]', '按顺序传入数据，可在单列覆盖颜色。'],
      ['index / defaultIndex', 'number', '选中项的索引，从 0 开始。'],
      ['onIndexChange', '(index: number) => void', '选择发生变化时收到新索引。'],
      ['formatValue', '(n: number) => string', '显示带单位的读数。'],
      ['height', 'number', '显示区域高度，单位为像素。'],
      ['color', 'string', 'CSS 颜色，可传入主题变量。'],
    ],
  },
  SwipeActions: {
    tip: '向行尾的反方向滑动，或点击更多按钮。按 Esc 收起。会删除数据的操作应允许撤销。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      ['children', 'ReactNode', '未展开时显示的行内容。'],
      ['actions', '{id, label, icon?, danger?, disabled?}[]', '每个操作需要唯一标识与短标签。'],
      ['onAction', '(id: string) => void', '选中操作后面板收起，再返回标识。'],
      ['open / defaultOpen', 'boolean', '受控或初始展开状态。'],
      ['onOpenChange', '(open: boolean) => void', '可用于限制只展开一行。'],
    ],
  },
  ReorderList: {
    tip: '拖动手柄排序，按 Esc 取消拖动。也可以用方向键，或点按手柄后选择上移、下移。用回调返回的新顺序更新列表。',
    rows: [
      ['label', 'string', '提供可访问名称。'],
      [
        'items',
        '{id: string; label: string; content: ReactNode}[]',
        '使用稳定且唯一的标识，不要用数组索引。',
      ],
      ['onOrderChange', '(ids: string[]) => void', '接收排序后的完整标识数组。'],
      ['labels', '{move, up, down}', '移动手柄和方向按钮的名称。'],
      ['disabled', 'boolean', '禁用交互，保留显示。'],
    ],
  },
  CommandPalette: {
    tip: '面板内按上下方向键选择，回车执行，Esc 关闭。打开快捷键由宿主绑定，避免多个面板同时响应。',
    rows: [
      ['title', 'string', '面板的可访问标题。'],
      ['open / onOpenChange', 'boolean / (open: boolean) => void', '由父组件控制打开与关闭。'],
      [
        'commands',
        'readonly CommandItem[]',
        '每项包含 id 和 label，可选 keywords、icon、hint、disabled。',
      ],
      ['onSelect', '(id: string) => void', '仅返回可用命令的标识。'],
      ['placeholder / empty / closeLabel', 'string', '搜索提示、空状态和关闭按钮的文字。'],
    ],
  },

  Button: {
    tip: '默认使用 type="button"。用于提交表单时显式传入 type="submit"，仅有图标时添加 aria-label。',
    rows: [
      ['variant', "'primary' | 'solid' | 'secondary' | 'ghost' | 'danger'", '默认为 primary。'],
      size,
      ['pill', 'boolean', '切换为胶囊形圆角。'],
      ['loading', 'boolean', '加载中显示指示器并禁用按钮。'],
      disabled,
      ['onClick', 'MouseEventHandler', '响应鼠标、触摸和键盘激活。'],
    ],
  },
  MagneticButton: {
    tip: '在桌面端短距离跟随指针，离开时回弹。触屏和减少动态效果模式下保持静止。沿用 Button 的原生按钮属性。',
    rows: [
      ['strength', 'number', '吸附位移上限，默认 9 像素，可设为 0 到 24。'],
      ['variant', 'ButtonProps["variant"]', '视觉层级，同 Button。'],
      size,
      ['pill / loading', 'boolean', '胶囊形与加载状态。'],
      ['onClick', 'MouseEventHandler', '点击或键盘激活时触发。'],
      disabled,
    ],
  },
  TiltCard: {
    tip: '给平面内容一点景深。指针移出后光斑淡出，卡片回正。避免将关键信息藏在倾斜状态中。',
    rows: [
      ['angle', 'number', '最大倾角，默认 10 度，范围 0 到 30。'],
      ['glare', 'boolean', '显示跟随指针的反射光，默认 true。'],
      ['children', 'ReactNode', '支持图像或自定义排版。'],
      ['disabled', 'boolean', '暂时停用视差和光斑。'],
    ],
  },
  FlipCard: {
    tip: '按 Enter 或空格翻面。两面都放静态内容，避免给按钮嵌套其他交互控件。',
    rows: [
      ['label', 'string', '必填。描述翻转操作。'],
      ['front / back', 'ReactNode', '必填。分别放置正面与背面的内容。'],
      ['axis', "'x' | 'y'", '翻转轴，默认 y。'],
      ['flipped / defaultFlipped', 'boolean', '是否显示背面。'],
      ['onFlippedChange', '(flipped: boolean) => void', '背面可见性变化时触发。'],
      disabled,
    ],
  },
  CardStack: {
    tip: '横向滑动或点按两侧箭头循环浏览。卡面使用非交互内容，操作按钮放在卡组外。',
    rows: [
      ['label', 'string', '必填。卡组名称。'],
      ['items', '{ id: string, content: ReactNode }[]', '顺序排列的卡片，id 应唯一。'],
      ['index / defaultIndex', 'number', '当前索引或初始索引，默认 0。'],
      ['onIndexChange', '(index: number) => void', '切换卡片时触发。'],
      ['labels', '{ previous: string, next: string }', '自定义切换按钮名称。'],
    ],
  },
  TextReveal: {
    tip: '进入视口时播放一次。修改 key 可以重播。读屏器会一次读完整段文字。',
    rows: [
      ['text', 'string', '必填。用于标题和短句。'],
      ['effect', "'rise' | 'wave' | 'blur'", '升起、波浪或聚焦，默认升起。'],
      ['stagger', 'number', '相邻字符间隔，默认 50 毫秒。'],
    ],
  },
  Reaction: {
    tip: '爱心表示当前用户是否喜欢，数字由调用方维护，可以在请求失败时一并回滚。',
    rows: [
      ['label', 'string', '必填。提供操作名称。'],
      ['active / defaultActive', 'boolean', '当前状态或初始状态。'],
      ['onActiveChange', '(active: boolean) => void', '激活或取消时触发。'],
      ['count', 'number', '可选。传入最终显示的数量。'],
      ['color', 'string', '选中颜色。'],
      disabled,
    ],
  },
  Dial: {
    tip: '沿外缘拖动，或按方向键逐步调节。Home 与 End 直达最小值和最大值。',
    rows: [
      ['label', 'string', '必填。旋钮名称。'],
      ['size', 'number', '直径，默认 132 像素。'],
      ['color', 'string', '刻度颜色。'],
      ...scale,
    ],
  },
  RangeSlider: {
    tip: '每一端都可以独立聚焦，两个端点不会交叉。可用 Tab 在上下限之间移动。',
    rows: [
      ['label', 'string', '必填。整个区间的含义。'],
      ['labels', '[string, string]', '两端的可访问名称，默认为下限和上限。'],
      ['value / defaultValue', '[number, number]', '当前区间或初始区间。'],
      ['onValueChange', '(pair: [number, number]) => void', '返回从小到大排列的两个数。'],
      ...scale.slice(0, 2),
      ...numeric.slice(2),
    ],
  },
  ColorSwatch: {
    tip: '每个色样都是带文字名称的原生单选项。配合显示已选颜色的名称。',
    rows: [
      ...selection,
      [
        'options',
        '{ value: string, label: string, color: string, disabled?: boolean }[]',
        '各选项的标识、名称和 CSS 颜色。',
      ],
      size,
      disabled,
    ],
  },
  Rating: {
    tip: '悬停可预览，点击或按方向键后才确认。未评分时传 0。',
    rows: [
      ['label', 'string', '必填。评分标题。'],
      ['max', 'number', '星星总数，默认 5，范围 1 到 10。'],
      ['formatLabel', '(n: number) => string', '为每一个评分提供可访问名称。'],
      ['color', 'string', '选中的填充色。'],
      ...numeric.slice(0, 2),
      disabled,
    ],
  },
  ImageCompare: {
    tip: '传入同一构图的两张图或画布。拖动、点按或用键盘调整分界，双击回中。',
    rows: [
      ['label', 'string', '必填。说明对比主题。'],
      ['before / after', 'ReactNode', '必填。左侧原图和右侧效果。'],
      ['labels', '[string, string]', '两侧说明文字。'],
      ['aspectRatio', 'number', '显示区域宽高比，默认 1.5。'],
      ...numeric.slice(0, 2),
    ],
  },
  Waveform: {
    tip: '用音频的 currentTime 作为 value，duration 作为 max。由播放器处理跳转和播放状态。',
    rows: [
      ['label', 'string', '必填。进度条名称。'],
      ['samples', 'number[]', '按时间排列的振幅，建议归一化到 0 至 1。'],
      ['height', 'number', '默认高度 54 像素。'],
      ['color', 'string', '已播放区间的颜色。'],
      ...scale,
    ],
  },
  RollingNumber: {
    tip: '直接更新数值即可触发数字滚动。用于价格与计数时，把货币符号和单位放在外面。',
    rows: [
      ['value', 'number', '必填。要显示的数。'],
      ['decimals', 'number', '保留小数位数，默认 0。'],
      ['minDigits', 'number', '整数最少位数，可为倒计时补零。'],
      ['group', 'boolean', '按语言习惯插入分组符。'],
      ['locale', 'string', '默认 zh-CN。'],
      ['duration', 'number', '每次滚动的毫秒数，默认 470。'],
    ],
  },
  ActivityRings: {
    tip: '圆环从外到内排列，每个目标单独计算比例。在旁边补上文字和实际读数。',
    rows: [
      ['label', 'string', '必填。圆环组名称。'],
      ['rings', 'Ring[]', '每项含 label、value、color，可选 max 和渐变终点 endColor。'],
      ['size / thickness', 'number', '直径默认 192 像素，线宽默认 16 个 SVG 单位。'],
      ['children', 'ReactNode', '中心内容，注意为圆环留白。'],
    ],
  },
  TrendChart: {
    tip: '悬停预览，点按、拖动或使用方向键确认数据点，切换数据集时曲线平滑过渡。',
    rows: [
      ...point,
      ['height', 'number', '绘图区高度，默认 154 像素。'],
      ['area', 'boolean', '显示渐变面积，默认 true。'],
    ],
  },
  Heatmap: {
    tip: '数据从上到下逐列填入。Tab 进入选中单元格，方向键选择邻近数据点。',
    rows: [
      ...point,
      ['rows', 'number', '每列的格数，默认 7。'],
      ['max', 'number', '最大颜色强度对应的数值，默认取数据峰值。'],
    ],
  },
  Dock: {
    tip: '移动指针放大邻近图标。方向键切换焦点，Enter 或空格确认工具。',
    rows: [
      ...selection,
      [
        'items',
        '{ value: string, label: string, icon: ReactNode, disabled?: boolean }[]',
        '工具标识、名称和图标。',
      ],
      ['magnification', 'number', '放大增量，范围 0 到 0.82，默认 0.46。'],
    ],
  },
  Steps: {
    tip: '用操作按钮控制下一步。提供回调后，已完成的步骤可点击返回。',
    rows: [
      ['label', 'string', '必填。描述整个流程。'],
      ['items', 'string[]', '按顺序填写步骤名。'],
      ['current', 'number', '必填。当前步骤，从 0 开始。'],
      ['onStepChange', '(index: number) => void', '点击已完成步骤时触发。'],
    ],
  },
  ActionMenu: {
    tip: '点击或按上下键打开，输入首字母查找菜单项，按 Esc 收起。trigger 内只使用普通文字或图标。',
    rows: [
      ['label', 'string', '必填。触发按钮名称。'],
      ['trigger', 'ReactNode', '按钮内部的内容。'],
      [
        'items',
        '{ value: string, label: string, icon?: ReactNode, disabled?: boolean, danger?: boolean }[]',
        '菜单项，可以标识危险操作。',
      ],
      ['onSelect', '(value: string) => void', '选择后执行对应命令。'],
      ['align', "'start' | 'end'", '水平对齐，默认 end。'],
      disabled,
    ],
  },
  Sheet: {
    tip: '使用原生 dialog 管理模态焦点。按 Esc 或点击关闭按钮收起。底部面板还可下拉把手收起。关闭后恢复触发器焦点。',
    rows: [
      ['title', 'ReactNode', '必填。描述当前任务。'],
      ['description / footer', 'ReactNode', '补充说明和固定操作区。'],
      ['side', "'right' | 'left' | 'bottom'", '默认从右侧展开。'],
      ['width', 'number', '面板宽度，默认 420 像素。'],
      ['closeOnBackdrop', 'boolean', '点击遮罩关闭，默认 true。'],
      ...opened,
    ],
  },
  Badge: {
    tip: '用简短的状态词补充上下文，让用户在无法分辨颜色时也能理解。',
    rows: [tone, ['dot', 'boolean', '显示同色状态点。'], ['children', 'ReactNode', '徽标文字或内容。']],
  },
  Avatar: {
    tip: '图片加载失败时自动回退。中文名称取前两个字符，多词名称取首尾词的首字母。',
    rows: [
      ['name', 'string', '必填。作为可访问名称与默认缩写。'],
      ['src', 'string', '头像地址。'],
      ['fallback', 'ReactNode', '自定义加载失败时的内容。'],
      size,
    ],
  },
  Card: {
    tip: '玻璃材质适合叠在照片上。纯色背景更适合描边或柔和底色。',
    rows: [
      ['variant', "'outline' | 'soft' | 'elevated' | 'glass'", '默认为 outline。'],
      ['children', 'ReactNode', '容器里的内容。'],
      ['className / style', 'string / CSSProperties', '调整布局和留白。'],
    ],
  },
  Input: {
    tip: '内容由父组件管理时，搭配 value 与 onChange。保留标签，避免只靠占位文本传达用途。',
    rows: [...fields, size, ['leading / trailing', 'ReactNode', '前后装饰或操作按钮。']],
  },
  Textarea: {
    tip: '启用字数限制时，可以用 hint 告知剩余字数。',
    rows: [
      ...fields,
      ['rows', 'number', '默认为 3 行。'],
      ['maxLength', 'number', '浏览器允许输入的最大长度。'],
    ],
  },
  Select: {
    tip: '原生单选菜单会跟随系统，移动端可直接使用手机的选择面板。',
    rows: [
      ...fields,
      size,
      ['options', '{ label, value, disabled? }[]', '传入时优先使用，也可以编写 option 子元素。'],
    ],
  },
  Checkbox: { tip: '多个复选框可以独立选择。提交表单时为每一项设置 name 和 value。', rows: toggles },
  Switch: {
    tip: '适合立即生效的设置。按空格打开或关闭，切换时保持标签语义稳定。',
    rows: [...toggles, size, ['tone', "'accent' | 'success'", '默认使用强调色。']],
  },
  Slider: {
    tip: '为滑块添加 aria-label。数值代表时间等特殊单位时，传入更易理解的 aria-valuetext。',
    rows: [['min / max', 'number', '默认范围 0 至 100。'], ...numeric],
  },
  Stepper: {
    tip: '直接输入后按 Enter 或移开焦点即可确认，按 Esc 可撤回尚未确认的输入。',
    rows: [
      ['label', 'string', '必填。用于输入框和加减按钮的名称。'],
      ['min / max', 'number', '默认范围 0 至 99。'],
      ['labels', '{decrease, increase}', '为减号和加号分别传入本地化的完整名称。'],
      ...numeric,
    ],
  },
  Segmented: {
    tip: '左右方向键在可用选项间移动，Home 和 End 跳至开头或末尾。',
    rows: [
      ['options', 'Option[]', '必填。每项包含 label、唯一的 value 和可选 disabled。'],
      ...selection,
      size,
      ['stretch', 'boolean', '占满可用宽度。'],
    ],
  },
  Tabs: {
    tip: '使用左右方向键移动并激活，Tab 键进入选中面板。后台面板会保留自身的状态。',
    rows: [
      [
        'items',
        '(Option & { content: ReactNode })[]',
        '必填。每项包含 label、唯一 value、content 和可选 disabled。',
      ],
      ...selection,
    ],
  },
  Calendar: {
    tip: '方向键按天或周移动。Page Up 和 Page Down 切换月份，按住 Shift 可跨年。Enter 确认日期。',
    rows: [
      ['value / defaultValue', 'Date', '本地日历日期，默认今天。'],
      ['onValueChange', '(day: Date) => void', '返回所选日期当地时间中午的副本。'],
      ['weekStartsOn', '0 | 1', '0 代表周日，默认 1 代表周一。'],
      ['locale', 'string', '默认 zh-CN。用于显示年月、星期和日期。'],
      ['labels', '{ previous, next, today }', '覆盖上个月、下个月、回到今天三个按钮名称。'],
    ],
  },
  Accordion: {
    tip: '标题按钮可用 Enter 和空格激活。展开项用数组表示，便于在单项与多项间切换。',
    rows: [
      ['items', '{ value, title, content, disabled? }[]', '必填。为每项提供唯一 value。'],
      ['multiple', 'boolean', '默认同时展开一项。'],
      ['value / defaultValue', 'string[]', '展开项或初始展开项。'],
      ['onValueChange', '(items: string[]) => void', '返回展开项的 value 列表。'],
    ],
  },
  Progress: {
    tip: '已知总量的任务适合显示进度。总量未知时可使用 Spinner。',
    rows: [
      ['value', 'number', '必填。当前进度，会限制在 0 到 max。'],
      ['max', 'number', '总量，默认 100。'],
      tone,
      ['aria-label', 'string', '提供任务名称。'],
    ],
  },
  Spinner: {
    tip: '使用 label 说明正在执行的操作。组件只负责指示等待，完成后由调用方移除。',
    rows: [size, ['label', 'string', '默认加载中，提供给辅助技术。']],
  },
  Dialog: {
    tip: '打开后原生 dialog 限制焦点范围。按 Esc 或点击关闭按钮时收到关闭请求，关闭后焦点回到触发器。',
    rows: [
      ['title', 'ReactNode', '必填。显示标题并标记对话框。'],
      ['description', 'ReactNode', '标题下的辅助说明。'],
      ['footer', 'ReactNode', '底部操作区域。'],
      ['closeOnBackdrop', 'boolean', '点击遮罩关闭，默认为 true。'],
      ...opened,
    ],
  },
  Toast: {
    tip: '鼠标停留或键盘聚焦时暂停关闭，移开后重新计时。重要操作请使用对话框确认。',
    rows: [...opened, ['duration', 'number', '默认 3500 毫秒，传入 0 等待手动关闭。'], tone],
  },
  Tooltip: {
    tip: '给可聚焦的单个子元素补充说明，按 Esc 收起。必要信息应在触屏上直接可见。',
    rows: [
      ['content', 'ReactNode', '必填。简短的补充说明。'],
      ['children', 'ReactElement', '必填。子元素需要透传 aria-describedby。'],
      ['side', "'top' | 'bottom'", '默认显示在上方。'],
      ['delay', 'number', '悬停延迟，默认 350 毫秒。键盘聚焦立即显示。'],
    ],
  },
}
