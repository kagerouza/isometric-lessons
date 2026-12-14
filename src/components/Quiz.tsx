import { useId, useState } from 'react'
import { useT } from '../i18n'
import { ui } from '../i18n/ui'
import { CodePanel } from './CodePanel'

interface QuizProps {
  question: string
  code: string
  answer: string
  explanation: string
  /** Title of the code panel; "predict.js" unless the snippet needs another (an .mjs module, say). */
  filename?: string
  /** Called the first time the answer is shown (the review gym grades only after that). */
  onReveal?: () => void
}

/** "Predict the output" card: think first, then reveal. */
export function Quiz({ question, code, answer, explanation, filename = 'predict.js', onReveal }: QuizProps) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const t = useT()
  return (
    <div className="rounded-[var(--radius-lg)] border border-line bg-surface-2/50 p-5 sm:p-6">
      <p className="mb-4 font-display text-lg font-semibold text-ink">{question}</p>
      <CodePanel code={code} title={filename} />
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          if (!open) onReveal?.()
          setOpen((o) => !o)
        }}
        className="mt-4 inline-flex h-11 items-center rounded-[var(--radius-md)] border border-stack/50 bg-stack/15 px-4 text-sm font-medium text-ink transition-[transform,background-color] duration-150 hover:bg-stack/25 active:scale-[0.97]"
      >
        {open ? t(ui.hideAnswer) : t(ui.showAnswer)}
      </button>
      <div id={id} hidden={!open} className="mt-4">
        <p className="font-mono text-stack">{answer}</p>
        <p className="mt-2 text-muted">{explanation}</p>
      </div>
    </div>
  )
}
