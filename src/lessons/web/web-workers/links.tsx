import { coursePath } from '../../../courses'
import { LangLink } from '../../../i18n'

/** Link to the JS course's lesson on SharedArrayBuffer and Atomics. */
export function AtomicsLink({ children }: { children: string }) {
  return (
    <LangLink
      to={coursePath('js', '/lessons/workers-atomics')}
      className="text-ink underline decoration-stack/60 underline-offset-2 transition-colors duration-150 hover:decoration-stack"
    >
      {children}
    </LangLink>
  )
}
