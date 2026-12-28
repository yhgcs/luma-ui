// The same manifest drives the website downloads and the installed skill's scaffolder.
export const bundledVersion = '0.5.0'
export const packageFilename = 'luma-kit-react-' + bundledVersion + '.tgz'
export const projects = {
  atelier: {
    title: 'Atelier · 腕表定制',
    english: 'Atelier · Watch atelier',
    theme: 'dark',
    files: ['Atelier.tsx', 'atelier.css', 'Timepiece.tsx', 'timepiece.css', 'caliber.ts', 'storage.ts'],
    about: 'Fictional watches and prices. Saved builds stay in this browser. No order is placed.',
    images: [],
    note: '腕表和价格为虚构样例。方案只保存在本机，不会产生订单。',
  },
  cirrus: {
    title: 'Cirrus · 天气景观',
    english: 'Cirrus · Weather atlas',
    theme: 'light',
    files: ['Cirrus.tsx', 'cirrus.css', 'forecasts.ts', 'storage.ts'],
    about: 'Simulated forecasts. Saved time windows stay in this browser.',
    images: [],
    note: '天气为演示数据。收藏的时段只保存在本机。',
  },
  posta: {
    title: 'Posta · 手写明信片',
    english: 'Posta · Postcard studio',
    theme: 'light',
    files: ['Posta.tsx', 'posta.css', 'Postcard.tsx', 'postcardExport.ts'],
    about: 'Signatures and messages clear on reload. Images render locally. No mail is sent.',
    images: [],
    note: '签名与寄语仅留在当前页面，刷新即清除。图片在本地生成，不发送邮件。',
  },
  pico: {
    title: 'Pico · 像素动画',
    english: 'Pico · Pixel animator',
    theme: 'light',
    files: ['Pico.tsx', 'pico.css', 'sprites.ts', 'storage.ts'],
    about: 'Frames stay in the current browser. Export happens locally.',
    images: [],
    note: '像素画保存到当前浏览器。导出在本地完成。',
  },
  kino: {
    title: 'Kino · 短片影展',
    english: 'Kino · Short film festival',
    theme: 'light',
    files: ['Kino.tsx', 'kino.css', 'Playbill.tsx', 'festival.ts', 'storage.ts'],
    about:
      'All films, times and venues are fictional. The itinerary is illustrative. No tickets are issued.',
    images: [],
    note: '影片、场次和场馆均为虚构。日程仅作演示，不含票务。',
  },
  grid: {
    title: 'Gridline · 能流看板',
    english: 'Gridline · Energy dashboard',
    theme: 'light',
    files: ['Grid.tsx', 'grid.css', 'energy.ts', 'storage.ts'],
    about: 'Local simulation without connected hardware. Costs are illustrative.',
    images: [],
    note: '本地能源模拟，无真实设备连接，费用为演示估算。',
  },
  crumb: {
    title: 'Crumb · 烘焙计划',
    english: 'Crumb · Bread planner',
    theme: 'light',
    files: ['Crumb.tsx', 'crumb.css', 'Bread.tsx', 'baking.ts', 'storage.ts'],
    about:
      'Demo recipes and progress stay in this browser. The timer uses local time and sends no notifications when closed.',
    images: [],
    note: '演示配方与进度保存在本机。计时器使用本地时间，关闭页面不会发出通知。',
  },
  astra: {
    title: 'Astra · 深空观测站',
    english: 'Astra · Deep space',
    theme: 'dark',
    files: ['Astra.tsx', 'astra.css', 'observation.ts', 'storage.ts'],
    about: 'A fictional observatory. Notes stay in this browser.',
    images: [],
    note: '星球与观测记录为创意模拟，笔记保存在本机。',
  },
  fizz: {
    title: 'Fizz · 气泡调饮',
    english: 'Fizz · Soda studio',
    theme: 'light',
    files: ['Fizz.tsx', 'fizz.css', 'Glass.tsx', 'glass.css', 'mix.ts', 'storage.ts'],
    about: 'Recipes stay in this browser. No orders are placed.',
    images: [],
    note: '配方只保存在本机，不产生订单。',
  },
  folio: {
    title: 'Folio · 蝴蝶图鉴',
    english: 'Folio · Butterfly folio',
    theme: 'light',
    files: ['Folio.tsx', 'folio.css', 'plates.ts', 'storage.ts'],
    about: 'Original decorative wing studies. Notes and bookmarks stay in this browser.',
    images: [],
    note: '蝶翼为原创装饰图案，收藏和笔记保存在本机。',
  },
  relay: {
    title: 'Relay · 文本工作流',
    english: 'Relay · Text workflow',
    theme: 'light',
    files: ['Relay.tsx', 'relay.css', 'pipeline.ts', 'storage.ts'],
    about: 'Transforms run locally in the browser. Input is never uploaded.',
    images: [],
    note: '文本仅在浏览器内处理，输入不上传。',
  },
  ridge: {
    title: 'Ridge · 山径计划',
    english: 'Ridge · Trail planner',
    theme: 'light',
    files: ['Ridge.tsx', 'ridge.css', 'Terrain.tsx', 'trails.ts', 'storage.ts'],
    about: 'Illustrative terrain and routes for interaction demos only.',
    images: [],
    note: '地形与路线为虚构数据，仅用于交互演示。',
  },
  halo: {
    title: 'Halo · 灯光实验室',
    english: 'Halo · Light lab',
    about: 'A real-time vector light simulation. Scenes stay in this browser. No hardware is connected.',
    theme: 'dark',
    files: ['Halo.tsx', 'halo.css', 'Lamp.tsx', 'storage.ts'],
    images: [],
    note: '灯光为实时矢量模拟，仅在当前浏览器保存场景，不连接设备。',
  },
  alto: {
    title: 'Alto · 高山列车',
    english: 'Alto · Alpine railway',
    about: 'Routes, fares, seats and bookings are simulated. Sample tickets are not valid for travel.',
    theme: 'light',
    files: ['Alto.tsx', 'alto.css', 'Panorama.tsx', 'rail.ts', 'storage.ts'],
    images: [],
    note: '线路、价格、余票与购票均为模拟。下载的样票不可乘车。',
  },
  forma: {
    title: 'Forma · 动态海报',
    english: 'Forma · Motion poster',
    about: 'Editing and export run locally in your browser.',
    theme: 'light',
    files: ['Forma.tsx', 'forma.css', 'PosterArt.tsx', 'poster.ts', 'exportPoster.tsx'],
    images: [],
    note: '编辑和导出均在浏览器本地完成。',
  },
  orbit: {
    title: 'Orbit · 每日计划',
    english: 'Orbit · Daily planner',
    about: 'Tasks stay in the current browser. You can remove the sample tasks at any time.',
    theme: 'light',
    files: ['Orbit.tsx', 'orbit.css', 'OrbitArt.tsx', 'planner.ts', 'storage.ts'],
    images: [],
    note: '任务只在当前浏览器保存。可随时清除示例任务。',
  },
  shop: {
    title: 'Aural · 耳机商店',
    english: 'Aural · Headphone store',
    about: 'Prices, product details, delivery and checkout are simulated.',
    theme: 'light',
    files: ['Shop.tsx', 'shop.css', 'cart.ts', 'storage.ts', 'copy.ts'],
    images: ['pearl', 'moss', 'slate'],
    note: '仅模拟订单。价格、规格、购物袋与配送过程均为示例。',
  },
  studio: {
    title: 'Lenso · 照片调色台',
    english: 'Lenso · Photo studio',
    about: 'Photos stay on the device. The long edge is capped at 2560 pixels.',
    theme: 'dark',
    files: ['Studio.tsx', 'studio.css', 'develop.ts', 'copy.ts'],
    images: ['lofoten', 'alpenglow', 'coast', 'aurora'],
    note: '只在本地处理照片，长边上限 2560 像素。',
  },
  pulse: {
    title: 'Pulse · 运动看板',
    english: 'Pulse · Fitness dashboard',
    about: 'Workouts and goals are saved in this browser. You can hide sample data.',
    theme: 'light',
    files: ['Pulse.tsx', 'pulse.css', 'activity.ts', 'storage.ts', 'copy.ts'],
    images: [],
    note: '记录和目标存放在浏览器中。可隐藏生成的示例数据。',
  },
  focus: {
    title: 'Still · 专注播放器',
    english: 'Still · Focus player',
    about: 'Includes original audio samples. The timer runs while the page is open.',
    theme: 'dark',
    files: ['Focus.tsx', 'focus.css', 'recordings.ts', 'timer.ts', 'storage.ts', 'copy.ts'],
    images: ['first', 'coast', 'aurora'],
    audio: ['first', 'tide', 'after'],
    note: '播放原创试听片段。倒计时只在页面存续期间运行。',
  },
}
export function publicFiles(id) {
  const def = projects[id]
  return [
    ...def.files.map((file) => 'src/showcase/' + file),
    ...def.images.map((image) => 'public/scenes/' + image + '.webp'),
    ...(def.audio ?? []).map((track) => 'public/audio/' + track + '.mp3'),
  ]
}

