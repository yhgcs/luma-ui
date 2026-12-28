import messages from './en.json'

// Only call with author-supplied copy. Input values and settings stay in the user's language.
export const english = Object.assign(
  (message: string) =>
    Object.hasOwn(messages, message) ? messages[message as keyof typeof messages] : message,
  { en: true, locale: 'en-US' },
)
const chinese = Object.assign((message: string) => message, { en: false, locale: 'zh-CN' })
export function translator(en: boolean) {
  return en ? english : chinese
}
