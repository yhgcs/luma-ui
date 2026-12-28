# 动效与键盘

[English](motion.en.md) · [组件参考](components.md)

## 选择最能表达变化的效果

| 交互               | 组件                                      | 状态与替代操作                                                                                   |
| ------------------ | ----------------------------------------- | ------------------------------------------------------------------------------------------------ |
| 悬停反馈           | MagneticButton、TiltCard、Dock            | 触屏也要能点按。重要信息始终显示，键盘焦点有独立轮廓                                             |
| 显示另一面或下一项 | FlipCard、CardStack                       | 翻面后检查读屏内容，卡组提供前后按钮和方向键。两者的卡面中不放链接、输入框或按钮                 |
| 点赞或数字变化     | Reaction、RollingNumber                   | 状态与计数用同一数据源。给失败请求回滚，避免每一帧播报                                           |
| 对比与定位         | ImageCompare、Waveform、Dial、RangeSlider | 除了拖动，也要支持方向键与 Home、End。双端滑块分别说明上下限。波形和旋钮提供带单位的 formatValue |
| 关联图表           | ActivityRings、Heatmap、TrendChart        | 共享当前记录的日期或 ID，分别换算索引。补充文字标签、单位和数据空态                              |
| 分步编辑           | Sheet、Steps、ActionMenu                  | Esc 优先收起最内层，关闭归还焦点。添加保存或完成按钮，避免只靠拖动                               |
| 文字进入视口       | TextReveal                                | 用于一行短标题。避免用于长文、验证错误或需要马上读取的金额                                       |

## 0.5.0 的组合与手势

- **显示与拆解**　AnalogClock 不传 `seconds` 时读取实时时钟。固定预览时传入午夜起的秒数。MaterialPicker 和 CardFan 用方向键切换，跳过禁用项。ExplodedView 的图层只负责展示，交互控件放在外部，给分离程度提供文字读数。MorphPanel 收起时检查焦点能回到触发按钮。
- **纸张与手写**　Envelope 内只放静态预览。用单独的表单编辑内容，InkStamp 的按下态与预览共享。SignaturePad 按空格或 Enter 起笔与收笔，方向键移动，Shift 加大步幅，Esc 取消当前一笔。未完成的笔迹不写入导出。
- **时间与气象**　按 [DaylightPanel](DaylightPanel.tsx) 让 Sky 与 SunPath 共享十进制小时。给 WindRose 的扇区提供方位名称和单位。RangeBrush 的两个端点都可聚焦，拖动内部整体平移，统计时包含首尾样本。图表宽度变化后也要复查端点。
- **像素与循环**　PixelCanvas 用方向键移动，空格或 Enter 绘制，Delete 或退格擦除。保持 SpritePlayer 的行列、帧顺序与导出一致。DPad 长按会重复触发，松开与取消都应结束连发。给循环横幅和动画保留暂停入口，减少动态效果时允许用户主动播放。
- **筛选与图表**　Combobox 用上下键定位选项，回车确认，Esc 丢弃搜索词，Tab 离开。DataTable 的排序键使用原始值，单元格单独格式化。以稳定 id 关联 Sankey 流线和 DonutChart 扇区，键盘确认与点击应得到相同结果，数据清空时同步清理选择。

## 0.4.0 的组合与手势

