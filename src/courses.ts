/**
 * The site hosts several courses. JavaScript keeps the original URLs (/, /lessons/x) so shared
 * links never break; every other course lives under its own prefix (/react, /react/lessons/x).
 * The language prefix (/az) always comes first: /az/react/lessons/x.
 */
export type CourseId = 'js' | 'react' | 'typescript' | 'node' | 'next' | 'css' | 'dsa' | 'web' | 'debug' | 'pg' | 'conc' | 'sec' | 'testing' | 'git' | 'ship' | 'electron' | 'rn' | 'llm' | 'shell' | 'nest' | 'vue' | 'nuxt' | 'mfe' | 'browser'
export const COURSES: CourseId[] = ['js', 'react', 'typescript', 'node', 'next', 'css', 'dsa', 'web', 'debug', 'pg', 'conc', 'sec', 'testing', 'git', 'ship', 'electron', 'rn', 'llm', 'shell', 'nest', 'vue', 'nuxt', 'mfe', 'browser']

/** `label` is the course's name in the navbar's course menu. `short` is a compact label, not shown in the navbar since the menu replaced the tabs. */
export const courseInfo: Record<CourseId, { label: string; short: string; suffix: string; docTitle: string }> = {
  js: { label: 'JavaScript', short: 'JS', suffix: '.js', docTitle: 'Isometric JS: advanced JavaScript, visualised' },
  react: { label: 'React', short: 'React', suffix: '.jsx', docTitle: 'Isometric React: how React really renders, visualised' },
  typescript: { label: 'TypeScript', short: 'TS', suffix: '.ts', docTitle: 'Isometric TS: the TypeScript type checker, visualised' },
  node: { label: 'Node.js', short: 'Node', suffix: '.node', docTitle: 'Isometric Node: inside the Node.js runtime, visualised' },
  next: { label: 'Next.js', short: 'Next', suffix: '.next', docTitle: 'Isometric Next: how Next.js renders, caches and routes, visualised' },
  nest: { label: 'NestJS', short: 'Nest', suffix: '.nest', docTitle: 'Isometric NestJS: dependency injection and the request pipeline, visualised' },
  vue: { label: 'Vue', short: 'Vue', suffix: '.vue', docTitle: 'Isometric Vue: reactivity, the compiler and components, visualised' },
  browser: { label: 'Browser DevTools', short: 'Browser', suffix: '.devtools', docTitle: 'Isometric Browser: DevTools, React and Redux DevTools, visualised' },
  mfe: { label: 'Micro-frontends', short: 'MFE', suffix: '.mfe', docTitle: 'Isometric Micro-frontends: Module Federation in webpack and Vite, visualised' },
  nuxt: { label: 'Nuxt', short: 'Nuxt', suffix: '.nuxt', docTitle: 'Isometric Nuxt: routing, rendering and data fetching, visualised' },
  css: { label: 'CSS', short: 'CSS', suffix: '.css', docTitle: 'Isometric CSS: the cascade, layout and the rendering pipeline, visualised' },
  web: { label: 'Web platform', short: 'Web', suffix: '.web', docTitle: 'Isometric Web: HTTP, workers and Shadow DOM, visualised' },
  testing: { label: 'Testing', short: 'Test', suffix: '.test', docTitle: 'Isometric Testing: what a test really proves, visualised' },
  git: { label: 'Git', short: 'Git', suffix: '.git', docTitle: 'Isometric Git: what git really stores and moves, visualised' },
  ship: { label: 'Shipping', short: 'Ship', suffix: '.ship', docTitle: 'Isometric Shipping: getting code to production safely, visualised' },
  shell: { label: 'The shell', short: 'Shell', suffix: '.sh', docTitle: 'Isometric Shell: what bash does to your line, processes and files, visualised' },
  llm: { label: 'LLM apps', short: 'LLM', suffix: '.llm', docTitle: 'Isometric LLM apps: building with language models, visualised' },
  electron: { label: 'Electron', short: 'Elec', suffix: '.electron', docTitle: 'Isometric Electron: desktop apps from the inside, visualised' },
  rn: { label: 'React Native', short: 'RN', suffix: '.native', docTitle: 'Isometric React Native: threads, lists and native views, visualised' },
  sec: { label: 'Security', short: 'Sec', suffix: '.sec', docTitle: 'Isometric Security: injection, auth and secrets, visualised' },
  conc: { label: 'Concurrency', short: 'Conc', suffix: '.race', docTitle: 'Isometric Concurrency: races, retries and idempotency, visualised' },
  pg: { label: 'PostgreSQL', short: 'PG', suffix: '.sql', docTitle: 'Isometric PostgreSQL: indexes, transactions and MVCC, visualised' },
  debug: { label: 'Debugging', short: 'Debug', suffix: '.debug', docTitle: 'Isometric Debugging: stack traces, profiles and memory leaks, visualised' },
  dsa: { label: 'Algorithms', short: 'Algo', suffix: '.algo', docTitle: 'Isometric Algorithms: data structures and algorithms in JavaScript, visualised' },
}

