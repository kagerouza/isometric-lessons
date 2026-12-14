import type { ReactNode } from 'react'
import { coursePath, type CourseId } from '../courses'
import { LangLink } from '../i18n'

/** Building blocks for the written half of a lesson. Wrap sections in <Article>. */

export function Article({ children }: { children: ReactNode }) {
  return (
    <article className="mx-auto mt-24 max-w-[68ch] space-y-14 text-[17px] leading-[1.75] text-ink/85">
      {children}
    </article>
  )
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-5 font-display text-2xl font-semibold tracking-tight text-ink">{title}</h2>
      {children}
    </section>
  )
}

export function Term({ children }: { children: ReactNode }) {
  return <strong className="font-semibold text-ink">{children}</strong>
}

export function Code({ children }: { children: ReactNode }) {
  return (
    <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[0.85em] text-ink [overflow-wrap:anywhere]">
      {children}
    </code>
  )
}

/** A bulleted list where each item has a colour swatch matching the scene. */
export function KeyList({ children }: { children: ReactNode }) {
  return <ul className="mt-6 space-y-3">{children}</ul>
}

export function KeyItem({ swatch, name, children }: { swatch: string; name: string; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className={`mt-[0.6em] h-2.5 w-2.5 shrink-0 rounded-[3px] ${swatch}`} aria-hidden="true" />
      <span>
        <Term>{name}</Term>: {children}
      </span>
    </li>
  )
}

export function Rules({ items }: { items: ReactNode[] }) {
  return (
    <ol className="list-none space-y-4">
      {items.map((r, i) => (
        <li key={i} className="flex gap-4">
          <span className="mt-0.5 font-mono text-sm text-stack">{String(i + 1).padStart(2, '0')}</span>
          <span className="min-w-0 [overflow-wrap:anywhere]">{r}</span>
        </li>
      ))}
    </ol>
  )
}

export function Traps({ children }: { children: ReactNode }) {
  return <dl className="space-y-6">{children}</dl>
}

export function Trap({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <div className="border-l-2 border-line pl-5">
      <dt className="font-display text-lg font-semibold text-ink">{title}</dt>
      <dd className="mt-1">{children}</dd>
    </div>
  )
}

/** An inline link to another lesson, in any course, keeping the current language. */
export function LessonLink({ course, slug, children }: { course: CourseId; slug: string; children: ReactNode }) {
  return (
    <LangLink
      to={coursePath(course, `/lessons/${slug}`)}
      className="text-ink underline decoration-stack/60 underline-offset-2 transition-colors duration-150 hover:decoration-stack"
    >
      {children}
    </LangLink>
  )
}
