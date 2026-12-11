import type { ReactNode } from 'react'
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

interface LessonPlayerProps<S extends BaseStep> {
  code: string
  filename: string
  steps: S[]
  legend?: LegendItem[]
  renderScene: (step: S, index: number) => ReactNode
}

/**
 * The interactive half of a lesson: isometric scene, step caption, transport controls,
 * highlighted code and console. Layout: scene left, code right (stacked on mobile).
 */
export function LessonPlayer<S extends BaseStep>({ code, filename, steps, legend, renderScene }: LessonPlayerProps<S>) {
  const stepper = useStepper(steps.length)
  const step = steps[stepper.index]

  return (
    <section
      aria-label="Interactive walkthrough"
      className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-8"
    >
      <div className="flex min-w-0 flex-col gap-5">
        <div className="relative overflow-hidden rounded-[var(--radius-lg)] border border-line bg-[radial-gradient(120%_90%_at_50%_0%,#142033_0%,var(--bg)_70%)] p-3 sm:p-5">
          {renderScene(step, stepper.index)}
          {legend && (
            <ul className="pointer-events-none absolute left-4 top-4 hidden gap-4 font-mono text-[11px] text-muted sm:flex">
              {legend.map(({ swatch, label }) => (
                <li key={label} className="flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-[2px] ${swatch}`} aria-hidden="true" />
                  {label}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div aria-live="polite" className="min-h-[7.5rem]">
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-stack">
            {String(stepper.index + 1).padStart(2, '0')} · {step.title}
          </p>
          <p className="mt-2 max-w-[62ch] text-[17px] leading-relaxed text-ink/90">{step.caption}</p>
        </div>
        <StepControls stepper={stepper} titles={steps.map((s) => s.title)} />
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-6 lg:self-start">
        <CodePanel code={code} activeLine={step.line} title={filename} />
        <ConsolePanel lines={step.out} />
      </div>
    </section>
  )
}
