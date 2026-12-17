import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { courseFromPath, courseInfo, coursePath } from '../courses'
import { LangLink, LangSwitch, useT } from '../i18n'
import { Search } from './Search'
import { ui } from '../i18n/ui'
import { CourseMenus } from './CourseMenu'

export function Layout() {
  const t = useT()
  const { pathname } = useLocation()
  // The practice pages (paths, gym, concepts) and the front page listing every course.
  const practice = /^(\/az)?\/(paths|gym|concepts)(\/|$)/.test(pathname) || /^(\/az)?\/?$/.test(pathname)
  const course = courseFromPath(pathname)
  const suffix = practice ? '' : courseInfo[course].suffix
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
      <header className="relative z-30 border-b border-line">
        {/* One row at every width, edge to edge: logo on the left; menus, search and the language switch on the right. */}
        <div className="flex h-16 items-center justify-between gap-2 px-3 sm:gap-3 sm:px-8">
          <LangLink
            to="/"
            aria-label={`isometric${suffix}`}
            className="group flex h-11 shrink-0 items-center gap-2.5 font-display text-[17px] font-semibold tracking-tight"
          >
            <Mark />
            <span className="hidden sm:inline">
              isometric<span className="text-stack">{suffix}</span>
            </span>
          </LangLink>
          <nav aria-label={t(ui.navMain)} className="ml-auto flex items-center gap-1 sm:gap-3">
            <CourseMenus course={practice ? null : course} />
            {!practice && (
              <LangLink
                to={coursePath(course, '/?section=lessons')}
                className="hidden h-11 items-center px-2 text-sm text-muted transition-colors duration-150 hover:text-ink md:inline-flex"
              >
                {t(ui.navLessons)}
              </LangLink>
            )}
          </nav>
          <div className="flex shrink-0 items-center gap-1 sm:gap-3">
            <Search />
            <LangSwitch />
          </div>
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

/** The logo's cube. While the link is hovered or focused it bobs like a lesson card's blocks (see index.css). */
function Mark() {
  return (
    <svg viewBox="0 0 32 34" width={22} height={23} aria-hidden="true" className="overflow-visible">
      <ellipse className="mark-shadow" cx="16" cy="31" rx="10" ry="2" fill="#000" opacity="0.45" />
      <g className="mark-cube">
        <polygon points="16,3 29,10 16,17 3,10" fill="#fcd34d" />
        <polygon points="3,10 16,17 16,29 3,22" fill="#f5a524" />
        <polygon points="29,10 16,17 16,29 29,22" fill="#b45309" />
      </g>
    </svg>
  )
}
