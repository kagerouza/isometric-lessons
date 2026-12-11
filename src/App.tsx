import { useEffect } from 'react'
import { createHashRouter, RouterProvider, useLocation, useNavigate, type RouteObject } from 'react-router-dom'
import { Layout } from './components/Layout'
import { LangProvider, storedLang, type Lang } from './i18n'
import { Home } from './pages/Home'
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

const pages: RouteObject[] = [
  { index: true, element: <Home /> },
  { path: 'lessons/:slug', element: <LessonPage /> },
]

const router = createHashRouter([
  { path: '/az', element: <LangRoot lang="az" />, children: pages },
  { path: '/', element: <LangRoot lang="en" />, children: pages },
])

export default function App() {
  return <RouterProvider router={router} />
}
