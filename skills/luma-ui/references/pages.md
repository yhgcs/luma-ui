# 从完整页面开始

[English](pages.en.md) · [在线案例](https://yhgcs.github.io/luma-ui/?lang=zh#/examples)

## 新建独立应用

在工作区选一个新目录。官网 Skill 压缩包内已有组件和素材。若直接使用源码库中的脚本，先在仓库根目录运行 `npm ci` 和 `npm run bundle`。

```sh
skill="$HOME/.agents/skills/luma-ui"
[ -f "$skill/SKILL.md" ] || skill="${CODEX_HOME:-$HOME/.codex}/skills/luma-ui"
node "$skill/scripts/create-example.mjs" atelier ./atelier-demo
cd atelier-demo
npm install
npm run build
npm run dev
```

示例适用于通过 skills 命令全局安装或放在 Codex 目录中的 Skill。若只在项目内安装，按实际路径调整 `skill`，例如 `.agents/skills/luma-ui`。脚本只创建新目录，包含 Vite 入口、TypeScript 配置、依赖声明、样式、对应素材和 `vendor/` 下的本地组件包。框架与构建依赖仍需 npm 缓存或网络。生成后按用户需要改动功能和文案，交付时提供可操作的预览地址。

独立项目右上角可切换中英文。20 个案例都从 `src/shared.ts` 接收当前语言。Aural、Lenso、Pulse 和 Still 共用 `copy.ts`。切换时保留表单值和已有记录。

## 在已有工程里复用

打开官网 `#/examples`，进入目标页面后可查阅「查看源码」和「下载独立项目」。本地技能包的 `assets/examples/src/showcase/` 包含相同实现，素材在 `assets/examples/public/`。工程源码中的对应目录是 `apps/site/`。只引入所需组件和资源。检查宿主的通知、主题、路由和 CSS 层顺序。保留用户的数据来源、登录状态、错误恢复和已有交互。

| 模板参数 | 官网路由                                                              | 入口与业务逻辑                                        | 交互验证                                                               |
| -------- | --------------------------------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------- |
| atelier  | [Atelier](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/atelier) | Atelier.tsx、Timepiece.tsx、caliber.ts、storage.ts    | 更换三处材质，展开分层，核对总价，保存并重新载入。                     |
| cirrus   | [Cirrus](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/cirrus)   | Cirrus.tsx、forecasts.ts、storage.ts                  | 切换地点、日期和温标，拖动区间并重新打开一次收藏。                     |
| posta    | [Posta](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/posta)     | Posta.tsx、Postcard.tsx、postcardExport.ts            | 写寄语、签名再撤销，换邮戳，预览信封并检查 PNG。                       |
| pico     | [Pico](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/pico)       | Pico.tsx、sprites.ts、storage.ts                      | 绘制、复制、平移并撤销一帧，改变帧率，导出 SVG 和 PNG。                |
| kino     | [Kino](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/kino)       | Kino.tsx、Playbill.tsx、festival.ts、storage.ts       | 按场地筛选，替换冲突场次，再检查导出的日历。                           |
| grid     | [Gridline](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/grid)   | Grid.tsx、energy.ts、storage.ts                       | 更改电价与设备，按用量排序，检查零负载和 CSV。                         |
| crumb    | [Crumb](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/crumb)     | Crumb.tsx、Bread.tsx、baking.ts、storage.ts           | 调份量，勾选原料，跨午夜倒推步骤，刷新后恢复计时。                     |
| astra    | [Astra](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/astra)     | Astra.tsx、observation.ts、storage.ts                 | 拖动球面和标尺，切换星球，保存观测，重载后从笔记回到原方位。           |
| fizz     | [Fizz](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/fizz)       | Fizz.tsx、Glass.tsx、mix.ts、storage.ts               | 切换果味，改变容量与浓度，揭开用量标签，保存并下载配方。               |
| folio    | [Folio](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/folio)     | Folio.tsx、plates.ts、storage.ts                      | 滑动翻页，切换放大与标注，写批注，收藏后按收藏筛选。                   |
| relay    | [Relay](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/relay)     | Relay.tsx、pipeline.ts、storage.ts                    | 输入多行文本，改变处理顺序，暂停再继续，核对日志与 TXT 导出。          |
| ridge    | [Ridge](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/ridge)     | Ridge.tsx、Terrain.tsx、trails.ts、storage.ts         | 拖动路线和剖面，缩放地图，改时间与速度，回放路线并重新打开已保存计划。 |
| halo     | [Halo](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/halo)       | Halo.tsx、Lamp.tsx、storage.ts                        | 开关、调色、移动光斑，保存场景，刷新后重选并改名或删除                 |
| alto     | [Alto](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/alto)       | Alto.tsx、Panorama.tsx、rail.ts、storage.ts           | 选站、调整日期和班次、选座、滑动确认、下载样票并取消                   |
| forma    | [Forma](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/forma)     | Forma.tsx、PosterArt.tsx、poster.ts、exportPoster.tsx | 修改字形和渐变，拖动时间轴，撤销、重做，校验静态与动画导出             |
| orbit    | [Orbit](https://yhgcs.github.io/luma-ui/?lang=zh#/examples/orbit)     | Orbit.tsx、OrbitArt.tsx、planner.ts、storage.ts       | 切换日期，创建、排序、检索和改期，删除后撤销，验证周统计               |
| shop     | `#/examples/shop`                                                     | Shop.tsx、cart.ts、storage.ts                         | 选择配色与版本，加入购物袋，改数量，回退配送步骤，完成模拟下单和评分   |
| studio   | `#/examples/studio`                                                   | Studio.tsx、develop.ts                                | 导入照片，应用预设，调整色阶，撤销后重做，拖动对比并下载图片           |
| pulse    | `#/examples/pulse`                                                    | Pulse.tsx、activity.ts、storage.ts                    | 选择日期，修改目标，新增与编辑记录，检查三个图表和删除后的状态         |
| focus    | `#/examples/focus`                                                    | Focus.tsx、timer.ts、recordings.ts、storage.ts        | 切歌，拖动波形，设置时长，暂停再继续，用 10 秒体验检查自然结束         |

## 状态与边界

- **Atelier** 64 种腕表组合由表壳、表盘和表带的标识构成。定价与外观共用这三个值，最多保存 12 个本机方案。示例没有交易流程。
- **Cirrus** 三个地点的天气为示例数据。区间包含首尾两个整点。计算平均值后统一换算温标，保留从 0 到 24 的索引。最多保存 12 个窗口。
- **Posta** 文字和签名留在当前页面，刷新清空。导出的 PNG 由浏览器绘制，含用户输入。保留本地处理说明，预览前后核对长文换行和笔迹位置。
- **Pico** 每帧为 16 × 16 色值，一份工程容纳 1 至 12 帧。一次笔划只记一步历史，空字符串表示透明像素。验证动画 SVG 和横向 PNG 精灵图的帧顺序。
- **Kino** 三日影展共 18 场，均为虚构。以场次 id 存储，冲突时等待用户选择，允许相邻场次首尾相接。日历文件使用 UTC，导出前检查最终选择。
- **Gridline** 所有读数均为模拟值。图表、表格和 CSV 共用同一次分配结果。调整太阳能和储能后，核对各来源供给之和与总需求一致，零需求时避免除零。
- **Crumb** 按所选配方和份数计算材料。由出炉时间倒推步骤，保留前一日标识。用截止时间恢复正在运行的计时，暂停时保存剩余秒数。
- **Astra** 三颗虚构星球共享经度状态。手动旋转暂停自转，最多保存 60 条带经度的本地观测。坐标与正文一并恢复。
- **Fizz** 只模拟调饮。配料按稳定 id 存储，杯中毫升数与导出内容应一致。最多保存 24 份本地配方。
- **Folio** 六张装饰图版由 plates.ts 绘制。每张图可收藏和保存一条批注，删除批注保留收藏。只看收藏时检查移除最后一张的空状态。
- **Relay** 七种本地变换最多串联五个不同步骤。画布位置只影响布局，步骤列表决定执行顺序。只保存操作序列，输入不写入本地存储。预览截取前 300 行，导出保留全部结果。
- **Ridge** 路线和等高线均为示意，不能用于导航。地图与曲线共享路径长度百分比。计划保存路线、出发时间和速度，最多 12 条。核对跨日时间的 +1 标记。
- **Halo** 由一个 Light 对象驱动台灯与光斑。预设之外最多保存 24 个场景，重选恢复参数。没有硬件调用。
- **Alto** 从同一车站出发，提供未来 14 天的模拟班次。按日期和车次合并已占座位，切换班次或日期后清空新选择。每张样票 1–4 席。接真实系统时需由服务端锁座和核验结果，保留模拟标识直到接入完成。
- **Forma** 以 120 帧表示 4 秒。曲线按横坐标反求进度。拖动编辑连续合并，保留 50 步历史。静态 PNG 为 1600 × 2000，动画 SVG 使用无脚本 CSS 并适配减少动态效果。用 DOM 文本节点写入标题，导出后释放临时 URL。
- **Orbit** 用本地日历日期分组。排序只替换当天任务的顺序，清除示例时保留用户创建与编辑的任务。命令面板提供键盘检索。示例中的撤销仅覆盖最近一次删除、清除或改期，在下一次写入前有效。
- **Aural** 用配色和版本组成购物袋行标识。数量和配送费变化后重新计算合计。示例限制每款九件，提交会清空演示购物袋。接真实交易时由服务端核定价格和库存，付款结果不能由前端自行判定。
- **Lenso** 仅在浏览器内处理图片。示例只读 JPEG、PNG、WebP，文件上限 16 MB，导出长边限制为 2560 像素。每次编辑从原始像素重算，连续拖动合并为一次撤销。离开时释放临时 URL。换成远程图片前确认有权在画布中读取。
- **Pulse** 用本地年月日聚合。训练列表、热力图、趋势图和进度圆环共享记录，图表索引通过日期换算。示例数据允许隐藏，真实业务遵守宿主的数据权限，避免把用户的健康数据直接当作演示数据。
- **Still** 播放状态来自音频事件，波形来自三首本地曲目的振幅采样。倒计时用截止时间校准，只有启用「音乐跟随计时」时才联动。页面卸载后停止，历史只保留最近 100 条。替换音频时同步更新时长、封面和振幅数组。

在缩小窗口、禁用本地存储、启用减少动态效果后再走一次关键操作。示例使用浏览器本地数据，没有用户账户、云端同步或真实支付。
