import { Avatar } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function AvatarExample(settings: Settings<'Avatar'>) {
  const art =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#ffad75"/><circle cx="20" cy="18" r="10" fill="#fff4d1"/><path d="M0 15 40 31V40H0" fill="#5a79cd"/><path d="M0 34 40 18V40H0" fill="#214088"/></svg>'
  const src = settings.picture ? 'data:image/svg+xml,' + encodeURIComponent(art) : undefined
  return <Avatar name={settings.name} size={settings.size} src={src} />
}
