/** Face shades for each colour role. top = lit, left = mid, right = shade. Mirror of tokens.css zones. */
export interface Shades {
  top: string
  left: string
  right: string
  edge: string
  ink: string
}

export const shades = {
  stack: { top: '#fcd34d', left: '#f5a524', right: '#b45309', edge: '#fde68a', ink: '#1c1203' },
  micro: { top: '#4ade80', left: '#22c55e', right: '#15803d', edge: '#bbf7d0', ink: '#04190b' },
  macro: { top: '#7dd3fc', left: '#38bdf8', right: '#0369a1', edge: '#e0f2fe', ink: '#031726' },
  webapi: { top: '#fda4af', left: '#fb7185', right: '#be123c', edge: '#ffe4e6', ink: '#2a0610' },
  neutral: { top: '#334155', left: '#1e293b', right: '#0f172a', edge: '#475569', ink: '#e6edf5' },
} satisfies Record<string, Shades>

export type ShadeName = keyof typeof shades

export const floor = {
  fill: '#0f1622',
  grid: 'rgba(148, 163, 184, 0.10)',
  label: '#8a99ad',
}
