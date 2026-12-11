import { Link, Outlet, ScrollRestoration } from 'react-router-dom'

export function Layout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-[var(--radius-md)] bg-ink px-4 py-2 text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between px-5 sm:px-8">
          <Link to="/" className="flex items-center gap-2.5 font-display text-[17px] font-semibold tracking-tight">
            <Mark />
            <span>
              isometric<span className="text-stack">.js</span>
            </span>
          </Link>
          <nav aria-label="Main">
            <Link
              to="/?section=lessons"
              className="inline-flex h-11 items-center px-2 text-sm text-muted transition-colors duration-150 hover:text-ink"
            >
              Lessons
            </Link>
          </nav>
        </div>
      </header>
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-2 px-5 py-6 font-mono text-xs text-muted sm:px-8">
          <span>isometric.js · advanced JavaScript, one moving part at a time</span>
          <span>Fonts: Space Grotesk, IBM Plex Sans, JetBrains Mono (OFL)</span>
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
