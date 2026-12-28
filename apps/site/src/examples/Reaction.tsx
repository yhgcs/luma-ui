import { useT } from '../i18n'
import { useState } from 'react'
import { Reaction } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function ReactionExample(settings: Settings<'Reaction'>) {
  const t = useT()
  const [liked, like] = useState<boolean>(settings.defaultActive)
  return (
    <Reaction
      label={t('喜欢这张照片')}
      active={liked}
      onActiveChange={like}
      count={settings.showCount ? 128 + Number(liked) : undefined}
      color={settings.color}
      disabled={settings.disabled}
    />
  )
}
