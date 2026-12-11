import type { ReactNode } from 'react'
import { useLang, useT } from '../i18n'
import { ui } from '../i18n/ui'
import { useStepper } from '../iso'
import { CodePanel } from './CodePanel'
import { ConsolePanel } from './ConsolePanel'
import { StepControls } from './StepControls'

/** The fields every lesson step must have; lessons add their own zone state on top. */
export interface BaseStep {
  title: string
  caption: string
  /** 1-based line of `code` to highlight. */
  line?: number
  /** Console output so far. */
  out: string[]
}

export interface LegendItem {
  /** Tailwind background class, e.g. 'bg-stack'. */
  swatch: string
  label: string
}

/** Translated title + caption per step, same order and length as `steps`. */
export type StepCopy = { title: string; caption: string }[]

interface LessonPlayerProps<S extends BaseStep> {
  code: string
  filename: string
  steps: S[]
  legend?: LegendItem[]
  /** Heading of the output panel: "console" by default, "tsc" for TypeScript lessons. */
  outputTitle?: string
  /** Azerbaijani step text (and optional legend labels). Missing pieces fall back to English. */
  az?: { steps?: StepCopy; legend?: string[] }
  renderScene: (step: S, index: number) => ReactNode
}

/**
 * The interactive half of a lesson: isometric scene, step caption, transport controls,
 * highlighted code and console. Layout: scene left, code right (stacked on mobile).
 */
export function LessonPlayer<S extends BaseStep>({ code, filename, steps, legend, outputTitle, az, renderScene }: LessonPlayerProps<S>) {
  const stepper = useStepper(steps.length)
  const step = steps[stepper.index]
  const lang = useLang()
  const t = useT()

  if (import.meta.env.DEV && az?.steps && az.steps.length !== steps.length) {
    console.warn(`[i18n] ${filename}: az.steps has ${az.steps.length} entries, steps has ${steps.length}`)
  }
  const copy = lang === 'az' ? az?.steps : undefined
  const titles = steps.map((s, i) => copy?.[i]?.title ?? s.title)
  const caption = copy?.[stepper.index]?.caption ?? step.caption
  const legendLabel = (i: number, en: string) => (lang === 'az' ? (az?.legend?.[i] ?? en) : en)

  return (
    <section
      aria-label={t(ui.walkthrough)}
      className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-8"
    >
      <div className="flex min-w-0 flex-col gap-5">
        <div className="relative overflow-hidden rounded-[var(--radius-lg)] border border-line bg-[radial-gradient(120%_90%_at_50%_0%,#142033_0%,var(--bg)_70%)] p-3 sm:p-5">
          {renderScene(step, stepper.index)}
          {legend && (
            <ul className="pointer-events-none absolute left-4 right-4 top-4 hidden flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-muted sm:flex">
              {legend.map(({ swatch, label }, i) => (
                <li key={label} className="flex items-center gap-1.5 whitespace-nowrap">
                  <span className={`h-2 w-2 rounded-[2px] ${swatch}`} aria-hidden="true" />
                  {legendLabel(i, label)}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div aria-live="polite" className="min-h-[7.5rem]">
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-stack">
            {String(stepper.index + 1).padStart(2, '0')} · {titles[stepper.index]}
          </p>
          <p className="mt-2 max-w-[62ch] text-[17px] leading-relaxed text-ink/90">{caption}</p>
        </div>
        <StepControls stepper={stepper} titles={titles} />
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-6 lg:self-start">
        <CodePanel code={code} activeLine={step.line} title={filename} />
        <ConsolePanel lines={step.out} title={outputTitle} />
      </div>
    </section>
  )
}
