import { memo } from 'react'
import type { ReactNode } from 'react'
import Prism, { type TokenStream } from 'prismjs'
import 'prismjs/components/prism-jsx'
import 'prismjs/components/prism-typescript'
import 'prismjs/components/prism-tsx'
import 'prismjs/components/prism-bash'

// Render tokens as text nodes, including strings supplied through the playground.
function markup(tokens: TokenStream, key = 0): ReactNode {
  if (typeof tokens === 'string') return tokens
  if (Array.isArray(tokens)) return tokens.map(markup)
  return (
    <span key={key} className={'syntax-' + tokens.type}>
      {markup(tokens.content)}
    </span>
  )
}
export default memo(function Highlighted({ code, title }: { code: string; title: string }) {
  const language = title.endsWith('.css') ? 'css' : title === 'Shell' ? 'bash' : 'tsx'
  return markup(Prism.tokenize(code, Prism.languages[language]))
})
