import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { join, resolve } from 'node:path'
import { readFileSync } from 'node:fs'
import ts from 'typescript'
import * as ui from 'luma-kit-react'
import { controls, defaults, type Values, type Setting } from '../apps/site/src/controls'
import { additions, catalog } from '../apps/site/src/catalog'
import { Example, exampleCode } from '../apps/site/src/Example'
import { english } from '../apps/site/src/locales/messages'
import { api } from '../apps/site/src/api'
import { cases } from '../apps/site/src/showcase/cases'

function alternatives(name: keyof typeof controls) {
  const variant: Values = {}
  for (const [k, s] of Object.entries<Setting>(controls[name])) {
    variant[k] = s.options
      ? s.options.find((o) => o.value !== s.initial)!.value
      : typeof s.initial === 'string'
        ? '测试 " 引号 <>& {const x=1} '
        : typeof s.initial === 'number'
          ? (s.max ?? 0)
          : !s.initial
  }
  return variant
}

describe('官网示例', () => {
  it('shows the complete library and supplies companion references', () => {
    expect(Object.keys(ui).sort()).toEqual(catalog.map((item) => item.name).sort())
    const references = ['components.md', 'components.en.md'].map((name) =>
      readFileSync('skills/luma-ui/references/' + name, 'utf8'),
    )
    for (const item of catalog) {
      expect(api[item.name].rows.length).toBeGreaterThan(0)
      for (const reference of references) expect(reference).toContain(item.name)
    }
  })
  it('includes all 20 additions in complete apps and in both template guides', () => {
    expect(catalog).toHaveLength(100)
    expect(new Set(cases.map((item) => item.id)).size).toBe(20)
    expect(additions.size).toBe(20)
    const used = new Set<string>(cases.flatMap((item) => [...item.components]))
    for (const name of additions) expect(used.has(name), name).toBe(true)
    for (const file of ['pages.md', 'pages.en.md']) {
      const guide = readFileSync('skills/luma-ui/references/' + file, 'utf8')
      for (const item of cases) {
        expect(guide).toContain('#/examples/' + item.id)
        expect(guide).toContain(item.files[0])
      }
    }
  })
  it('localizes metadata, prop descriptions, controls and standalone snippets for every component', () => {
    function expectEnglish(copy: string) {
      expect(english(copy), copy).not.toMatch(/\p{Script=Han}/u)
    }
    for (const c of cases) {
      expectEnglish(c.name)
      expectEnglish(c.description)
    }
    for (const item of catalog) {
      for (const value of [item.cn, item.description, item.group, api[item.name].tip])
        expectEnglish(value)
      for (const [, , description] of api[item.name].rows) expectEnglish(description)
      for (const control of Object.values<Setting>(controls[item.name])) {
        expectEnglish(control.label)
        for (const option of control.options ?? []) expectEnglish(option.label)
      }
      const code = exampleCode(item.name, defaults(item.name, true), true)
      expect(code, item.name).not.toMatch(/\p{Script=Han}|useT\(|\.\.\/i18n|\bt\('/u)
    }
  })
  it('keeps typed text as data even when it looks like a translation call', () => {
    const text = `t('保存') " \n${String.fromCharCode(96)} / 标签`
    const code = exampleCode('Input', { ...defaults('Input', true), label: text }, true)
    expect(code).toContain(JSON.stringify(text))
  })
  it.each(cases)(
    'links every public UI import from $brand to its component page',
    ({ files, components }) => {
      const uiImports = new Set<string>()
      for (const file of files) {
        const contents = readFileSync('apps/site/src/showcase/' + file, 'utf8')
        if (!file.endsWith('.tsx')) continue
        const src = ts.createSourceFile(file, contents, ts.ScriptTarget.Latest, true)
        for (const node of src.statements) {
          if (
            !ts.isImportDeclaration(node) ||
            !ts.isStringLiteral(node.moduleSpecifier) ||
            node.moduleSpecifier.text !== 'luma-kit-react'
          )
            continue
          const imports = node.importClause?.namedBindings
          if (!node.importClause?.isTypeOnly && imports && ts.isNamedImports(imports)) {
            for (const entry of imports.elements)
              if (!entry.isTypeOnly) uiImports.add((entry.propertyName ?? entry.name).text)
          }
        }
      }
      expect([...uiImports].sort()).toEqual([...components].sort())
    },
  )
  it.each(catalog.map((item) => item.name))('%s renders with default and customized settings', (name) => {
    const { container, rerender } = render(<Example name={name} />)
    expect(container.childElementCount).toBeGreaterThan(0)
    const settings = alternatives(name)
    rerender(<Example name={name} settings={settings} />)
    const code = exampleCode(name, settings)
    expect(code).not.toContain("from '../controls'")
    expect(code).toContain('const settings = ')
    expect(code).toContain(JSON.stringify(settings[Object.keys(settings)[0]]))
  })
  it('typechecks all copied TSX, including non-default variants, in a consumer project', () => {
    const external = process.env.LUMA_VERIFY_PROJECT
    const root = resolve(external || '.')
    const virtual = new Map<string, string>()
    for (const item of catalog) {
      for (const en of [false, true]) {
        for (const [i, settings] of [defaults(item.name, en), alternatives(item.name)].entries()) {
          virtual.set(
            join(root, item.name + (en ? 'En' : 'Zh') + i + '.tsx'),
            exampleCode(item.name, settings, en),
          )
        }
      }
    }
    for (const lang of ['', '.en']) {
      const snippet = readFileSync('README' + lang + '.md', 'utf8').match(/```tsx\n([\s\S]+?)```/)?.[1]
      expect(snippet).toBeTruthy()
      virtual.set(join(root, 'Readme' + lang + '.tsx'), snippet!)
      const packageGuide = readFileSync(
        lang ? 'packages/ui/USAGE.en.md' : 'packages/ui/README.md',
        'utf8',
      ).match(/```tsx\n([\s\S]+?)```/)?.[1]
      expect(packageGuide).toBeTruthy()
      virtual.set(join(root, 'PackageReadme' + lang + '.tsx'), packageGuide!)
    }
    for (const file of [
      'apps/site/src/Starter.tsx',
      'skills/luma-ui/references/NotificationSettings.tsx',
      'skills/luma-ui/references/MotionPanel.tsx',
      'skills/luma-ui/references/LightPanel.tsx',
      'skills/luma-ui/references/PlanetPanel.tsx',
      'skills/luma-ui/references/DaylightPanel.tsx',
    ]) {
      virtual.set(join(root, file.split('/').pop()!), readFileSync(file, 'utf8'))
    }
    const options: ts.CompilerOptions = {
      strict: true,
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      jsx: ts.JsxEmit.ReactJSX,
      noEmit: true,
      skipLibCheck: false,
      types: [],
      noUnusedLocals: true,
      ...(external ? {} : { paths: { 'luma-kit-react': [resolve('packages/ui/src/index.ts')] } }),
    }
    const host = ts.createCompilerHost(options)
    const read = host.readFile
    host.readFile = (filename) => virtual.get(filename) ?? read(filename)
    const program = ts.createProgram([...virtual.keys()], options, host)
    const errors = ts.getPreEmitDiagnostics(program)
    expect(ts.formatDiagnostics(errors, host)).toBe('')
  })
})
