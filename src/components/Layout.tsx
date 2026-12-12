import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { COURSES, courseFromPath, courseInfo, coursePath } from '../courses'
import { LangLink, LangSwitch, useT } from '../i18n'
import { ui } from '../i18n/ui'

export function Layout() {
  const t = useT()
  const course = courseFromPath(useLocation().pathname)
  return (
    <div className="flex min-h-dvh flex-col">
      {/* Hash routing owns the URL fragment, so the skip link moves focus itself. */}
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
        className="sr-only z-50 rounded-[var(--radius-md)] bg-ink px-4 py-2 text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {t(ui.skip)}
      </a>
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between px-3 sm:px-8">
          <LangLink
            to={coursePath(course)}
            aria-label={`isometric${courseInfo[course].suffix}`}
            className="flex h-11 items-center gap-2.5 font-display text-[17px] font-semibold tracking-tight"
          >
            <Mark />
            <span className="hidden sm:inline">
              isometric<span className="text-stack">{courseInfo[course].suffix}</span>
            </span>
          </LangLink>
          <nav aria-label={t(ui.navMain)} className="flex items-center gap-1.5 sm:gap-3">
            <ul aria-label={t(ui.navCourses)} className="flex rounded-[var(--radius-md)] border border-line p-0.5">
              {COURSES.map((c) => (
                <li key={c}>
                  <LangLink
                    to={coursePath(c)}
                    aria-current={c === course ? 'true' : undefined}
                    className={`inline-flex h-10 min-w-11 items-center justify-center rounded-[var(--radius-sm)] px-1.5 text-sm sm:px-3 font-medium transition-colors duration-150 ${
                      c === course ? 'bg-stack/15 text-ink shadow-[inset_0_-2px_0_var(--color-stack)]' : 'text-muted hover:text-ink'
                    }`}
                  >
                    <span className="sm:hidden">{courseInfo[c].short}</span>
                    <span className="hidden sm:inline">{courseInfo[c].label}</span>
                  </LangLink>
                </li>
              ))}
            </ul>
            <LangLink
              to={coursePath(course, '/?section=lessons')}
              className="hidden h-11 items-center px-2 text-sm text-muted transition-colors duration-150 hover:text-ink md:inline-flex"
            >
              {t(ui.navLessons)}
            </LangLink>
            <LangSwitch />
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-2 px-5 py-6 font-mono text-xs text-muted sm:px-8">
          <span>{t(ui.footerTagline)}</span>
          <span>{t(ui.footerFonts)}</span>
        </div>
      </footer>
      <ScrollRestoration />
    </div>
  )
}

function Mark() {
  return (
    <svg viewBox="0 0 32 32" width={22} height={22} aria-hidden="true">
      <polygon points="16,3 29,10 16,17 3,10" fill="#fcd34d" />
      <polygon points="3,10 16,17 16,29 3,22" fill="#f5a524" />
      <polygon points="29,10 16,17 16,29 29,22" fill="#b45309" />
    </svg>
  )
}
