import { useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import {
  ArrowRight,
  Check,
  ChevronRight,
  CodeXml,
  Download,
  RotateCcw,
  Sparkles,
  Bell,
} from 'lucide-react'
import { Button, Card, Checkbox, Segmented, Slider, Switch } from 'luma-kit-react'
import { cases, caseURL } from './showcase/cases'
import {
  Code,
  download,
  VERSION,
  CopyButton,
  UI_INSTALL,
  NPM,
  SKILL_INSTALL,
  SKILL_UPDATE,
  GITHUB,
} from './shared'
import MotionPanel from '../../../skills/luma-ui/references/MotionPanel'
import Starter from './Starter'
import starter from './Starter?raw'

type Section = { id: string; name: string }

function Contents({ sections }: { sections: Section[] }) {
  return (
    <nav className="contents" aria-label="页内目录">
      <strong>本页内容</strong>
      {sections.map((s) => (
        <button
          key={s.id}
          type="button"
          onClick={() => {
            const el = document.getElementById(s.id)
            el?.focus({ preventScroll: true })
            el?.scrollIntoView({
              block: 'start',
              behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
            })
          }}
        >
          {s.name}
        </button>
      ))}
    </nav>
  )
}
function Part({ section, children }: { section: Section; children: ReactNode }) {
  return (
    <section className="part" id={section.id} tabIndex={-1}>
      <h2>{section.name}</h2>
      {children}
    </section>
  )
}

const palette = [
  ['海蓝', '#0667d9', '#6eb1ff'],
  ['紫罗兰', '#7041ce', '#bba1ff'],
  ['松绿', '#00765d', '#67dfbf'],
  ['玫瑰', '#bd3159', '#ff99b8'],
  ['琥珀', '#a55500', '#ffbb6f'],
]
function ThemeBuilder() {
  const [color, choose] = useState(0)
  const [radius, setRadius] = useState(12)
  const [bookmarked, change] = useState(false)
  const [key, reset] = useState(0)
  const [, accent, darkInk] = palette[color]
  const css = `:root {
  --lu-accent: ${accent};
  --lu-accent-ink: ${accent};
  --lu-radius: ${radius}px;
}

[data-luma-theme="dark"] {
  --lu-accent: ${accent};
  --lu-accent-ink: ${darkInk};
}`
  return (
    <>
      <div className="builder">
        <div
          className="builder-demo"
          key={key}
          style={{ '--lu-accent': accent, '--lu-radius': radius + 'px' } as CSSProperties}
        >
          <Card variant="elevated">
            <Switch defaultChecked label="接收更新" />
            <Checkbox defaultChecked label="保存偏好" />
            <Button aria-pressed={bookmarked} onClick={() => change(!bookmarked)}>
              {bookmarked ? '已加入收藏' : '加入收藏'}
            </Button>
          </Card>
        </div>
        <div className="builder-panel">
          <div className="builder-row">
            强调色
            <button
              type="button"
              onClick={() => {
                choose(0)
                setRadius(12)
                change(false)
                reset(key + 1)
              }}
            >
              <RotateCcw size={14} />
              重置
            </button>
          </div>
          <div className="swatches" role="group" aria-label="强调色">
            {palette.map(([title, code], i) => (
              <button
                type="button"
                key={code}
                aria-label={title}
                title={title}
                aria-pressed={color === i}
                onClick={() => choose(i)}
                style={{ background: code }}
              >
                {color === i && <Check size={18} color="white" />}
              </button>
            ))}
          </div>
          <div className="builder-row">
            圆角<output>{radius}px</output>
          </div>
          <Slider min={0} max={24} aria-label="圆角" value={radius} onValueChange={setRadius} />
        </div>
      </div>
      <Code code={css} title="theme.css" />
    </>
  )
}
const chapters = [
  { id: 'install', name: '安装组件包' },
  { id: 'example', name: '第一个组件' },
  { id: 'theming', name: '定制主题' },
  { id: 'dev', name: '本地开发' },
]
const installers = { npm: 'npm install', pnpm: 'pnpm add', yarn: 'yarn add', bun: 'bun add' }
export function Docs() {
  const [pm, setPm] = useState('npm')
  return (
    <div className="shell guide-layout">
      <Contents sections={chapters} />
      <article className="guide">
        <div className="page-intro">
          <h1>快速开始</h1>
          <p>在已有的 React 项目里，用一个开关体验 Luma UI。</p>
        </div>
        <Part section={chapters[0]}>
          <p>
            在 React 项目根目录安装{' '}
            <a href={NPM} className="text-link" target="_blank" rel="noopener noreferrer">
              {UI_INSTALL}
            </a>
            。支持 React 与 React DOM 18.2+（18 系列）或 19.x，内置 TypeScript 类型。
          </p>
          <Segmented
            size="sm"
            options={Object.keys(installers).map((key) => ({ label: key, value: key }))}
            label="包管理器"
            value={pm}
            onValueChange={setPm}
          />
          <Code mini title="Shell" code={installers[pm as keyof typeof installers] + ' ' + UI_INSTALL} />
          <p>
            离线接入时，下载组件包到项目根目录，执行{' '}
            <code>npm install ./luma-kit-react-{VERSION}.tgz</code> 并保留文件。
          </p>
          <a className="text-link" {...download('ui')}>
            <Download size={16} />
            下载组件包 v{VERSION}
          </a>
        </Part>
        <Part section={chapters[1]}>
          <p>在应用入口引入一次样式。将下方示例放入页面，点击开关或聚焦后按空格即可切换状态。</p>
          <div className="starter-preview">
            <Starter />
          </div>
          <Code code={starter.trim()} title="Starter.tsx" />
          <p>
            服务端渲染框架中，使用状态或浏览器事件的示例应放在客户端组件中。全局样式按框架约定在根布局加载。
          </p>
          <a className="text-link" href="#/components">
            浏览全部组件
            <ChevronRight size={16} />
          </a>
        </Part>
        <Part section={chapters[2]}>
          <p>
            在页面或局部容器设置 <code>data-luma-theme="dark"</code>{' '}
            可切换深色外观。试着改变强调色和圆角，再把生成的 CSS 放在组件库样式之后。
          </p>
          <ThemeBuilder />
        </Part>
        <Part section={chapters[3]}>
          <p>
            使用 Node.js 20.19+ 或 22.12+。克隆{' '}
            <a className="text-link" href={GITHUB} target="_blank" rel="noopener noreferrer">
              GitHub 仓库
            </a>{' '}
            或解压完整源码。在根目录运行以下命令，开发服务器会给出预览地址。
          </p>
          <a {...download('source')} className="text-link">
            <Download size={15} />
            下载完整源码
          </a>
          <Code title="Shell" code={'npm ci\nnpm run dev'} />
          <p>
            <code>npm run build</code> 构建组件和静态站点。运行 <code>npm test</code>{' '}
            检查组件行为，完整测试步骤见源码中的 README。
          </p>
        </Part>
        <a className="guide-next" href="#/skill">
          配合 AI Skill 使用
          <ArrowRight size={18} />
        </a>
      </article>
    </div>
  )
}

const tasks = [
  {
    label: '动效联动',
    value: 'motion',
    prompt:
      '用 $luma-ui 做一个每日阅读目标面板。用 Dial 调整分钟数，保存后联动 ActivityRings 和 RollingNumber。取消后恢复原值，检查键盘和减少动态效果。',
  },
  {
    label: '通知设置',
    value: 'notify',
    prompt:
      '用 $luma-ui 在现有 React 页面加入通知设置面板。用开关控制提醒，关闭后禁用音量滑块，保留原音量。支持深色模式和键盘操作。',
  },
  {
    label: '主题定制',
    value: 'theme',
    prompt:
      '用 $luma-ui 把设置页的强调色改为松绿色，圆角设为 16px。只覆盖这个页面的 CSS 变量，检查浅色和深色下的文字对比度。',
  },
  {
    label: '组件迁移',
    value: 'migrate',
    prompt:
      '用 $luma-ui 将现有确认弹窗迁移到 Dialog，保留原有提交和错误处理。补充取消、重复点击、Esc 关闭和焦点返回的测试。',
  },
]
function Notifications() {
  const [enabled, setEnabled] = useState(true)
  const [level, setLevel] = useState(65)
  return (
    <Card variant="glass" className="notifications">
      <div className="notification-caption">
        <i>
          <Bell size={19} fill="currentColor" />
        </i>
        通知设置
      </div>
      <Switch label="允许提醒" tone="success" checked={enabled} onCheckedChange={setEnabled} />
      <div className="builder-row">
        提醒音量<output>{enabled ? level + '%' : '静音'}</output>
      </div>
      <Slider aria-label="提醒音量" disabled={!enabled} value={level} onValueChange={setLevel} />
    </Card>
  )
}
export function SkillPage() {
  const [task, setTask] = useState('motion')
  const [mode, setMode] = useState('install')
  const [template, pick] = useState('pulse')
  const current = cases.find((c) => c.id === template)!
  const projectPrompt =
    '用 $luma-ui 从 ' +
    current.brand +
    ' 案例创建一个' +
    current.name +
    '，保留可操作的流程，验证手机布局和键盘操作后启动预览。'
  const command = `skill="$HOME/.agents/skills/luma-ui"
[ -f "$skill/SKILL.md" ] || skill="\${CODEX_HOME:-$HOME/.codex}/skills/luma-ui"
node "$skill/scripts/create-example.mjs" ${template} ./${template}-demo
cd ./${template}-demo
npm install
npm run dev`
  const prompt = tasks.find((t) => t.value === task)!.prompt
  return (
    <div className="shell skill-page">
      <div className="skill-intro">
        <div className="skill-copy">
          <span className="skill-label">
            <Sparkles size={19} />
            AI Skill
          </span>
          <h1>Luma UI Skill</h1>
          <p>
            让 Codex 用 40 个组件搭建交互界面，
            <br />
            或从四个完整的页面案例开始。
          </p>
          <div className="skill-actions">
            <CopyButton label="复制安装命令" code={SKILL_INSTALL} primary />
            <a className="text-link" {...download('skill')}>
              <Download size={16} /> 下载 ZIP
            </a>
          </div>
          <small>复制后在终端运行 · 需要 Node.js 22.20+</small>
        </div>
        <div className="skill-example">
          <div className="skill-live">
            <Segmented
              label="Skill 交互示例"
              options={[
                { label: '阅读目标', value: 'motion' },
                { label: '提醒开关', value: 'notify' },
              ]}
              size="sm"
              value={task === 'motion' ? 'motion' : 'notify'}
              onValueChange={setTask}
            />
            {task === 'motion' ? (
              <Card className="skill-reading" variant="glass">
                <MotionPanel />
              </Card>
            ) : (
              <Notifications />
            )}
          </div>
        </div>
      </div>
      <section className="install-skill">
        <div className="installer-heading">
          <h2>安装到 Codex</h2>
          <Segmented
            label="安装方式"
            options={[
              { label: '首次安装', value: 'install' },
              { label: '更新版本', value: 'update' },
            ]}
            value={mode}
            onValueChange={setMode}
            size="sm"
          />
        </div>
        <p aria-live="polite">
          {mode === 'install'
            ? '运行一条命令，装好 Skill、组件包和四个页面模板。如果已安装过，请选择「更新版本」。'
            : '适用于通过 skills 命令安装的版本。若修改过本地文件，请先备份，再按终端提示更新 Luma UI。'}
        </p>
        <Code mini title="Shell" code={mode === 'update' ? SKILL_UPDATE : SKILL_INSTALL} />
        <p>
          安装完成后，在 Codex 新会话输入 <code>$luma-ui</code> 和你的需求。
        </p>
        <details>
          <summary>安装路径和离线安装</summary>
          <p>
            标准安装会把文件写入 <code>~/.agents/skills/luma-ui</code>
            。安装器从官网读取索引并验证压缩包摘要。请只选择一种安装方式，避免重复加载。
          </p>
          <p>
            离线安装可将{' '}
            <a className="text-link" {...download('skill')}>
              Skill ZIP
            </a>{' '}
            中的 <code>luma-ui</code> 文件夹解压到 <code>~/.codex/skills/</code> 或自定义的{' '}
            <code>$CODEX_HOME/skills/</code>。请先备份同名目录。
          </p>
          <p>
            已克隆仓库的用户可执行 <code>npm ci</code> 和 <code>npm run skill:install</code>
            。使用这种方式升级时，<code>npm run skill:update</code> 会先把旧版移入 Codex 目录下的{' '}
            <code>skill-backups/</code>。
          </p>
          <a
            href={GITHUB + '/tree/main/scripts'}
            className="text-link"
            target="_blank"
            rel="noopener noreferrer"
          >
            <CodeXml size={17} /> 查看安装器源码
          </a>
        </details>
      </section>
      <section className="prompt-section">
        <h2>从一句话开始。</h2>
        <p>选择一个任务，把提示词复制到已安装 Skill 的 Codex 对话里。</p>
        <Segmented label="示例任务" value={task} options={tasks} onValueChange={setTask} />
        <div className="prompt-example">
          <p key={task}>{prompt}</p>
          <CopyButton code={prompt} label="复制提示词" />
        </div>
      </section>
      <section className="prompt-section skill-projects">
        <h2>从可运行的页面开始。</h2>
        <p>安装 Skill 后，选择案例并在新目录中生成独立的 React 项目。以下命令适用于 macOS 与 Linux。</p>
        <Segmented
          label="选择页面模板"
          value={template}
          options={cases.map((c) => ({ label: c.brand, value: c.id }))}
          onValueChange={pick}
        />
        <div className="skill-project-info">
          <span>{current.description}</span>
          <a className="text-link" href={caseURL(current)}>
            体验{current.name}
            <ChevronRight size={16} />
          </a>
        </div>
        <Code title="Shell" code={command} />
        <div className="prompt-example">
          <p key={template}>{projectPrompt}</p>
          <CopyButton label="复制提示词" code={projectPrompt} />
        </div>
      </section>
    </div>
  )
}
