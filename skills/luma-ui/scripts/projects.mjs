// The same manifest drives the website downloads and the installed skill's scaffolder.
export const projects = {
  shop: {
    title: 'Aural · 耳机商店',
    theme: 'light',
    files: ['Shop.tsx', 'shop.css', 'cart.ts', 'storage.ts'],
    images: ['pearl', 'moss', 'slate'],
    note: '仅模拟订单。价格、规格、购物袋与配送过程均为示例。',
  },
  studio: {
    title: 'Lenso · 照片调色台',
    theme: 'dark',
    files: ['Studio.tsx', 'studio.css', 'develop.ts'],
    images: ['lofoten', 'alpenglow', 'coast', 'aurora'],
    note: '只在本地处理照片，长边上限 2560 像素。',
  },
  pulse: {
    title: 'Pulse · 运动看板',
    theme: 'light',
    files: ['Pulse.tsx', 'pulse.css', 'activity.ts', 'storage.ts'],
    images: [],
    note: '记录和目标存放在浏览器中。可隐藏生成的示例数据。',
  },
  focus: {
    title: 'Still · 专注播放器',
    theme: 'dark',
    files: ['Focus.tsx', 'focus.css', 'recordings.ts', 'timer.ts', 'storage.ts'],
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
        react: '^19.2.4',
        'react-dom': '^19.2.4',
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
`,
    'src/asset.ts': `export const sceneImage = (key: string) => './scenes/' + key + '.webp'
export const trackSource = (key: string) => './audio/' + key + '.mp3'
`,
    'src/main.tsx': `import './base.css'
import 'luma-kit-react/style.css'
import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Toast } from 'luma-kit-react'
import { Notice } from './shared'
import Demo from './showcase/${entry}'

function App() {
  const [notice, set] = useState({ text: '', id: 0 })
  return (
    <Notice.Provider value={text => set(n => ({text, id: n.id + 1}))}>
      <Demo />
      <Toast key={notice.id} open={!!notice.text} onOpenChange={() => set(n => ({...n, text: ''}))}>
        {notice.text}
      </Toast>
    </Notice.Provider>
  )
}
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
`,
    'src/base.css': `@layer reset, luma;
:root {
  --case-header: 0px;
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

示例代码按 MIT 许可提供。页面图标来自 lucide-react。示例中如有图片和音频，均为 Luma UI 使用生成工具制作的本地素材。
`,
  }
}
