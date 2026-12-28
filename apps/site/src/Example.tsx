import { useEnglish } from './i18n'
import type { ComponentType } from 'react'
import type { ComponentName } from './catalog'
import { defaults, type Values } from './controls'
import { snippet } from './snippet'

const examples = import.meta.glob<ComponentType<Values>>('./examples/*.tsx', {
  eager: true,
  import: 'default',
})
const raw = import.meta.glob<string>('./examples/*.tsx', {
  eager: true,
  query: '?raw',
  import: 'default',
})

export function exampleCode(name: ComponentName, settings: Values, en = false) {
  return snippet(raw['./examples/' + name + '.tsx'], settings, en)
}

export function Example({
  name,
  settings: custom,
  revision = 0,
}: {
  name: ComponentName
  settings?: Values
  revision?: number
}) {
  const en = useEnglish()
  const settings = custom ?? defaults(name, en)
  const Sample = examples['./examples/' + name + '.tsx']
  const key = [
    revision,
    settings.defaultValue,
    settings.defaultIndex,
    settings.defaultActive,
    settings.defaultFollowing,
    settings.open,
    settings.opened,
    settings.defaultPressed,
    settings.initialHue,
    settings.initialY,
    settings.limit,
    settings.initialX,
    settings.defaultFlipped,
    settings.defaultChecked,
    settings.start,
    settings.descending,
    settings.sortable,
    settings.step,
    settings.expand,
  ].join('/')
  return <Sample key={key} {...settings} />
}
