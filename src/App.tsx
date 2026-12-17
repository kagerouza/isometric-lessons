import { lazy, Suspense, useEffect, type ReactNode } from 'react'
import { createHashRouter, RouterProvider, useLocation, useNavigate, type RouteObject } from 'react-router-dom'
import { Layout } from './components/Layout'
import { LangProvider, storedLang, type Lang } from './i18n'
import { Home } from './pages/Home'
import { Courses } from './pages/Courses'
import { LessonPage } from './pages/LessonPage'

let firstLoad = true

/** Provides the language for its subtree. On the very first load of "/", honours a saved "az". */
function LangRoot({ lang }: { lang: Lang }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  useEffect(() => {
    if (!firstLoad) return
    firstLoad = false
    if (lang === 'en' && pathname === '/' && storedLang() === 'az') navigate('/az', { replace: true })
  }, [lang, pathname, navigate])
  return (
    <LangProvider lang={lang}>
      <Layout />
    </LangProvider>
  )
}

// JavaScript keeps the original URLs; React lives under /react, TypeScript under /typescript, Node.js under /node,
// Next.js under /next, CSS under /css,
// data structures and algorithms under /dsa, the web platform under /web,
// debugging and profiling under /debug, PostgreSQL under /pg,
// concurrency and failure under /concurrency, security under /security,
// testing under /testing, git under /git, shipping under /shipping, electron under /electron, react native under /react-native, llm apps under /llm, the shell under /shell, nestjs under /nest, vue under /vue, nuxt under /nuxt, micro-frontends under /micro-frontends, browser devtools under /browser.
// Every page exists under /az too.
// Cross-course practice pages, loaded on demand (the gym imports every lesson's review quiz).
const GymPage = lazy(() => import('./pages/GymPage').then((m) => ({ default: m.GymPage })))
const learn = () => import('./pages/LearnPages')
const PathsIndex = lazy(() => learn().then((m) => ({ default: m.PathsIndex })))
const PathPage = lazy(() => learn().then((m) => ({ default: m.PathPage })))
const ConceptsIndex = lazy(() => learn().then((m) => ({ default: m.ConceptsIndex })))
const ConceptPage = lazy(() => learn().then((m) => ({ default: m.ConceptPage })))
const later = (el: ReactNode) => <Suspense fallback={<div className="min-h-[60vh]" />}>{el}</Suspense>

const pages: RouteObject[] = [
  { index: true, element: <Courses /> },
  { path: 'javascript', element: <Home course="js" /> },
  { path: 'lessons/:slug', element: <LessonPage course="js" /> },
  { path: 'react', element: <Home course="react" /> },
  { path: 'react/lessons/:slug', element: <LessonPage course="react" /> },
  { path: 'typescript', element: <Home course="typescript" /> },
  { path: 'typescript/lessons/:slug', element: <LessonPage course="typescript" /> },
  { path: 'node', element: <Home course="node" /> },
  { path: 'node/lessons/:slug', element: <LessonPage course="node" /> },
  { path: 'next', element: <Home course="next" /> },
  { path: 'next/lessons/:slug', element: <LessonPage course="next" /> },
  { path: 'css', element: <Home course="css" /> },
  { path: 'css/lessons/:slug', element: <LessonPage course="css" /> },
  { path: 'dsa', element: <Home course="dsa" /> },
  { path: 'dsa/lessons/:slug', element: <LessonPage course="dsa" /> },
  { path: 'web', element: <Home course="web" /> },
  { path: 'web/lessons/:slug', element: <LessonPage course="web" /> },
  { path: 'debug', element: <Home course="debug" /> },
  { path: 'debug/lessons/:slug', element: <LessonPage course="debug" /> },
  { path: 'pg', element: <Home course="pg" /> },
  { path: 'pg/lessons/:slug', element: <LessonPage course="pg" /> },
  { path: 'concurrency', element: <Home course="conc" /> },
  { path: 'concurrency/lessons/:slug', element: <LessonPage course="conc" /> },
  { path: 'security', element: <Home course="sec" /> },
  { path: 'security/lessons/:slug', element: <LessonPage course="sec" /> },
  { path: 'testing', element: <Home course="testing" /> },
  { path: 'testing/lessons/:slug', element: <LessonPage course="testing" /> },
  { path: 'git', element: <Home course="git" /> },
  { path: 'git/lessons/:slug', element: <LessonPage course="git" /> },
  { path: 'shipping', element: <Home course="ship" /> },
  { path: 'shipping/lessons/:slug', element: <LessonPage course="ship" /> },
  { path: 'electron', element: <Home course="electron" /> },
  { path: 'electron/lessons/:slug', element: <LessonPage course="electron" /> },
  { path: 'react-native', element: <Home course="rn" /> },
  { path: 'react-native/lessons/:slug', element: <LessonPage course="rn" /> },
  { path: 'llm', element: <Home course="llm" /> },
  { path: 'llm/lessons/:slug', element: <LessonPage course="llm" /> },
  { path: 'shell', element: <Home course="shell" /> },
  { path: 'shell/lessons/:slug', element: <LessonPage course="shell" /> },
  { path: 'nest', element: <Home course="nest" /> },
  { path: 'nest/lessons/:slug', element: <LessonPage course="nest" /> },
  { path: 'vue', element: <Home course="vue" /> },
  { path: 'vue/lessons/:slug', element: <LessonPage course="vue" /> },
  { path: 'nuxt', element: <Home course="nuxt" /> },
  { path: 'nuxt/lessons/:slug', element: <LessonPage course="nuxt" /> },
  { path: 'micro-frontends', element: <Home course="mfe" /> },
  { path: 'micro-frontends/lessons/:slug', element: <LessonPage course="mfe" /> },
  { path: 'browser', element: <Home course="browser" /> },
  { path: 'browser/lessons/:slug', element: <LessonPage course="browser" /> },
  { path: 'paths', element: later(<PathsIndex />) },
  { path: 'paths/:id', element: later(<PathPage />) },
  { path: 'gym', element: later(<GymPage />) },
  { path: 'concepts', element: later(<ConceptsIndex />) },
  { path: 'concepts/:id', element: later(<ConceptPage />) },
]

const router = createHashRouter([
  { path: '/az', element: <LangRoot lang="az" />, children: pages },
  { path: '/', element: <LangRoot lang="en" />, children: pages },
])

export default function App() {
  return <RouterProvider router={router} />
}
