import { useEffect, useMemo, useState } from 'react'
import { useT } from '../i18n'
import { ui } from '../i18n/ui'
import { highlight, langFor } from '../lib/highlight'

interface CodePanelProps {
  code: string
  /** 1-based line to highlight. */
  activeLine?: number
  title?: string
}

/** Syntax-highlighted code with line numbers and one highlighted line. The title's extension picks the language. */
export function CodePanel({ code, activeLine, title = 'example.js' }: CodePanelProps) {
  const [html, setHtml] = useState<string | null>(null)
  const t = useT()

  useEffect(() => {
    let alive = true
    highlight(code, langFor(title)).then((h) => alive && setHtml(h))
    return () => {
      alive = false
    }
  }, [code, title])

  // Mark the active line by rewriting the nth `class="line"` (shiki emits one per source line).
  const marked = useMemo(() => {
    if (!html || !activeLine) return html
    let n = 0
    return html.replace(/class="line"/g, (m) => (++n === activeLine ? 'class="line is-active"' : m))
  }, [html, activeLine])

  return (
    <figure className="code-panel overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface">
      <figcaption className="flex items-center justify-between border-b border-line px-4 py-2.5 font-mono text-xs text-muted">
        <span>{title}</span>
        <span aria-live="polite">{activeLine ? `${t(ui.line)} ${activeLine}` : t(ui.idle)}</span>
      </figcaption>
      {marked ? (
        <div dangerouslySetInnerHTML={{ __html: marked }} />
      ) : (
        <pre className="shiki">
          <code>
            {code.split('\n').map((l, i) => (
              <span key={i} className={`line${i + 1 === activeLine ? ' is-active' : ''}`}>
                {l}
                {'\n'}
              </span>
            ))}
          </code>
        </pre>
      )}
    </figure>
  )
}
