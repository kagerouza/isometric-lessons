/**
 * The site hosts several courses. JavaScript keeps the original URLs (/, /lessons/x) so shared
 * links never break; every other course lives under its own prefix (/react, /react/lessons/x).
 * The language prefix (/az) always comes first: /az/react/lessons/x.
 */
export type CourseId = 'js' | 'react'
export const COURSES: CourseId[] = ['js', 'react']

export const courseInfo: Record<CourseId, { label: string; suffix: string; docTitle: string }> = {
  js: { label: 'JavaScript', suffix: '.js', docTitle: 'Isometric JS: advanced JavaScript, visualised' },
  react: { label: 'React', suffix: '.jsx', docTitle: 'Isometric React: how React really renders, visualised' },
}

const base: Record<CourseId, string> = { js: '', react: '/react' }

/** App path inside a course ("/" = the course home). Pass the result to LangLink. */
export function coursePath(course: CourseId, path = '/') {
  const b = base[course]
  if (path === '/') return b || '/'
  return b + (path.startsWith('/') ? path : `/${path}`)
}

/** Which course a pathname belongs to (language prefix allowed). */
export function courseFromPath(pathname: string): CourseId {
  const bare = pathname.replace(/^\/az(?=\/|$)/, '')
  return /^\/react(\/|$)/.test(bare) ? 'react' : 'js'
}
