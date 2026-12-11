import { createHashRouter, RouterProvider } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { LessonPage } from './pages/LessonPage'

const router = createHashRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/lessons/:slug', element: <LessonPage /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
