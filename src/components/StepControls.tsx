import { useT } from '../i18n'
import { ui } from '../i18n/ui'
import { SPEEDS, type Stepper } from '../iso'

interface StepControlsProps {
  stepper: Stepper
  titles: string[]
}

const btn =
  'inline-flex h-11 min-w-11 items-center justify-center rounded-[var(--radius-md)] border border-line bg-surface-2 px-3 text-sm text-ink transition-[transform,background-color,border-color] duration-150 hover:border-stack/60 hover:bg-[#1d293b] active:scale-95 disabled:pointer-events-none disabled:opacity-40'

/** Transport bar: reset, back, play/pause, forward, speed, and a clickable step track. */
export function StepControls({ stepper: s, titles }: StepControlsProps) {
  const t = useT()
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={btn} onClick={s.reset} disabled={s.atStart} aria-label={t(ui.reset)}>
          <Icon d="M4 4v6h6M4.5 15a8 8 0 1 0 1.9-8.3L4 10" />
        </button>
        <button type="button" className={btn} onClick={s.prev} disabled={s.atStart} aria-label={t(ui.prev)}>
          <Icon d="M15 18l-6-6 6-6" />
        </button>
        <button
          type="button"
          className={`${btn} min-w-24 gap-2 border-stack/50 bg-stack/15 font-medium`}
          onClick={s.toggle}
          aria-label={s.playing ? t(ui.pause) : t(ui.play)}
        >
          {s.playing ? <Icon d="M8 5v14M16 5v14" /> : <Icon d="M7 4.5v15l12-7.5z" fill />}
          {s.playing ? t(ui.pause) : s.atEnd ? t(ui.replay) : t(ui.play)}
        </button>
        <button type="button" className={btn} onClick={s.next} disabled={s.atEnd} aria-label={t(ui.next)}>
          <Icon d="M9 18l6-6-6-6" />
        </button>

        <div
          role="group"
          aria-label={t(ui.speed)}
          className="ml-auto flex rounded-[var(--radius-md)] border border-line bg-surface-2 p-1"
        >
          {SPEEDS.map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={s.speed === v}
              onClick={() => s.setSpeed(v)}
              className={`h-9 min-w-11 rounded-[var(--radius-sm)] px-2 font-mono text-xs transition-colors duration-150 ${
                s.speed === v ? 'bg-ink text-bg' : 'text-muted hover:text-ink'
              }`}
            >
              {v}×
            </button>
          ))}
        </div>
      </div>

      <ol className="flex gap-1" aria-label={t(ui.steps)}>
        {titles.map((title, i) => (
          <li key={i} className="flex-1">
            <button
              type="button"
              onClick={() => s.setIndex(i)}
              aria-label={`${t(ui.step)} ${i + 1}: ${title}`}
              aria-current={i === s.index ? 'step' : undefined}
              className="group flex h-6 w-full items-center"
            >
              <span
                className={`h-1.5 w-full rounded-full transition-colors duration-200 ${
                  i < s.index ? 'bg-stack/60' : i === s.index ? 'bg-stack' : 'bg-line group-hover:bg-muted/50'
                }`}
              />
            </button>
          </li>
        ))}
      </ol>
      <p className="font-mono text-xs text-muted">
        {t(ui.step)} {s.index + 1} / {s.count} · <kbd className="text-ink">←</kbd> <kbd className="text-ink">→</kbd>{' '}
        {t(ui.keysHint)} <kbd className="text-ink">space</kbd> {t(ui.keysPlay)}
      </p>
    </div>
  )
}

function Icon({ d, fill = false }: { d: string; fill?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={18}
      height={18}
      aria-hidden="true"
      fill={fill ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  )
}
