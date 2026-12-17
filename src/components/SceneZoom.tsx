import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useT } from '../i18n'
import { ui } from '../i18n/ui'

/**
 * Phones: the scene full screen, with this step's title and caption and the step controls under it. "2×" doubles
 * the scene inside a scroller you pan with a finger. Esc, × or the back of the dialog closes it. The lesson's own
 * stepper keeps working (arrow keys too), so closing returns to the step you reached.
 */
export function SceneZoom({
  open,
  onClose,
  scene,
  viewBox,
  heading,
  caption,
  controls,
}: {
  open: boolean
  onClose: () => void
  scene: ReactNode
  viewBox: string | null
  heading: string
  caption: ReactNode
  controls: ReactNode
}) {
  const t = useT()
  const [zoom, setZoom] = useState(false)
  const frame = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)

  // In portrait the scene is much wider than tall: open it at 2× and centred, so it fills the height.
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setZoom(window.matchMedia('(orientation: portrait)').matches)
  }
  useLayoutEffect(() => {
    const s = frame.current?.parentElement
    if (open && s) s.scrollLeft = (s.scrollWidth - s.clientWidth) / 2
  }, [open, zoom])

  useEffect(() => {
    if (!open) return
    const before = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeBtn.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = overflow
      window.removeEventListener('keydown', onKey)
      setZoom(false)
      before?.focus()
    }
  }, [open, onClose])

  // Same crop as the inline scene.
  useLayoutEffect(() => {
    if (open && viewBox) frame.current?.querySelector('svg[viewBox]')?.setAttribute('viewBox', viewBox)
  })

  if (!open) return null
  return (
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={heading}
      className="fixed inset-0 z-50 flex flex-col bg-bg pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]"
    >
      <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-1.5">
        <button
          type="button"
          onClick={() => setZoom((z) => !z)}
          aria-pressed={zoom}
          className={`inline-flex h-11 items-center rounded-[var(--radius-md)] border px-4 font-mono text-sm transition-colors duration-150 ${
            zoom ? 'border-stack bg-stack/15 text-stack' : 'border-line text-muted hover:text-ink'
          }`}
        >
          2×
        </button>
        <p className="hidden text-xs text-muted portrait:block">{t(ui.sceneTurn)}</p>
        <button
          ref={closeBtn}
          type="button"
          onClick={onClose}
          aria-label={t(ui.sceneClose)}
          className="inline-flex size-11 items-center justify-center rounded-[var(--radius-md)] border border-line text-muted hover:text-ink"
        >
          <svg
            viewBox="0 0 24 24"
            width={18}
            height={18}
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto overscroll-contain bg-[radial-gradient(120%_90%_at_50%_0%,#142033_0%,var(--bg)_70%)]">
        <div
          ref={frame}
          className={`flex min-h-full items-center justify-center p-2 [&_svg]:max-h-full ${zoom ? 'w-[200%]' : 'h-full w-full'}`}
        >
          {scene}
        </div>
      </div>
      <div className="max-h-[40%] shrink-0 overflow-y-auto border-t border-line px-4 pb-3 pt-3 landscape:max-h-[45%]">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-stack">{heading}</p>
        <p className="mt-1.5 text-[15px] leading-relaxed text-ink/90">{caption}</p>
        <div className="mt-3">{controls}</div>
      </div>
    </div>
  )
}
