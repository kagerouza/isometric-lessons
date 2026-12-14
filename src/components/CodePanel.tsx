import { useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useT } from '../i18n'
import { ui } from '../i18n/ui'
import { highlight, langFor } from '../lib/highlight'

interface CodePanelProps {
  code: string
  /** 1-based line to highlight. */
  activeLine?: number
  title?: string
  /**
   * Lesson player: from lg up, the panel shrinks to the room its column gives it and scrolls on its own, keeping the
   * active line in the middle (the page itself never moves).
   */
  fit?: boolean
}

/** Syntax-highlighted code with line numbers and one highlighted line. The title's extension picks the language. */
export function CodePanel({ code, activeLine, title = 'example.js', fit = false }: CodePanelProps) {
  const [html, setHtml] = useState<string | null>(null)
  const t = useT()
  const reduce = useReducedMotion()
  const body = useRef<HTMLDivElement>(null)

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

  // Bring the active line to the middle of the panel when the panel scrolls (only the panel, never the page).
  useEffect(() => {
    const box = body.current
    const line = box?.querySelector<HTMLElement>('.is-active')
    if (!box || !line || box.scrollHeight <= box.clientHeight) return
    const top = line.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop
    const target = top - box.clientHeight / 2 + line.offsetHeight / 2
    // Glide for short moves; jump when the line is more than a panel away (a long glide loses the reader).
    const far = Math.abs(target - box.scrollTop) > box.clientHeight
    box.scrollTo({ top: target, behavior: reduce || far ? 'auto' : 'smooth' })
  }, [marked, reduce])

  return (
    <figure
      className={`code-panel overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface ${
        fit ? 'lg:flex lg:min-h-0 lg:flex-col' : ''
      }`}
    >
      <figcaption className="flex shrink-0 items-center justify-between border-b border-line px-4 py-2.5 font-mono text-xs text-muted">
        <span>{title}</span>
        <span aria-live="polite">{activeLine ? `${t(ui.line)} ${activeLine}` : t(ui.idle)}</span>
      </figcaption>
      <div ref={body} className={fit ? 'lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain' : undefined}>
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
      </div>
    </figure>
  )
}
