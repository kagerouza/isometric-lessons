import { coursePath, type CourseId } from '../courses'
import { lessons, lessonsFor, tracks, type LessonMeta } from '../lessons/registry'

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

/** Built lessons of a course, in course order. */
export const builtLessons = (course: CourseId) => lessonsFor(course).filter((l) => l.Component)

/** How many of a course's built lessons are done (keys from the progress store). */
export const doneCount = (done: Record<string, number>, course: CourseId) =>
  builtLessons(course).filter((l) => done[`${course}/${l.slug}`]).length

/** The built lesson after this one in the same course, if any. */
export function nextLesson(course: CourseId, slug: string): LessonMeta | undefined {
  const list = builtLessons(course)
  const i = list.findIndex((l) => l.slug === slug)
  return i >= 0 ? list[i + 1] : undefined
}
