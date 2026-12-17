import type { CourseId } from './courses'

/**
 * Each course's own colour: its logo's colour (Simple Icons, lightened where it must read on the dark ground) or, for
 * topic courses, the colour of its line icon. No two courses share one. The course page uses it for its band and accent
 * (courseTheme), and CourseIcon draws the icon in it. No violet or lavender.
 */
export const courseColor: Record<CourseId, string> = {
  js: '#f7df1e',
  react: '#61dafb',
  typescript: '#3178c6',
  node: '#5fa04e',
  next: '#e6edf5',
  css: '#1572b6',
  dsa: '#38bdf8',
  web: '#22c55e',
  debug: '#f97316',
  pg: '#4169e1',
  conc: '#fb7185',
  sec: '#ef4444',
  testing: '#a3e635',
  git: '#f03c2e',
  ship: '#f5a524',
  electron: '#9feaf9',
  rn: '#60a5fa',
  llm: '#f472b6',
  shell: '#cbd5e1',
  nest: '#e0234e',
  vue: '#4fc08d',
  nuxt: '#00dc82',
  mfe: '#2dd4bf',
  browser: '#deb887',
}

const BG = '#0b1018'
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const toHex = (c: number[]) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')
/** a → b by t (0..1), in sRGB. */
export const mix = (a: string, b: string, t: number) => {
  const x = rgb(a),
    y = rgb(b)
  return toHex(x.map((v, i) => v + (y[i] - v) * t))
}
const lum = (h: string) => {
  const [r, g, b] = rgb(h).map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (hi + 0.05) / (lo + 0.05)
}

export interface CourseTheme {
  /** The course colour itself: buttons, borders, marks. */
  accent: string
  /** The course colour lightened until it reads as text (4.5:1) on the band and the page. */
  text: string
  /** Text on an accent-coloured button: near-black or white, whichever contrasts more. */
  on: string
  /** The band behind the hero: lit corner and deep body. */
  bandTop: string
  bandDeep: string
  /** Opacity of the logo drawn large behind the hero (solid square logos need less). */
  mark: number
}

export function courseTheme(course: CourseId): CourseTheme {
  const accent = courseColor[course]
  const bandTop = mix(BG, accent, 0.2)
  const bandDeep = mix(BG, accent, 0.08)
  let text = accent
  for (let t = 0.05; contrast(text, bandTop) < 4.5 && t <= 1; t += 0.05) text = mix(accent, '#ffffff', t)
  const on = contrast(accent, BG) >= contrast(accent, '#ffffff') ? BG : '#ffffff'
  const mark = course === 'js' || course === 'typescript' ? 0.035 : 0.07
  return { accent, text, on, bandTop, bandDeep, mark }
}
