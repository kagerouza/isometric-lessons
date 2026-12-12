import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { Link, useLocation, type LinkProps } from 'react-router-dom'

/**
 * Two languages. English lives at /…, Azerbaijani at /az/…. Technical terms (closure,
 * event loop, call stack, promise…) and everything inside code and scenes stay English.
 */
export type Lang = 'en' | 'az'
export const LANGS: Lang[] = ['en', 'az']
const STORAGE_KEY = 'isojs.lang'

const LangContext = createContext<Lang>('en')

export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      /* storage may be unavailable (private mode); the URL still carries the language */
    }
  }, [lang])
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>
}

export const useLang = () => useContext(LangContext)

export function storedLang(): Lang | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    return v === 'az' || v === 'en' ? v : null
  } catch {
    return null
  }
}

/** Prefix an app path ("/lessons/x") with the language segment. */
export function localePath(lang: Lang, path: string) {
  if (lang === 'en') return path
  return path === '/' ? '/az' : `/az${path.startsWith('/') ? path : `/${path}`}`
}

/** The same page in another language. */
export function switchPath(pathname: string, to: Lang) {
  const bare = pathname.replace(/^\/az(?=\/|$)/, '') || '/'
  return localePath(to, bare)
}

/** <Link> that keeps the current language. Pass app paths without a language prefix. */
export function LangLink({ to, ...rest }: Omit<LinkProps, 'to'> & { to: string }) {
  const lang = useLang()
  return <Link to={localePath(lang, to)} {...rest} />
}

/** Pick the string for the current language from a { en, az } pair (az falls back to en). */
export function useT() {
  const lang = useLang()
  return <T,>(pair: { en: T; az?: T }): T => (lang === 'az' && pair.az !== undefined ? pair.az : pair.en)
}

/** EN | AZ switch for the header: links to the same page in the other language. */
export function LangSwitch() {
  const lang = useLang()
  const { pathname, search } = useLocation()
  return (
    <div role="group" aria-label={lang === 'az' ? 'Dil' : 'Language'} className="flex rounded-[var(--radius-md)] border border-line p-0.5">
      {LANGS.map((l) => (
        <Link
          key={l}
          to={switchPath(pathname, l) + search}
          aria-current={l === lang ? 'true' : undefined}
          lang={l}
          // On phones only the other language shows (one button); both show from sm up.
          className={`h-10 min-w-11 items-center justify-center rounded-[var(--radius-sm)] px-2 font-mono text-xs uppercase transition-colors duration-150 ${
            l === lang ? 'hidden bg-ink text-bg sm:inline-flex' : 'inline-flex text-muted hover:text-ink'
          }`}
        >
          {l}
        </Link>
      ))}
    </div>
  )
}
