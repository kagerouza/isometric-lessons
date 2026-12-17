import { MotionConfig } from 'motion/react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useLang, useT } from '../i18n'
import { ui } from '../i18n/ui'
import { useStepper } from '../iso'
import { CodePanel } from './CodePanel'
import { ConsolePanel } from './ConsolePanel'
import { StepControls } from './StepControls'
import { useLocation } from 'react-router-dom'
import { courseFromPath } from '../courses'
import { lessonKey, markDone, readProgress, saveStep } from '../learn/progress'
import { NextLessonLink } from './NextLesson'
import { PhoneStepBar } from './PhoneStepBar'
import { useSceneCrop } from './useSceneCrop'
import { SceneZoom } from './SceneZoom'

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
export function LessonPlayer<S extends BaseStep>({
  code,
  filename,
  steps,
  legend,
  outputTitle,
  az,
  renderScene,
}: LessonPlayerProps<S>) {
  // A link can open a lesson at a step: #/lessons/x?step=6 (1-based). The address follows the step as you move,
  // so copying it shares the step you are on.
  const { pathname, search } = useLocation()
  const [linked] = useState(() => {
    const n = Number(new URLSearchParams(search).get('step'))
    return Number.isInteger(n) && n > 1 && n <= steps.length ? n - 1 : 0
  })
  const stepper = useStepper(steps.length, linked)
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

  // Finishing = reaching the last step after seeing most of them (at least 60%), so jumping straight to the end
  // on the step track doesn't count. Paths, course menus and lesson cards tick finished lessons.
  const atEnd = stepper.index === steps.length - 1
  const slug = pathname.split('/').pop() ?? ''
  const activeCode = step.line ? code.split('\n')[step.line - 1]?.trim() : undefined
  const seen = useRef(new Set<number>())
  const key = lessonKey(courseFromPath(pathname), slug)
  useEffect(() => {
    seen.current.add(stepper.index)
    if (atEnd && seen.current.size >= Math.ceil(steps.length * 0.6)) markDone(key)
  }, [stepper.index, atEnd, key, steps.length])

  // A lesson left part-way offers to pick up at that step (read once, when the lesson opens).
  const [resumeAt, setResumeAt] = useState(() => {
    const p = readProgress()
    const at = p.at[key] ?? 0
    return !linked && !p.done[key] && at > 0 && at < steps.length ? at : 0
  })
  useEffect(() => saveStep(key, stepper.index), [key, stepper.index])
  const resume = () => {
    for (let i = 0; i <= resumeAt; i++) seen.current.add(i)
    stepper.setIndex(resumeAt)
    setResumeAt(0)
  }

  // Crop the empty floor above and below the scene: measured once over every step, then applied to the live svg.
  const probe = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const player = useRef<HTMLElement>(null)
  const controls = useRef<HTMLDivElement>(null)
  const crop = useSceneCrop(probe, `${filename}:${steps.length}`)
  const [zoomed, setZoomed] = useState(false)
  const closeZoom = useCallback(() => setZoomed(false), [])
  useEffect(() => {
    if (linked) player.current?.scrollIntoView({ block: 'start' })
  }, [linked])
  useEffect(() => {
    const [path] = window.location.hash.split('?')
    const hash = stepper.index > 0 ? `${path}?step=${stepper.index + 1}` : path
    if (hash !== window.location.hash) window.history.replaceState(window.history.state, '', hash)
  }, [stepper.index])
  useLayoutEffect(() => {
    if (crop.box) frame.current?.querySelector('svg[viewBox]')?.setAttribute('viewBox', crop.box)
  })

  return (
    <section
      ref={player}
      aria-label={t(ui.walkthrough)}
      className="grid grid-cols-[minmax(0,1fr)] gap-6 pb-16 lg:pb-0 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-8"
    >
      <div className="flex min-w-0 flex-col gap-5">
        {/* Below sm the scene runs edge to edge with little padding: about 15% larger on a phone. */}
        <div className="relative -mx-5 overflow-hidden border-y border-line bg-[radial-gradient(120%_90%_at_50%_0%,#142033_0%,var(--bg)_70%)] px-1 py-2 sm:mx-0 sm:rounded-[var(--radius-lg)] sm:border sm:p-5">
          {legend && (
            <ul className="mb-2 hidden flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-muted sm:flex">
              {legend.map(({ swatch, label }, i) => (
                <li key={label} className="flex items-center gap-1.5 whitespace-nowrap">
                  <span className={`h-2 w-2 rounded-[2px] ${swatch}`} aria-hidden="true" />
                  {legendLabel(i, label)}
                </li>
              ))}
            </ul>
          )}
          <div ref={frame}>{renderScene(step, stepper.index)}</div>
          {/* Phones: open the scene full screen. */}
          <button
            type="button"
            onClick={() => setZoomed(true)}
            aria-label={t(ui.sceneEnlarge)}
            title={t(ui.sceneEnlarge)}
            className="absolute bottom-2 right-2 inline-flex size-11 items-center justify-center rounded-[var(--radius-md)] border border-line bg-bg/80 text-muted backdrop-blur hover:text-ink lg:hidden"
          >
            <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          {!crop.measured && (
            // Every step, drawn once without motion so the crop can be measured; removed right after.
            <div
              ref={probe}
              aria-hidden="true"
              inert
              className="pointer-events-none invisible absolute inset-x-0 top-0 -z-10"
            >
              <MotionConfig reducedMotion="always">
                {steps.map((s, i) => (
                  <div key={i}>{renderScene(s, i)}</div>
                ))}
              </MotionConfig>
            </div>
          )}
        </div>
        <div aria-live="polite" className="min-h-[7.5rem]">
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-stack">
            {String(stepper.index + 1).padStart(2, '0')} · {titles[stepper.index]}
          </p>
          <p className="mt-2 max-w-[62ch] text-[17px] leading-relaxed text-ink/90">{caption}</p>
        </div>
        {/* Below lg the code panel is far down the page: show this step's line here. */}
        {activeCode && (
          <p
            aria-hidden="true"
            className="-mt-2 flex gap-3 overflow-hidden rounded-[var(--radius-sm)] border-l-2 border-stack bg-stack/10 py-1.5 pl-2 pr-3 font-mono text-[13px] text-ink lg:hidden"
          >
            <span className="shrink-0 text-muted">{step.line}</span>
            <span className="truncate whitespace-pre">{activeCode}</span>
          </p>
        )}
        <div ref={controls}>
          <StepControls stepper={stepper} titles={titles} />
        </div>
        {resumeAt > 0 && stepper.index === 0 && (
          <button
            type="button"
            onClick={resume}
            className="inline-flex min-h-11 items-center gap-2 self-start text-sm text-stack hover:underline"
          >
            {t(ui.resumeAt)} {resumeAt + 1}: {titles[resumeAt]}
            <svg
              viewBox="0 0 24 24"
              width={16}
              height={16}
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
        {atEnd && <NextLessonLink course={courseFromPath(pathname)} slug={slug} />}
        <SceneZoom
          open={zoomed}
          onClose={closeZoom}
          scene={renderScene(step, stepper.index)}
          viewBox={crop.box}
          heading={`${String(stepper.index + 1).padStart(2, '0')} · ${titles[stepper.index]}`}
          caption={caption}
          controls={<StepControls stepper={stepper} titles={titles} />}
        />
      </div>

      {/* From lg up, code and console share one screen-high column: the code scrolls inside itself, the console stays whole. */}
      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:self-start">
        <CodePanel code={code} activeLine={step.line} title={filename} fit />
        <div className="shrink-0">
          <ConsolePanel lines={step.out} prev={steps[stepper.index - 1]?.out ?? []} title={outputTitle} fit />
        </div>
      </div>
      <PhoneStepBar stepper={stepper} titles={titles} player={player} controls={controls} />
    </section>
  )
}
