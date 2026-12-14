/**
 * The site hosts several courses. JavaScript keeps the original URLs (/, /lessons/x) so shared
 * links never break; every other course lives under its own prefix (/react, /react/lessons/x).
 * The language prefix (/az) always comes first: /az/react/lessons/x.
 */
export type CourseId = 'js' | 'react' | 'typescript' | 'node' | 'next' | 'css' | 'dsa' | 'web' | 'debug' | 'pg' | 'conc' | 'sec' | 'testing' | 'git' | 'ship' | 'electron'
export const COURSES: CourseId[] = ['js', 'react', 'typescript', 'node', 'next', 'css', 'dsa', 'web', 'debug', 'pg', 'conc', 'sec', 'testing', 'git', 'ship', 'electron']

/** `short` is the navbar label on phones, where the full names don't fit. */
export const courseInfo: Record<CourseId, { label: string; short: string; suffix: string; docTitle: string }> = {
  js: { label: 'JavaScript', short: 'JS', suffix: '.js', docTitle: 'Isometric JS: advanced JavaScript, visualised' },
  react: { label: 'React', short: 'React', suffix: '.jsx', docTitle: 'Isometric React: how React really renders, visualised' },
  typescript: { label: 'TypeScript', short: 'TS', suffix: '.ts', docTitle: 'Isometric TS: the TypeScript type checker, visualised' },
  node: { label: 'Node.js', short: 'Node', suffix: '.node', docTitle: 'Isometric Node: inside the Node.js runtime, visualised' },
  next: { label: 'Next.js', short: 'Next', suffix: '.next', docTitle: 'Isometric Next: how Next.js renders, caches and routes, visualised' },
  css: { label: 'CSS', short: 'CSS', suffix: '.css', docTitle: 'Isometric CSS: the cascade, layout and the rendering pipeline, visualised' },
  web: { label: 'Web platform', short: 'Web', suffix: '.web', docTitle: 'Isometric Web: HTTP, workers and Shadow DOM, visualised' },
  testing: { label: 'Testing', short: 'Test', suffix: '.test', docTitle: 'Isometric Testing: what a test really proves, visualised' },
  git: { label: 'Git', short: 'Git', suffix: '.git', docTitle: 'Isometric Git: what git really stores and moves, visualised' },
  ship: { label: 'Shipping', short: 'Ship', suffix: '.ship', docTitle: 'Isometric Shipping: getting code to production safely, visualised' },
  electron: { label: 'Electron', short: 'Elec', suffix: '.electron', docTitle: 'Isometric Electron: desktop apps from the inside, visualised' },
  sec: { label: 'Security', short: 'Sec', suffix: '.sec', docTitle: 'Isometric Security: injection, auth and secrets, visualised' },
  conc: { label: 'Concurrency', short: 'Conc', suffix: '.race', docTitle: 'Isometric Concurrency: races, retries and idempotency, visualised' },
  pg: { label: 'PostgreSQL', short: 'PG', suffix: '.sql', docTitle: 'Isometric PostgreSQL: indexes, transactions and MVCC, visualised' },
  debug: { label: 'Debugging', short: 'Debug', suffix: '.debug', docTitle: 'Isometric Debugging: stack traces, profiles and memory leaks, visualised' },
  dsa: { label: 'Algorithms', short: 'Algo', suffix: '.algo', docTitle: 'Isometric Algorithms: data structures and algorithms in JavaScript, visualised' },
}

const base: Record<CourseId, string> = { js: '', react: '/react', typescript: '/typescript', node: '/node', next: '/next', css: '/css', dsa: '/dsa', web: '/web', debug: '/debug', pg: '/pg', conc: '/concurrency', sec: '/security', testing: '/testing', git: '/git', ship: '/shipping', electron: '/electron' }

/** App path inside a course ("/" = the course home). Pass the result to LangLink. */
export function coursePath(course: CourseId, path = '/') {
  const b = base[course]
  if (path === '/') return b || '/'
  return b + (path.startsWith('/') ? path : `/${path}`)
}

/** Which course a pathname belongs to (language prefix allowed). */
export function courseFromPath(pathname: string): CourseId {
  const bare = pathname.replace(/^\/az(?=\/|$)/, '')
  if (/^\/react(\/|$)/.test(bare)) return 'react'
  if (/^\/typescript(\/|$)/.test(bare)) return 'typescript'
  if (/^\/node(\/|$)/.test(bare)) return 'node'
  if (/^\/next(\/|$)/.test(bare)) return 'next'
  if (/^\/css(\/|$)/.test(bare)) return 'css'
  if (/^\/dsa(\/|$)/.test(bare)) return 'dsa'
  if (/^\/web(\/|$)/.test(bare)) return 'web'
  if (/^\/debug(\/|$)/.test(bare)) return 'debug'
  if (/^\/pg(\/|$)/.test(bare)) return 'pg'
  if (/^\/concurrency(\/|$)/.test(bare)) return 'conc'
  if (/^\/security(\/|$)/.test(bare)) return 'sec'
  if (/^\/testing(\/|$)/.test(bare)) return 'testing'
  if (/^\/git(\/|$)/.test(bare)) return 'git'
  if (/^\/shipping(\/|$)/.test(bare)) return 'ship'
  if (/^\/electron(\/|$)/.test(bare)) return 'electron'
  return 'js'
}