export function projectFiles(id, read, archive, tgz, license) {
  if (!Object.hasOwn(projects, id) || !/^luma-kit-react-\d+\.\d+\.\d+\.tgz$/.test(archive))
    throw new Error('Invalid template or component package.')
  const def = projects[id]
  const json = (value) => JSON.stringify(value, null, 2) + '\n'
  const entry = def.files[0].slice(0, -4)
  // Keep both renderers on the same tested release even with staggered npm caches.
  const reactVersion = '19.3.1'
  return {
    ...Object.fromEntries(publicFiles(id).map((file) => [file, read(file)])),
    ['vendor/' + archive]: tgz,
    LICENSE: license,
    '.gitignore': 'node_modules/\ndist/\n.DS_Store\n',
    'package.json': json({
      name: 'luma-example-' + id,
      version: '1.0.0',
      private: true,
      type: 'module',
      license: 'MIT',
      engines: { node: '^20.19.0 || >=22.12.0' },
      scripts: { dev: 'vite', build: 'tsc --noEmit && vite build', preview: 'vite preview' },
      dependencies: {
        'luma-kit-react': 'file:vendor/' + archive,
        'lucide-react': '^0.577.0',
        react: reactVersion,
        'react-dom': reactVersion,
      },
      devDependencies: {
        '@types/react': '^19.2.14',
        '@types/react-dom': '^19.2.3',
        typescript: '~5.9.3',
        vite: '^7.3.0',
      },
    }),
    'tsconfig.json': json({
      compilerOptions: {
        target: 'ES2022',
        lib: ['DOM', 'DOM.Iterable', 'ES2022'],
        module: 'ESNext',
        moduleResolution: 'Bundler',
        jsx: 'react-jsx',
        strict: true,
        skipLibCheck: true,
        noEmit: true,
        types: ['vite/client'],
      },
      include: ['src'],
    }),
    'vite.config.ts': "import {defineConfig} from 'vite'\nexport default defineConfig({base:'./'})\n",
    'index.html': `<!doctype html>
<html lang="zh-CN" data-luma-theme="${def.theme}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${def.title}</title>
  </head>
  <body>
    <main id="root"></main>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,
    'src/shared.ts': `import { createContext, useContext } from 'react'
export const Notice = createContext<(text: string) => void>(() => {})
export const useNotice = () => useContext(Notice)
export const Language = createContext(false)
export const useEnglish = () => useContext(Language)
`,
    'src/asset.ts': `export const sceneImage = (key: string) => './scenes/' + key + '.webp'
export const trackSource = (key: string) => './audio/' + key + '.mp3'
`,
    'src/main.tsx': `import './base.css'
import 'luma-kit-react/style.css'
import { StrictMode, useState, useLayoutEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { Toast } from 'luma-kit-react'
import { Notice, Language } from './shared'
import Demo from './showcase/${entry}'

function App() {
  const [en, setEnglish] = useState(() => {
    const lang = new URLSearchParams(location.search).get('lang')
    return lang ? lang === 'en' : navigator.language.startsWith('en')
  })
  useLayoutEffect(() => {
    document.documentElement.lang = en ? 'en-US' : 'zh-CN'
    document.title = en ? '${def.english}' : '${def.title}'
  }, [en])
  const [notice, set] = useState({ text: '', id: 0 })
  return (
    <Language.Provider value={en}>
    <nav className="locale"><button type="button" onClick={() => setEnglish(!en)}>{en ? '中文' : 'English'}</button></nav>
    <Notice.Provider value={text => set(n => ({text, id: n.id + 1}))}>
      <Demo />
      <Toast closeLabel={en ? 'Dismiss' : '关闭提示'} key={notice.id} open={!!notice.text} onOpenChange={() => set(n => ({...n, text: ''}))}>
        {notice.text}
      </Toast>
    </Notice.Provider>
    </Language.Provider>
  )
}
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
`,
    'src/base.css': `@layer reset, luma;
:root {
  --case-header: 36px;
  --display: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', 'PingFang SC', system-ui, sans-serif;
  color: var(--lu-ink);
  background: var(--lu-bg);
  font: 400 16px/1.55 var(--lu-font);
  -webkit-font-smoothing: antialiased;
  text-size-adjust: 100%;
}
*, *::before, *::after { box-sizing: border-box; }
@layer reset {
  body, h1, h2, h3, p { margin: 0; }
  h1, h2, h3 { font-family: var(--display); font-weight: 650; line-height: 1.22; letter-spacing: -.032em; }
  button { font: inherit; color: inherit; border: 0; padding: 0; margin: 0; background: none; cursor: pointer; touch-action: manipulation; }
}
.locale { display: flex; align-items: center; justify-content: end; height: var(--case-header); padding-inline: 4vw; font-size: 13px; }
.locale button { padding: 6px 10px; }
svg { vertical-align: middle; flex-shrink: 0; }
.lucide { stroke-width: 1.85; }
button:focus-visible { outline: 3px solid var(--lu-accent-ink); outline-offset: 3px; }
@keyframes cs-lift { from { transform: translateY(16px); opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { transition: none !important; animation: none !important; scroll-behavior: auto !important; }
}
`,
    'README.md': `# ${def.title}

这是 Luma UI 的独立页面案例，使用 React 19、TypeScript 和 Vite。${def.note}

使用 Node.js 20.19+ 的 20 系列或 22.12 及以上版本。在此目录执行 \`npm install\`，然后执行 \`npm run dev\`。执行 \`npm run build\` 进行类型检查并构建静态站点。

页面入口是 \`src/showcase/${def.files[0]}\`，公共通知和样式从 \`src/main.tsx\` 接入。保留 \`vendor/${archive}\` 文件，以便从本地安装组件包。依赖安装仍需 npm 缓存或访问软件源。

示例代码按 MIT 许可提供。页面图标来自 lucide-react。示例中如有图片和音频，均为 Luma UI 使用生成工具制作的本地素材。用页面右上角的语言按钮可随时切换语言。

## ${def.english}

A standalone React 19, TypeScript and Vite example. ${def.about} Use the language button to switch between English and Chinese.

Use Node.js 20.19+ in the 20.x line or 22.12+. Run \`npm install\` and \`npm run dev\` in this folder. Run \`npm run build\` to check types and build the static site.

Start in \`src/showcase/${def.files[0]}\`. Keep \`vendor/${archive}\` for local component installation. Other dependencies need npm cache or registry access. MIT license. Icons by lucide-react. Any included images and audio are local demo assets generated for Luma UI.
`,
  }
}
