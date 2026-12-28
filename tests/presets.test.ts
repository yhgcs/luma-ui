import { describe, expect, it } from 'vitest'
import { defaults } from '../apps/site/src/controls'
import { preset, previewLink } from '../apps/site/src/presets'

describe('预览链接', () => {
  it('keeps style settings, appearance and the site subdirectory, without unrelated queries', () => {
    const settings = { ...defaults('Button'), pill: false, variant: 'secondary' }
    const url = previewLink('https://example.test/design/?other=1#/components', 'Button', settings, true)
    expect(url).toBe(
      'https://example.test/design/#/components/button?variant=secondary&pill=false&theme=dark',
    )
    expect(preset('Button', url.split('?')[1])).toEqual({ settings, dark: true })
  })
  it('round trips text with query delimiters and non-Latin characters', () => {
    const settings = { ...defaults('Input'), label: '显示名称 & A=2 ? + #1 🌄' }
    const url = previewLink('https://example.test', 'Input', settings, false)
    expect(preset('Input', url.split('?')[1])).toEqual({ settings, dark: false })
  })
  it('preserves an explicit locale, drops unrelated query parameters and round-trips edited text', () => {
    const settings = { ...defaults('Input', true), label: 'My name · 姓名' }
    const link = new URL(
      previewLink('https://example.test/ui/?utm=anything&lang=zh#/docs', 'Input', settings, true, true),
    )
    expect(link.search).toBe('?lang=en')
    expect(link.hash).not.toContain('placeholder=')
    expect(preset('Input', link.hash.split('?')[1], true)).toEqual({ settings, dark: true })
    expect(defaults('Calendar', true).locale).toBe('en-US')
    expect(defaults('Calendar').locale).toBe('zh-CN')
  })
  it('ignores invalid values and unknown keys', () => {
    expect(preset('Slider', 'step=17&start=101&disabled=no&extra=1&theme=0')).toEqual({
      settings: defaults('Slider'),
      dark: undefined,
    })
    expect(preset('Badge', 'message=' + 'x'.repeat(500)).settings.message).toHaveLength(50)
  })
})
