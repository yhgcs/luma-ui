import { english } from './locales/messages'
import type { ComponentName } from './catalog'

function choice<T extends string>(label: string, values: Record<T, string>, initial: NoInfer<T>) {
  return {
    label,
    initial,
    options: Object.entries<string>(values as Record<string, string>).map(([value, label]) => ({
      value,
      label,
    })),
  }
}
const toggle = (label: string, initial: boolean) => ({ label, initial })
const range = (label: string, initial: number, min: number, max: number) => ({ label, initial, min, max })
const text = (label: string, initial: string) => ({ label, initial })
const size = (initial: 'sm' | 'md' | 'lg' = 'md') =>
  choice('尺寸', { sm: '小号', md: '中号', lg: '大号' }, initial)
const tone = (initial: 'neutral' | 'accent' | 'success' | 'warning' | 'danger') =>
  choice(
    '颜色',
    {
      neutral: '中性灰',
      accent: '强调蓝',
      success: '成功绿',
      warning: '提醒橙',
      danger: '警示红',
    },
    initial,
  )
const disabled = toggle('禁用', false)
const checked = toggle('初始选中', true)
const type = choice('排列方式', { top: '上方', bottom: '下方' }, 'top')

export type Setting = {
  label: string
  initial: string | boolean | number
  options?: { value: string; label: string }[]
  min?: number
  max?: number
}
export type Values = Record<string, Setting['initial']>
const signal = choice('光色', { '#57e8b4': '薄荷', '#ffbd5c': '琥珀', '#a89cff': '浅紫' }, '#57e8b4')
const ink = choice('主色', { '#7355f5': '紫罗兰', '#0871d5': '海蓝', '#df5020': '珊瑚' }, '#7355f5')
export const controls = {
  Sky: {
    hour: range('时刻', 17, 0, 23),
    scene: choice('景观', { coast: '海岸', alpine: '雪峰', sky: '纯天空' }, 'coast'),
    weather: choice('天气', { clear: '晴朗', cloudy: '多云', rain: '雨天', snow: '下雪' }, 'clear'),
    paused: toggle('暂停动画', false),
  },
  AnalogClock: {
    dial: choice('表盘', { '#173d43': '松石绿', '#432b25': '红棕', '#162039': '午夜蓝' }, '#173d43'),
    numerals: toggle('显示数字', false),
    live: toggle('实时时钟', true),
    hour: range('固定小时', 10, 0, 23),
  },
  MaterialPicker: {
    showLabels: toggle('显示名称', true),
    disableLast: toggle('禁用末项', false),
    disabled,
  },
  ExplodedView: {
    defaultValue: range('初始分离度', 72, 0, 100),
    tilt: range('倾斜角度', 54, 0, 78),
    disabled,
  },
  MorphPanel: { expand: toggle('初始展开', false), disabled },
  Envelope: {
    expand: toggle('初始展开', false),
    color: choice('信封颜色', { '#7e95b9': '雾蓝', '#b65d53': '陶红', '#447d73': '孔雀绿' }, '#7e95b9'),
    disabled,
  },
  CardFan: { angle: range('扇形夹角', 16, 0, 28), disabled },
  SignaturePad: { ink, weight: range('笔画粗细', 3, 1, 8), disabled },
  InkStamp: {
    angle: range('印章角度', -10, -45, 45),
    defaultPressed: toggle('初始盖章', true),
    disabled,
  },
  SunPath: {
    defaultValue: range('时刻', 15, 0, 24),
    sunrise: range('日出', 6, 3, 9),
    sunset: range('日落', 18, 16, 22),
    disabled,
  },
  WindRose: { defaultValue: range('初始方向', 1, 0, 7), accent: ink, disabled },
  RangeBrush: { start: range('选区起点', 5, 0, 12), accent: ink, disabled },
  PixelCanvas: { color: ink, grid: toggle('显示网格', true), disabled },
  SpritePlayer: {
    fps: range('每秒帧数', 6, 1, 22),
    mode: choice('播放顺序', { loop: '循环', pingpong: '往返', once: '单次' }, 'pingpong'),
    paused: toggle('暂停动画', false),
  },
  DPad: { repeat: toggle('长按连发', true), disabled },
  Marquee: {
    speed: range('滚动速度', 42, 8, 140),
    reverse: toggle('反向滚动', false),
    fade: toggle('边缘渐隐', true),
  },
  Sankey: { paused: toggle('暂停动画', false), disabled },
  DonutChart: { thickness: range('环宽', 18, 5, 28), gap: range('弧段间距', 1, 0, 6), disabled },
  DataTable: { descending: toggle('默认降序', true), sortable: toggle('允许排序', true) },
  Combobox: {
    placeholder: text('占位文字', '输入城市名称'),
    disableLast: toggle('禁用末项', false),
    disabled,
  },
  Planet: {
    surface: choice('星球表面', { gas: '气态', ice: '冰原', volcanic: '火山' }, 'gas'),
    rings: toggle('显示星环', true),
    defaultValue: range('起始经度', 18, 0, 359),
    disabled,
  },
  Starfield: {
    count: range('星点数量', 420, 40, 1200),
    speed: range('飞行速度', 4, 0, 12),
    interactive: toggle('跟随指针', true),
    paused: toggle('暂停动画', false),
  },
  Compass: { defaultValue: range('起始方向', 346, 0, 359), disabled },
  RadialMenu: { radius: range('环形半径', 78, 62, 124), disableLast: toggle('禁用末项', false) },
  LiquidGauge: {
    start: range('初始液位', 62, 0, 100),
    color: ink,
    bubbles: range('气泡数量', 12, 0, 46),
    paused: toggle('暂停动画', false),
  },
  PeelSticker: {
    defaultOpen: toggle('初始揭开', false),
    size: range('贴纸大小', 142, 88, 196),
    disabled,
  },
  ChoiceChips: { limit: range('选择上限', 3, 1, 6), disabled },
  ConfettiButton: { particles: range('礼花数量', 36, 8, 74), disabled },
  PageTurn: { defaultIndex: range('起始页', 0, 0, 2), controls: toggle('翻页按钮', true) },
  Filmstrip: { defaultIndex: range('选中帧', 2, 0, 7), size: range('缩略图尺寸', 52, 34, 84) },
  Magnifier: {
    zoom: range('放大倍数', 3, 2, 7),
    size: range('镜片直径', 104, 58, 154),
    defaultActive: toggle('默认放大', true),
  },
  Hotspots: { opened: toggle('展开首个标记', false), third: toggle('显示第三处标记', true) },
  FlowCanvas: {
    movable: toggle('移动节点', true),
    animated: toggle('连线动效', true),
    snap: range('吸附间距', 5, 1, 20),
  },
  SplitPane: {
    direction: choice('布局方向', { horizontal: '左右', vertical: '上下' }, 'horizontal'),
    defaultValue: range('起始占比', 43, 20, 80),
  },
  TreeView: { open: toggle('默认展开目录', true), subgroup: toggle('嵌套分组', true) },
  LogStream: { height: range('日志高度', 92, 68, 138), defaultFollowing: toggle('自动跟随', true) },
  PanZoom: { maxScale: range('最大放大倍数', 4, 2, 8), controls: toggle('缩放按钮', true), disabled },
  PathProgress: {
    defaultValue: range('起始进度', 38, 0, 100),
    thickness: range('线条粗细', 6, 2, 12),
    disabled,
  },
  ElevationChart: {
    height: range('曲线高度', 126, 82, 168),
    defaultValue: range('起始进度', 57, 0, 100),
    disabled,
  },
  TimePicker: { size: range('表盘直径', 145, 130, 210), everyFive: toggle('五分钟一格', true), disabled },
  PowerButton: {
    defaultPressed: toggle('初始开启', true),
    size: range('直径', 90, 48, 160),
    color: signal,
    disabled,
  },
  XYPad: {
    initialX: range('横向位置', 62, 0, 100),
    initialY: range('纵向位置', 58, 0, 100),
    grid: range('网格密度', 12, 4, 24),
    color: choice('光色', { '#86aeff': '海蓝', '#ffbd5c': '琥珀', '#a89cff': '浅紫' }, '#86aeff'),
    disabled,
  },
  ColorWheel: {
    initialHue: range('初始色相', 258, 0, 359),
    size: range('直径', 142, 90, 205),
    lightness: range('明度', 55, 10, 85),
    disabled,
  },
  LevelFader: {
    start: range('初始值', 72, 0, 100),
    color: signal,
    segments: range('刻度数量', 22, 6, 40),
    disabled,
  },
  CoverFlow: {
    defaultIndex: range('起始索引', 2, 0, 4),
    size: range('封面边长', 111, 64, 170),
    disabled,
  },
  WheelPicker: {
    defaultIndex: range('起始索引', 3, 0, 6),
    rows: choice('行数', { '3': '3', '5': '5', '7': '7' }, '5'),
    disabled,
  },
  SeatMap: { limit: range('最多可选座位', 2, 1, 6), reserved: toggle('显示已占座位', true), disabled },
  RouteMap: { defaultIndex: range('起始索引', 2, 0, 3), color: ink, disabled },
  SlideConfirm: { label: text('文字', '滑动提交'), disabled },
  SplitFlap: {
    text: text('文字', 'ALTO'),
    size: range('字号', 34, 16, 46),
    duration: range('时长（毫秒）', 460, 0, 1000),
  },
  BezierEditor: {
    start: range('控制点高度', 85, -45, 140),
    progress: range('轨迹位置', 42, 0, 100),
    disabled,
  },
  Scrubber: { start: range('初始值', 42, 0, 100), tickSpacing: range('刻度间距', 8, 6, 18), disabled },
  GradientEditor: { maxStops: range('色标上限', 6, 3, 10), disabled },
  TransformBox: { start: range('初始角度', -12, -90, 90), handles: toggle('显示控制柄', true), disabled },
  KineticType: {
    text: text('文字', 'MOTION'),
    effect: choice('排列效果', { wave: '波浪', arc: '弧形', stretch: '拉伸' }, 'wave'),
    amplitude: range('幅度（%）', 98, 0, 150),
    duration: range('时长（毫秒）', 1800, 500, 4000),
  },
  WeekStrip: {
    locale: choice('显示语言', { 'zh-CN': '中文', 'en-US': 'English', 'ja-JP': '日本語' }, 'zh-CN'),
    sunday: toggle('周日起始', false),
    dots: toggle('标记日程', true),
  },
  BarChart: {
    defaultIndex: range('起始索引', 3, 0, 6),
    height: range('图表高度', 97, 64, 200),
    color: ink,
    negative: toggle('包含负值', false),
  },
  ReorderList: { numbered: toggle('显示序号', true), disabled },
  SwipeActions: { defaultActive: toggle('初始展开', false), more: toggle('显示删除操作', true) },
  CommandPalette: { placeholder: text('占位文本', '输入命令'), shortcuts: toggle('显示提示', true) },
  Button: {
    variant: choice(
      '样式',
      { primary: '强调', solid: '黑白', secondary: '次要', ghost: '透明', danger: '危险' },
      'primary',
    ),
    size: size(),
    pill: toggle('胶囊形', true),
    loading: toggle('加载中', false),
    disabled,
  },
  MagneticButton: {
    variant: choice('样式', { solid: '黑白', primary: '强调', secondary: '次要' }, 'solid'),
    size: size('lg'),
    strength: range('吸附距离', 12, 0, 24),
    disabled,
  },
  TiltCard: { angle: range('最大倾角', 14, 0, 30), glare: toggle('跟随光晕', true), disabled },
  FlipCard: {
    axis: choice('翻转轴', { x: '水平轴', y: '垂直轴' }, 'y'),
    defaultFlipped: toggle('先显示背面', false),
    disabled,
  },
  TextReveal: {
    text: text('文字', '让灵感自然流动'),
    effect: choice('效果', { rise: '升起', wave: '波浪', blur: '聚焦' }, 'wave'),
    stagger: range('逐字间隔（毫秒）', 85, 0, 200),
  },
  Reaction: {
    defaultActive: toggle('初始喜欢', false),
    showCount: toggle('显示数量', true),
    color: choice('颜色', { '#cf2451': '莓红', '#7854eb': '紫罗兰', '#1473db': '海蓝' }, '#cf2451'),
    disabled,
  },
  CardStack: { defaultIndex: range('起始索引', 0, 0, 2), english: toggle('英文地名', false) },
  Dial: {
    start: range('初始值', 68, 0, 100),
    diameter: range('直径', 148, 90, 228),
    color: choice('刻度颜色', { '#3584f5': '海蓝', '#ec793d': '琥珀', '#01aa8f': '碧绿' }, '#3584f5'),
    disabled,
  },
  RangeSlider: {
    start: range('初始下限', 200, 0, 850),
    step: choice('步长', { '1': '1', '10': '10', '50': '50' }, '10'),
    disabled,
  },
  ColorSwatch: {
    defaultValue: choice(
      '初始颜色',
      { coral: '珊瑚', almond: '杏仁', jade: '松石', cloud: '星云', stone: '曜石' },
      'jade',
    ),
    size: size(),
    disabled,
  },
  Rating: {
    start: range('初始评分', 4, 0, 5),
    color: choice('颜色', { '#ffa628': '琥珀', '#fa647d': '蜜桃', '#7661dc': '鸢尾' }, '#ffa628'),
    disabled,
  },
  ImageCompare: {
    start: range('分界位置', 46, 0, 100),
    ratio: choice('宽高比', { '1': '1∶1', '1.5': '3∶2', '1.78': '16∶9' }, '1.78'),
  },
  Waveform: {
    start: range('起始秒数', 22, 0, 60),
    height: range('波形高度', 74, 34, 144),
    color: choice('颜色', { '#7465ec': '紫罗兰', '#2386f8': '海蓝', '#2bb47e': '薄荷' }, '#7465ec'),
    disabled,
  },
  RollingNumber: {
    start: range('初始值', 1286, 0, 9999),
    duration: range('时长（毫秒）', 550, 0, 1600),
    group: toggle('数字分组', true),
    decimals: choice('小数位数', { '0': '0', '1': '1', '2': '2' }, '0'),
  },
  ActivityRings: {
    start: range('初始进度', 84, 0, 100),
    diameter: range('直径', 162, 146, 240),
    thickness: range('线条粗细', 16, 4, 20),
  },
  TrendChart: {
    height: range('图表高度', 83, 64, 200),
    area: toggle('填充面积', true),
    color: choice('线条颜色', { '#3383f6': '海蓝', '#01ac8f': '翡翠', '#9e6eff': '浅紫' }, '#3383f6'),
  },
  Heatmap: {
    defaultIndex: range('初始索引', 62, 0, 83),
    rows: choice('行数', { '4': '4', '6': '6', '7': '7' }, '7'),
    color: choice('颜色', { '#13965b': '森林', '#207bf0': '海蓝', '#9156ed': '薰衣草' }, '#13965b'),
  },
  Dock: {
    defaultValue: choice(
      '初始页面',
      { home: '首页', photo: '相册', music: '音乐', mail: '邮件' },
      'home',
    ),
    zoom: range('放大幅度（%）', 52, 0, 82),
  },
  Steps: { start: range('当前索引', 1, 0, 2), allowBack: toggle('可返回上一步', true) },
  ActionMenu: { align: choice('水平对齐', { start: '起始', end: '末尾' }, 'end'), disabled },
  Sheet: {
    side: choice('展开方向', { right: '右侧', left: '左侧', bottom: '底部' }, 'right'),
    width: range('宽度', 406, 280, 620),
    closeOnBackdrop: toggle('点击遮罩关闭', true),
  },
  Badge: { tone: tone('success'), dot: toggle('状态点', true), message: text('文字', '已同步') },
  Avatar: { size: size('lg'), name: text('姓名', 'Lin Mu'), picture: toggle('显示图片', false) },
  Card: {
    variant: choice(
      '材质',
      { glass: '毛玻璃', outline: '描边', soft: '柔和', elevated: '阴影' },
      'glass',
    ),
    title: text('标题', '山间来信'),
  },
  Input: {
    label: text('标签', '显示名称'),
    placeholder: text('占位文本', '输入你的名字'),
    error: toggle('显示错误', false),
    disabled,
  },
  Textarea: { rows: range('行数', 3, 2, 6), limit: range('字数上限', 80, 20, 200), disabled },
  Select: { label: text('标签', '语言偏好'), size: size(), disabled },
  Checkbox: { label: text('标签', '同时保存到本地'), defaultChecked: checked, disabled },
  Switch: {
    tone: choice('开启颜色', { accent: '强调蓝', success: '绿色' }, 'success'),
    size: size('lg'),
    defaultChecked: checked,
    disabled,
  },
  Slider: {
    start: range('初始值', 60, 0, 100),
    step: choice('步长', { '1': '1', '5': '5', '10': '10' }, '1'),
    disabled,
  },
  Stepper: { start: range('初始数量', 2, 0, 10), step: range('步长', 1, 1, 5), disabled },
  Segmented: {
    size: size(),
    defaultValue: choice('初始选项', { day: '日', week: '周', month: '月' }, 'week'),
    stretch: toggle('占满宽度', false),
  },
  Tabs: {
    defaultValue: choice('初始页面', { overview: '概览', files: '文件', people: '成员' }, 'overview'),
    disableLast: toggle('禁用成员页', false),
  },
  Calendar: {
    locale: choice('显示语言', { 'zh-CN': '中文', 'en-US': 'English', 'ja-JP': '日本語' }, 'zh-CN'),
    sunday: toggle('周日起始', false),
  },
  Accordion: { multiple: toggle('多项展开', false), expand: toggle('展开第一项', false) },
  Progress: { value: range('进度', 65, 0, 100), tone: tone('accent') },
  Spinner: { size: size(), label: text('文字', '正在载入') },
  Dialog: { title: text('弹窗标题', '保存本次更改？'), closeOnBackdrop: toggle('点击遮罩关闭', true) },
  Toast: {
    tone: tone('success'),
    duration: range('显示秒数', 3, 1, 10),
    message: text('提示文字', '这是一条示例通知'),
  },
  Tooltip: { side: type, delay: range('延迟毫秒', 250, 0, 800), text: text('提示文字', '添加到收藏夹') },
} satisfies Record<ComponentName, Record<string, Setting>>

export type Settings<N extends ComponentName> = {
  [K in keyof (typeof controls)[N]]: (typeof controls)[N][K] extends { initial: infer V } ? V : never
}

export function defaults(name: ComponentName, en = false): Values {
  return Object.fromEntries(
    Object.entries(controls[name]).map(([key, setting]) => {
      const value = setting.initial
      if (!en || typeof value !== 'string') return [key, value]
      return [key, key === 'locale' ? 'en-US' : english(value)]
    }),
  )
}
