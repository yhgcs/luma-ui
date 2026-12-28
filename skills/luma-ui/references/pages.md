# 从完整页面开始

[English](pages.en.md) · [在线案例](https://yhgcs.github.io/luma-ui/?lang=zh#/examples)

## 新建独立应用

在工作区选一个新目录。官网 Skill 压缩包内已有组件和素材。若直接使用源码库中的脚本，先在仓库根目录运行 `npm ci` 和 `npm run bundle`。

```sh
skill="$HOME/.agents/skills/luma-ui"
[ -f "$skill/SKILL.md" ] || skill="${CODEX_HOME:-$HOME/.codex}/skills/luma-ui"
node "$skill/scripts/create-example.mjs" pulse ./pulse-demo
cd pulse-demo
npm install
npm run build
npm run dev
```

示例适用于通过 skills 命令全局安装或放在 Codex 目录中的 Skill。若只在项目内安装，按实际路径调整 `skill`，例如 `.agents/skills/luma-ui`。脚本只创建新目录，包含 Vite 入口、TypeScript 配置、依赖声明、样式、对应素材和 `vendor/` 下的本地组件包。框架与构建依赖仍需 npm 缓存或网络。生成后按用户需要改动功能和文案，交付时提供可操作的预览地址。

独立项目右上角可切换中英文。四个案例共用 `copy.ts`，从 `src/shared.ts` 接收当前语言。切换时保留表单值和已有记录。

## 在已有工程里复用

打开官网 `#/examples`，进入目标页面后可查阅「查看源码」和「下载独立项目」。本地技能包的 `assets/examples/src/showcase/` 包含相同实现，素材在 `assets/examples/public/`。工程源码中的对应目录是 `apps/site/`。只引入所需组件和资源。检查宿主的通知、主题、路由和 CSS 层顺序。保留用户的数据来源、登录状态、错误恢复和已有交互。

| 模板参数 | 官网路由            | 入口与业务逻辑                                 | 交互验证                                                             |
| -------- | ------------------- | ---------------------------------------------- | -------------------------------------------------------------------- |
| shop     | `#/examples/shop`   | Shop.tsx、cart.ts、storage.ts                  | 选择配色与版本，加入购物袋，改数量，回退配送步骤，完成模拟下单和评分 |
| studio   | `#/examples/studio` | Studio.tsx、develop.ts                         | 导入照片，应用预设，调整色阶，撤销后重做，拖动对比并下载图片         |
| pulse    | `#/examples/pulse`  | Pulse.tsx、activity.ts、storage.ts             | 选择日期，修改目标，新增与编辑记录，检查三个图表和删除后的状态       |
| focus    | `#/examples/focus`  | Focus.tsx、timer.ts、recordings.ts、storage.ts | 切歌，拖动波形，设置时长，暂停再继续，用 10 秒体验检查自然结束       |

## 状态与边界

- **Aural** 用配色和版本组成购物袋行标识。数量和配送费变化后重新计算合计。示例限制每款九件，提交会清空演示购物袋。接真实交易时由服务端核定价格和库存，付款结果不能由前端自行判定。
- **Lenso** 仅在浏览器内处理图片。示例只读 JPEG、PNG、WebP，文件上限 16 MB，导出长边限制为 2560 像素。每次编辑从原始像素重算，连续拖动合并为一次撤销。离开时释放临时 URL。换成远程图片前确认有权在画布中读取。
- **Pulse** 用本地年月日聚合。训练列表、热力图、趋势图和进度圆环共享记录，图表索引通过日期换算。示例数据允许隐藏，真实业务遵守宿主的数据权限，避免把用户的健康数据直接当作演示数据。
- **Still** 播放状态来自音频事件，波形来自三首本地曲目的振幅采样。倒计时用截止时间校准，只有启用「音乐跟随计时」时才联动。页面卸载后停止，历史只保留最近 100 条。替换音频时同步更新时长、封面和振幅数组。

在缩小窗口、禁用本地存储、启用减少动态效果后再走一次关键操作。示例使用浏览器本地数据，没有用户账户、云端同步或真实支付。
