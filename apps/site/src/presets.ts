import type { ComponentName } from './catalog'
import { controls, defaults, type Setting, type Values } from './controls'

export function overrides(name: ComponentName, query: string) {
  const search = new URLSearchParams(query)
  const settings: Values = {}
  for (const [key, item] of Object.entries<Setting>(controls[name])) {
    const raw = search.get(key)
    if (!raw) continue
    if (item.options) {
      if (item.options.some((opt) => opt.value === raw)) settings[key] = raw
    } else if (typeof item.initial === 'boolean') {
      if (raw === 'true' || raw === 'false') settings[key] = raw === 'true'
    } else if (typeof item.initial === 'number') {
      const value = Number(raw)
      if (Number.isSafeInteger(value) && value >= (item.min ?? 0) && value <= (item.max ?? 100))
        settings[key] = value
    } else if (raw.trim()) settings[key] = Array.from(raw).slice(0, 50).join('')
  }
  const appearance = search.get('theme')
  return { settings, dark: appearance === 'dark' ? true : appearance === 'light' ? false : undefined }
}

export function preset(name: ComponentName, query: string, en = false) {
  const { settings, dark } = overrides(name, query)
  return { settings: { ...defaults(name, en), ...settings }, dark }
}

export function previewLink(
  href: string,
  name: ComponentName,
  settings: Values,
  dark: boolean,
  en?: boolean,
) {
  const params = new URLSearchParams()
  const initial = defaults(name, en)
  for (const key of Object.keys(initial)) {
    if (initial[key] !== settings[key]) params.set(key, String(settings[key]))
  }
  params.set('theme', dark ? 'dark' : 'light')
  const destination = new URL(href)
  destination.search = en === undefined ? '' : '?lang=' + (en ? 'en' : 'zh')
  destination.hash = '/components/' + name.toLowerCase() + '?' + params.toString()
  return destination.href
}
