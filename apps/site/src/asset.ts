// The standalone HTML provides the same public files as Blob URLs.
declare const __LUMA_ASSETS__: Record<string, string>

export function asset(path: string) {
  return import.meta.env.MODE === 'offline' && typeof __LUMA_ASSETS__ !== 'undefined'
    ? __LUMA_ASSETS__[path]
    : './' + path
}

export const sceneImage = (key: string) => asset('scenes/' + key + '.webp')
export const trackSource = (key: string) => asset('audio/' + key + '.mp3')