- **观测与方位**　[PlanetPanel.tsx](PlanetPanel.tsx) 把同一组 `value` 与 `onValueChange` 传给 Planet 和 Compass。角度是 0–359 的整数，跨过零点自然环绕。指针拖动、方向键和 Page Up、Page Down 共用相同范围。Starfield 只作背景，装入有宽高的定位层，纯装饰时关闭指针事件。RadialMenu 最好使用 3–8 个带图标的短命令，保留每项的文字 `label`，验证 Esc 退出和焦点回到触发器。
- **即时反馈**　LiquidGauge 读取 0–100 的百分比，不负责输入。用 Slider 改变原始数值并提供单位。`shape="fill"` 需要外层容器限定宽高与形状。PeelSticker 的正反面只放展示内容，支持点按和从右下向左上拖动。ChoiceChips 传唯一字符串数组，动态限制数量时仍要允许取消选择。ConfettiButton 搭配持久的成功文案，异步保存时在确认成功后触发反馈。
- **翻阅与放大**　PageTurn 和 Filmstrip 使用相同顺序的 `{ id, label, content }`，共享从零开始的 `index`。筛选后按 id 重新查找位置。将 Magnifier 与 Hotspots 放在不同查看模式，避免重叠手势。标记使用相对图像左上角的 0–100 坐标。用 `data-no-turn` 排除自定义手势区域。验证键盘、手指松开及取消拖动。
- **流程编辑**　FlowCanvas 的 `edges` 通过节点 id 连接。拖动或按方向键改变节点坐标，按住 Shift 加速。业务步骤顺序、节点位置与选中项应独立保存。TreeView 用左右键进出分组，回车选择叶节点。SplitPane 的方向是两个区域的排列方向，纵向布局需要定高，双击或按 Enter 复位。LogStream 只控制跟随滚动，暂停任务由宿主处理。日志行使用稳定 id，高频数据在应用层限长。
- **路径与时间**　PanZoom 用双指、双击或 Alt 加滚轮缩放，支持加减键、方向键和 Home。通过 `data-no-pan` 留出自定义交互区域。将 PathProgress 与 ElevationChart 绑定到同一 0–100 进度值，保持底图比例并按路径长度等距采样高度。TimePicker 读写 `HH:mm`，内圈选 13–23 时与零时，外圈选 1–12 时。Enter 切换时分。日期、时区和跨日计算归宿主处理。

## 0.3.0 的手势与替代操作

| 任务           | 组件                                       | 接入与验证                                                                                                                                     |
| -------------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| 灯光与双轴输入 | PowerButton、ColorWheel、XYPad、LevelFader | [LightPanel.tsx](LightPanel.tsx) 将开关和参数分开保存。色轮返回 [色相 0–359, 饱和度 0–100]。XYPad 原点在左下角。Tab 依次聚焦两轴，方向键微调。 |
| 浏览与选择     | CoverFlow、WheelPicker、RouteMap、SeatMap  | 前三个组件使用索引。座位用稳定编号，过道用 null。测试 Home、End、方向键、禁售座位和上限。改变班次时重新校验座位。                              |
| 票面与确认     | SplitFlap、SlideConfirm                    | 按需设置完整的读屏名称。拖到九成以上并松开才确认，短拖和取消不提交。可点按两次或按 Enter、空格。提交期间禁用并在业务层处理重复调用。           |
| 编辑图形       | BezierEditor、GradientEditor、TransformBox | 曲线两个 X 在 0–1，Y 在 −0.5–1.5。渐变至少两个色标，位置 0–100，色值为六位十六进制。为变换容器设置尺寸，使用 onCommit 记录历史。               |
| 时间轴         | KineticType、Scrubber                      | 将帧序号映射至 0–1，再传入 progress。减少动态效果时停止外部自动播放，保留手动定位和可读文本。                                                  |
| 周计划         | WeekStrip、BarChart                        | 统一当地日期和周起点。图表索引跟随所选日期，跨年时根据日历加减天数。给颜色、负值、零值提供可读标签。                                           |
| 任务操作       | ReorderList、SwipeActions、CommandPalette  | 用稳定的 id 回写排序。手柄有方向键和上下移按钮，侧滑有更多按钮。命令面板由宿主打开，输入法合成期间忽略回车，关闭后恢复焦点。                   |

## 组合原则

1. 记录当前值与目标值，不要把屏幕上的动画中间帧当成提交值。先让没有动画的操作成立，再加反馈。用 CSS 过渡改变 transform 与 opacity，避免在指针移动时触发全页布局。
2. 外部动效遵守 `prefers-reduced-motion: reduce`。组件已处理自己的关键帧和弹簧。自定义背景、唱片旋转、滚动定位需要单独适配。保留文字、图标和选中状态。
3. 用清晰的用户动作开始播放，使用原生单选、按钮或可聚焦的滑块语义。按钮的可访问名称包含可见文字。控件拥挤时增加触摸区域，不要单纯缩小图标。
4. 在宽 320、390 和 1280 像素视口验证。尝试快速连续切换、拖出边界、取消指针、Tab、方向键、Home、End 和 Esc。在深浅背景检查焦点、弹层、数值和禁用状态。
5. 用 [MotionPanel.tsx](MotionPanel.tsx) 快速验证受控旋钮、滚动数字、活动圆环和可取消的抽屉。传入 `en` 可显示英文。真实项目应根据业务要求接入持久化。