/**
 * The course menu in the navbar shows every course in these groups, in this order. A new course goes into one of
 * them (the check-groups line below fails the type check if one is left out).
 */
export const COURSE_GROUPS = [
  {
    id: 'lang',
    title: { en: 'Language and frameworks', az: 'Dil və framework-lər' },
    courses: ['js', 'react', 'vue', 'typescript', 'node', 'next', 'nuxt', 'nest', 'css'],
  },
  {
    id: 'how',
    title: { en: 'How things work', az: 'Necə işləyir' },
    courses: ['dsa', 'web', 'pg', 'conc'],
  },
  {
    id: 'real',
    title: { en: 'Building for real', az: 'Real layihə qurmaq' },
    courses: ['debug', 'testing', 'git', 'shell', 'sec', 'ship', 'mfe', 'browser'],
  },
  {
    id: 'platforms',
    title: { en: 'Platforms', az: 'Platformalar' },
    courses: ['electron', 'rn'],
  },
  {
    id: 'ai',
    title: { en: 'AI', az: 'AI' },
    courses: ['llm'],
  },
] as const satisfies readonly { id: string; title: { en: string; az: string }; courses: readonly CourseId[] }[]
// check-groups: every course must sit in a group. If this line errors, add the new course to COURSE_GROUPS.
type Grouped = (typeof COURSE_GROUPS)[number]['courses'][number]
export const everyCourseGrouped: Exclude<CourseId, Grouped> extends never ? true : never = true

const base: Record<CourseId, string> = { js: '', react: '/react', typescript: '/typescript', node: '/node', next: '/next', css: '/css', dsa: '/dsa', web: '/web', debug: '/debug', pg: '/pg', conc: '/concurrency', sec: '/security', testing: '/testing', git: '/git', ship: '/shipping', electron: '/electron', rn: '/react-native', llm: '/llm', shell: '/shell', nest: '/nest', vue: '/vue', nuxt: '/nuxt', mfe: '/micro-frontends', browser: '/browser' }

/** App path inside a course ("/" = the course home). Pass the result to LangLink. */
export function coursePath(course: CourseId, path = '/') {
  const b = base[course]
  // JavaScript lessons keep their original URLs (/lessons/x), but its home moved to /javascript when / became
  // the page listing every course.
  if (course === 'js' && (path === '/' || path.startsWith('/?'))) return '/javascript' + path.slice(1)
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
  if (/^\/react-native(\/|$)/.test(bare)) return 'rn'
  if (/^\/llm(\/|$)/.test(bare)) return 'llm'
  if (/^\/shell(\/|$)/.test(bare)) return 'shell'
  if (/^\/nest(\/|$)/.test(bare)) return 'nest'
  if (/^\/vue(\/|$)/.test(bare)) return 'vue'
  if (/^\/nuxt(\/|$)/.test(bare)) return 'nuxt'
  if (/^\/micro-frontends(\/|$)/.test(bare)) return 'mfe'
  if (/^\/browser(\/|$)/.test(bare)) return 'browser'
  return 'js'
}
