import { useEffect, useState } from 'react'
import { useT } from '../i18n'

const copy = {
  ask: { en: 'Click again to confirm', az: 'Təsdiq üçün yenə bas' },
}

/**
 * A quiet reset link for the browser-only progress, with the storage note beside it. The first click arms it (its text
 * asks for a second click); it disarms itself after a few seconds. No browser dialog.
 */
export function ResetProgress({
  note,
  label,
  onReset,
}: {
  note: { en: string; az: string }
  label: { en: string; az: string }
  onReset: () => void
}) {
  const t = useT()
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    if (!armed) return
    const id = window.setTimeout(() => setArmed(false), 4000)
    return () => window.clearTimeout(id)
  }, [armed])
  return (
    <p className="mt-8 flex flex-wrap items-center gap-x-4 text-sm text-muted">
      {t(note)}
      <button
        type="button"
        onClick={() => {
          if (!armed) return setArmed(true)
          setArmed(false)
          onReset()
        }}
        className={`inline-flex min-h-11 items-center underline decoration-line underline-offset-4 transition-colors duration-150 hover:text-ink ${
          armed ? 'text-webapi decoration-webapi' : ''
        }`}
      >
        {armed ? t(copy.ask) : t(label)}
      </button>
    </p>
  )
}
