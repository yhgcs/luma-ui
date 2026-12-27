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
