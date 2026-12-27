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

export function exampleCode(name: ComponentName, settings: Values) {
  return snippet(raw['./examples/' + name + '.tsx'], settings)
}

export function Example({
  name,
  settings = defaults(name),
  revision = 0,
}: {
  name: ComponentName
  settings?: Values
  revision?: number
}) {
  const Sample = examples['./examples/' + name + '.tsx']
  const key = [
    revision,
    settings.defaultValue,
    settings.defaultIndex,
    settings.defaultActive,
    settings.defaultFlipped,
    settings.defaultChecked,
    settings.start,
    settings.step,
    settings.expand,
    settings.limit,
  ].join('/')
  return <Sample key={key} {...settings} />
}
