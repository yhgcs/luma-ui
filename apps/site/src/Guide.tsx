import { useT } from './i18n'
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
import { Example, exampleCode } from './Example'
import { cases, caseURL } from './showcase/cases'
import {
  Code,
  download,
  VERSION,
  CopyButton,
  UI_INSTALL,
  NPM,
  MIRROR_ORIGIN,
  MIRROR_INSTALL,
  SKILL_INSTALL,
  SKILL_UPDATE,
  GITHUB,
} from './shared'
import DaylightPanel from '../../../skills/luma-ui/references/DaylightPanel'
import daylightPanel from '../../../skills/luma-ui/references/DaylightPanel?raw'
import PlanetPanel from '../../../skills/luma-ui/references/PlanetPanel'
import planetPanel from '../../../skills/luma-ui/references/PlanetPanel?raw'
import LightPanel from '../../../skills/luma-ui/references/LightPanel'
import lightPanel from '../../../skills/luma-ui/references/LightPanel?raw'
import MotionPanel from '../../../skills/luma-ui/references/MotionPanel'
import Starter from './Starter'
import starter from './Starter?raw'

type Section = { id: string; name: string }

function Contents({ sections }: { sections: Section[] }) {
  const t = useT()
  return (
    <nav className="contents" aria-label={t('页内目录')}>
      <strong>{t('本页内容')}</strong>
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
          {t(s.name)}
        </button>
      ))}
    </nav>
  )
}
function Part({ section, children }: { section: Section; children: ReactNode }) {
  const t = useT()
  return (
    <section className="part" id={section.id} tabIndex={-1}>
      <h2>{t(section.name)}</h2>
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
  const t = useT()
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
            <Switch defaultChecked label={t('接收更新')} />
            <Checkbox defaultChecked label={t('保存偏好')} />
            <Button aria-pressed={bookmarked} onClick={() => change(!bookmarked)}>
              {bookmarked ? t('已加入收藏') : t('加入收藏')}
            </Button>
          </Card>
        </div>
        <div className="builder-panel">
          <div className="builder-row">
            {t('强调色')}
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
              {t('重置')}
            </button>
          </div>
          <div className="swatches" role="group" aria-label={t('强调色')}>
            {palette.map(([title, code], i) => (
              <button
                type="button"
                key={code}
                aria-label={t(title)}
                title={t(title)}
                aria-pressed={color === i}
                onClick={() => choose(i)}
                style={{ background: code }}
              >
                {color === i && <Check size={18} color="white" />}
              </button>
            ))}
          </div>
          <div className="builder-row">
            {t('圆角')}
            <output>{radius}px</output>
          </div>
          <Slider min={0} max={24} aria-label={t('圆角')} value={radius} onValueChange={setRadius} />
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
  { id: 'language', name: '语言与日期' },
  { id: 'planet', name: '同步行星与标尺' },
  { id: 'light', name: '多组件联动' },
  { id: 'daylight', name: '日光与时间' },
  { id: 'dev', name: '本地开发' },
]
function LocaleExample() {
  const t = useT()
  const [override, setOverride] = useState<string>()
  const locale = override ?? t.locale
  const settings = { locale, sunday: false }
  return (
    <>
      <p>{t('先选一个日期，再切换日历语言。日期保持不变，月份、星期与读屏标签会一起更新。')}</p>
      <div className="locale-demo">
        <Segmented
          label={t('日历语言')}
          size="sm"
          value={locale}
          onValueChange={setOverride}
          options={[
            { label: t('中文'), value: 'zh-CN' },
            { label: 'English', value: 'en-US' },
          ]}
        />
        <div lang={locale}>
          <Example name="Calendar" settings={settings} />
        </div>
      </div>
      <Code title="CalendarExample.tsx" code={exampleCode('Calendar', settings, t.en)} />
      <p>
        {t('用项目自己的翻译工具提供按钮和表单文案。设置日历与数字格式用')} <code>locale</code>
        {t('，自定义关闭按钮用')} <code>closeLabel</code>
        {t('，为滑块读数补充单位用')} <code>formatValue</code>
        {t.en ? '.' : '。'}
      </p>
      <a className="text-link" href="#/components/calendar">
        {t('查看日历属性')} <ChevronRight size={16} />
      </a>
    </>
  )
}
const installers = { npm: 'npm install', pnpm: 'pnpm add', yarn: 'yarn add', bun: 'bun add' }
export function Docs() {
  const t = useT()
  const [pm, setPm] = useState('npm')
  return (
    <div className="shell guide-layout">
      <Contents sections={chapters} />
      <article className="guide">
        <div className="page-intro">
          <h1>{t('快速开始')}</h1>
          <p>{t('在已有的 React 项目里，用一个开关体验 Luma UI。')}</p>
        </div>
        <Part section={chapters[0]}>
          <p>
            {t('在 React 项目根目录安装')}{' '}
            <a href={NPM} className="text-link" target="_blank" rel="noopener noreferrer">
              {UI_INSTALL}
            </a>
            {t('。支持 React 与 React DOM 18.2+（18 系列）或 19.x，内置 TypeScript 类型。')}
          </p>
          <Segmented
            size="sm"
            options={Object.keys(installers).map((key) => ({ label: key, value: key }))}
            label={t('包管理器')}
            value={pm}
            onValueChange={setPm}
          />
          <Code mini title="Shell" code={installers[pm as keyof typeof installers] + ' ' + UI_INSTALL} />
          <p>
            {t('离线接入时，下载组件包到项目根目录，执行')}{' '}
            <code>npm install ./luma-kit-react-{VERSION}.tgz</code> {t('并保留文件。')}
          </p>
          <a className="text-link" {...download('ui')}>
            <Download size={16} />
            {t('下载组件包 v')}
            {VERSION}
          </a>
        </Part>
        <Part section={chapters[1]}>
          <p>{t('在应用入口引入一次样式。将下方示例放入页面，点击开关或聚焦后按空格即可切换状态。')}</p>
          <div className="starter-preview">
            <Starter label={t('接收通知')} />
          </div>
          <Code
            code={starter.trim().replace("label = '接收通知'", "label = '" + t('接收通知') + "'")}
            title="Starter.tsx"
          />
          <p>
            {t(
              '服务端渲染框架中，使用状态或浏览器事件的示例应放在客户端组件中。全局样式按框架约定在根布局加载。',
            )}
          </p>
          <a className="text-link" href="#/components">
            {t('浏览全部组件')}
            <ChevronRight size={16} />
          </a>
        </Part>
        <Part section={chapters[2]}>
          <p>
            {t('在页面或局部容器设置')} <code>data-luma-theme="dark"</code>{' '}
            {t('可切换深色外观。试着改变强调色和圆角，再把生成的 CSS 放在组件库样式之后。')}
          </p>
          <ThemeBuilder />
        </Part>
        <Part section={chapters[3]}>
          <LocaleExample />
        </Part>
        <Part section={chapters[4]}>
          <p>
            {t(
              '用一个角度值同时驱动 Planet 和 Compass。拖动星球或下方标尺，再用方向键微调。星流只是背景，减弱动态效果时会自动静止。',
            )}
          </p>
          <PlanetPanel labels={{ globe: t('星球经度'), compass: t('航向角度') }} />
          <p>
            {t(
              '两个控件使用同一组 value 和 onValueChange。角度越过 359° 时会从 0° 继续，无需在两个控件之间同步副本。',
            )}
          </p>
          <a className="text-link" href="#/examples/astra">
            {t('在 Astra 中保存观测笔记')}
            <ChevronRight size={16} />
          </a>
          <Code
            title="PlanetPanel.tsx"
            code={
              t.en
                ? planetPanel.trim()
                : planetPanel
                    .trim()
                    .replace("'Longitude'", "'星球经度'")
                    .replace("'Bearing'", "'航向角度'")
            }
          />
        </Part>
        <Part section={chapters[5]}>
          <p>
            {t(
              '试着关灯再打开。父组件分别保存开关、色相与饱和度、亮度，关闭时只禁用控件，因此能保留上次的调节结果。',
            )}
          </p>
          <LightPanel
            labels={{
              power: t('台灯电源'),
              hue: t('色相'),
              saturation: t('饱和度'),
              color: t('色彩'),
              level: t('亮度'),
            }}
          />
          <p>{t('按 Tab 分别聚焦色相和饱和度，按方向键微调。推子也支持 Home 和 End。')}</p>
          <a className="text-link" href="#/examples/halo">
            {t('在 Halo 中体验场景保存')}
            <ChevronRight size={16} />
          </a>
          <Code
            title="LightPanel.tsx"
            code={
              t.en
                ? lightPanel.trim()
                : lightPanel
                    .trim()
                    .replace("'Power'", "'台灯电源'")
                    .replace("'Hue'", "'色相'")
                    .replace("'Saturation'", "'饱和度'")
                    .replace("'Color'", "'色彩'")
                    .replace("'Intensity'", "'亮度'")
            }
          />
        </Part>
        <Part section={chapters[6]}>
          <p>
            {t(
              '拖动 SunPath 让太阳升起或落下。Sky 与下方的读数共用同一个小时值，切换阵雨会保留所选时间。',
            )}
          </p>
          <DaylightPanel labels={{ time: t('日照时刻'), rain: t('阵雨') }} />
          <p>
            {t(
              '时刻用十进制小时表示。默认步长为 0.25 小时。用方向键移动 15 分钟，按 Home 或 End 到达两端。',
            )}
          </p>
          <a className="text-link" href="#/examples/cirrus">
            {t('在 Cirrus 中选择出行时段')}
            <ChevronRight size={16} />
          </a>
          <Code
            title="DaylightPanel.tsx"
            code={
              t.en
                ? daylightPanel.trim()
                : daylightPanel
                    .trim()
                    .replace("'Hour of day'", "'日照时刻'")
                    .replace("'Showers'", "'阵雨'")
            }
          />
        </Part>
        <Part section={chapters[7]}>
          <p>
            {t('使用 Node.js 20.19+ 或 22.12+。克隆')}{' '}
            <a className="text-link" href={GITHUB} target="_blank" rel="noopener noreferrer">
              {t('GitHub 仓库')}
            </a>{' '}
            {t('或解压完整源码。在根目录运行以下命令，开发服务器会给出预览地址。')}
          </p>
          <a {...download('source')} className="text-link">
            <Download size={15} />
            {t('下载完整源码')}
          </a>
          <Code title="Shell" code={'npm ci\nnpm run dev'} />
          <p>
            <code>npm run build</code> {t('构建组件和静态站点。运行')} <code>npm test</code>{' '}
            {t('检查组件行为。完整测试步骤见')}{' '}
            <a
              className="text-link"
              href={GITHUB + '/blob/main/docs/DEVELOPMENT' + (t.en ? '.en' : '') + '.md'}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t('开发指南')}
            </a>
            {t.en ? '.' : '。'}
          </p>
        </Part>
        <a className="guide-next" href="#/skill">
          {t('配合 AI Skill 使用')}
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
  const t = useT()
  const [enabled, setEnabled] = useState(true)
  const [level, setLevel] = useState(65)
  return (
    <Card variant="glass" className="notifications">
      <div className="notification-caption">
        <i>
          <Bell size={19} fill="currentColor" />
        </i>
        {t('通知设置')}
      </div>
      <Switch label={t('允许提醒')} tone="success" checked={enabled} onCheckedChange={setEnabled} />
      <div className="builder-row">
        {t('提醒音量')}
        <output>{enabled ? level + '%' : t('静音')}</output>
      </div>
      <Slider aria-label={t('提醒音量')} disabled={!enabled} value={level} onValueChange={setLevel} />
    </Card>
  )
}
export function SkillPage() {
  const t = useT()
  const [task, setTask] = useState('motion')
  const [mode, setMode] = useState('install')
  const [source, setSource] = useState(() =>
    typeof location !== 'undefined' && location.origin === MIRROR_ORIGIN ? 'mirror' : 'pages',
  )
  const mirror = source === 'mirror'
  const install = mirror ? MIRROR_INSTALL : SKILL_INSTALL
  const update = mirror ? MIRROR_INSTALL + ' --update' : SKILL_UPDATE
  const [template, pick] = useState<string>(cases[0].id)
  const current = cases.find((c) => c.id === template)!
  const projectPrompt = t.en
    ? `Use $luma-ui to build a page based on ${current.brand} (${t(current.name).toLowerCase()}). Keep the full flow interactive. Check the mobile layout and keyboard controls, then start a preview.`
    : '用 $luma-ui 从 ' +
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
  const prompt = t(tasks.find((item) => item.value === task)!.prompt)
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
            {t('让 Codex 用 100 个组件搭建交互界面，')}
            <br />
            {t('或从 20 个完整应用开始。')}
          </p>
          <div className="skill-actions">
            <CopyButton label={t('复制安装命令')} code={install} primary />
            <a className="text-link" {...download('skill')}>
              <Download size={16} /> {t('下载 ZIP')}
            </a>
          </div>
          <small>{t('复制后在终端运行 · 需要 Node.js 22.20+')}</small>
        </div>
        <div className="skill-example">
          <div className="skill-live">
            <Segmented
              label={t('Skill 交互示例')}
              options={[
                { label: t('阅读目标'), value: 'motion' },
                { label: t('提醒开关'), value: 'notify' },
              ]}
              size="sm"
              value={task === 'motion' ? 'motion' : 'notify'}
              onValueChange={setTask}
            />
            {task === 'motion' ? (
              <Card className="skill-reading" variant="glass">
                <MotionPanel en={t.en} />
              </Card>
            ) : (
              <Notifications />
            )}
          </div>
        </div>
      </div>
      <section className="install-skill">
        <div className="installer-heading">
          <h2>{t('安装到 Codex')}</h2>
          <Segmented
            label={t('安装方式')}
            options={[
              { label: t('首次安装'), value: 'install' },
              { label: t('更新版本'), value: 'update' },
            ]}
            value={mode}
            onValueChange={setMode}
            size="sm"
          />
        </div>
        <div className="skill-source">
          <span>{t('安装来源')}</span>
          <Segmented
            label={t('安装来源')}
            options={[
              { label: 'GitHub Pages', value: 'pages' },
              { label: t('镜像直装'), value: 'mirror' },
            ]}
            value={source}
            onValueChange={setSource}
            size="sm"
          />
        </div>
        <p aria-live="polite">
          {mirror
            ? mode === 'install'
              ? t(
                  '从 vipdev.top 直接安装到 Codex，包含组件包与 20 个模板。已用 skills 命令安装过的用户请选择 GitHub Pages 更新。',
                )
              : t('升级直装版前，安装器会将原目录移到 skill-backups。请先保存需要合并的本地修改。')
            : mode === 'install'
              ? t('运行一条命令，装好 Skill、组件包和 20 个页面模板。如果已安装过，请选择「更新版本」。')
              : t(
                  '适用于通过 skills 命令安装的版本。若修改过本地文件，请先备份，再按终端提示更新 Luma UI。',
                )}
        </p>
        <Code mini title="Shell" code={mode === 'update' ? update : install} />
        <p>
          {t('安装完成后，在 Codex 新会话输入')} <code>$luma-ui</code> {t('和你的需求。')}
        </p>
        <details>
          <summary>{t('安装路径和离线安装')}</summary>
          <p>
            {t('标准安装会把文件写入')} <code>~/.agents/skills/luma-ui</code>
            {t('。安装器从官网读取索引并验证压缩包摘要。请只选择一种安装方式，避免重复加载。')}
          </p>
          <p>
            {t('镜像直装会把文件写入')} <code>$CODEX_HOME/skills/luma-ui</code>
            {t('，默认路径为')} <code>~/.codex/skills/luma-ui</code>
            {t.en ? '.' : '。'}
          </p>
          <p>
            {t('离线安装可将')}{' '}
            <a className="text-link" {...download('skill')}>
              Skill ZIP
            </a>{' '}
            {t('中的')} <code>luma-ui</code> {t('文件夹解压到')} <code>~/.codex/skills/</code>{' '}
            {t('或自定义的')} <code>$CODEX_HOME/skills/</code>
            {t('。请先备份同名目录。')}
          </p>
          <p>
            {t('已克隆仓库的用户可执行')} <code>npm ci</code> {t('和')} <code>npm run skill:install</code>
            {t('。使用这种方式升级时，')}
            {t.en && ' '}
            <code>npm run skill:update</code> {t('会先把旧版移入 Codex 目录下的')}{' '}
            <code>skill-backups/</code>
            {t.en ? '.' : '。'}
          </p>
          <a
            href={GITHUB + '/tree/main/scripts'}
            className="text-link"
            target="_blank"
            rel="noopener noreferrer"
          >
            <CodeXml size={17} /> {t('查看安装器源码')}
          </a>
        </details>
      </section>
      <section className="prompt-section">
        <h2>{t('从一句话开始。')}</h2>
        <p>{t('选择一个任务，把提示词复制到已安装 Skill 的 Codex 对话里。')}</p>
        <Segmented
          label={t('示例任务')}
          value={task}
          options={tasks.map((item) => ({ value: item.value, label: t(item.label) }))}
          onValueChange={setTask}
        />
        <div className="prompt-example">
          <p key={task}>{prompt}</p>
          <CopyButton code={prompt} label={t('复制提示词')} />
        </div>
      </section>
      <section className="prompt-section skill-projects">
        <h2>{t('从可运行的页面开始。')}</h2>
        <p>
          {t('安装 Skill 后，选择案例并在新目录中生成独立的 React 项目。以下命令适用于 macOS 与 Linux。')}
        </p>
        <div className="template-pick" role="radiogroup" aria-label={t('选择页面模板')}>
          {cases.map((c) => (
            <label key={c.id}>
              <input
                type="radio"
                name="template"
                checked={c.id === template}
                onChange={() => pick(c.id)}
              />
              <c.icon size={18} />
              {c.brand}
            </label>
          ))}
        </div>
        <div className="skill-project-info">
          <span>{t(current.description)}</span>
          <a className="text-link" href={caseURL(current)}>
            {t('体验')}
            {t.en ? current.brand : current.name}
            <ChevronRight size={16} />
          </a>
        </div>
        <Code title="Shell" code={command} />
        <div className="prompt-example">
          <p key={template}>{projectPrompt}</p>
          <CopyButton label={t('复制提示词')} code={projectPrompt} />
        </div>
      </section>
    </div>
  )
}
