import { coursePath, type CourseId } from '../courses'
import { lessons, tracks, type LessonMeta } from '../lessons/registry'

/** A lesson named by course and slug, for paths, concept pages and the review gym. */
export interface LessonRef {
  course: CourseId
  slug: string
}

const courseOfTrack = new Map(tracks.map((t) => [t.id, t.course]))
const byKey = new Map<string, LessonMeta>()
for (const l of lessons) {
  const c = courseOfTrack.get(l.track)
  if (c) byKey.set(`${c}/${l.slug}`, l)
}

export function findLesson(course: CourseId, slug: string): LessonMeta | undefined {
  return byKey.get(`${course}/${slug}`)
}

export const lessonPath = (r: LessonRef) => coursePath(r.course, `/lessons/${r.slug}`)

/** Every ref must name a built lesson; called by the data modules so a typo fails in development, not silently. */
export function checkRefs(where: string, refs: LessonRef[]) {
  if (!import.meta.env.DEV) return
  for (const r of refs) {
    const l = findLesson(r.course, r.slug)
    if (!l?.Component) console.error(`[learn] ${where}: no built lesson ${r.course}/${r.slug}`)
  }
}

/** "rn/flatlist-tuning" → { course: 'rn', slug: 'flatlist-tuning' }. */
export const ref = (s: string): LessonRef => {
  const [course, slug] = s.split('/')
  return { course: course as CourseId, slug }
}
