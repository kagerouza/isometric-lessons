import { Suspense } from 'react'
import { Link, useParams } from 'react-router-dom'
import { findLesson } from '../lessons/registry'

export function LessonPage() {
  const { slug } = useParams()
  const lesson = findLesson(slug)

  if (!lesson?.Component) {
    return (
      <div className="mx-auto max-w-[1240px] px-5 py-24 sm:px-8">
        <h1 className="font-display text-3xl font-semibold">{lesson ? `${lesson.title} is not written yet` : 'No such lesson'}</h1>
        <Link to="/" className="mt-6 inline-flex h-11 items-center text-stack hover:underline">
          Back to all lessons
        </Link>
      </div>
    )
  }

  const { Component } = lesson
  return (
    <div className="mx-auto max-w-[1240px] px-5 pb-28 pt-10 sm:px-8">
      <nav aria-label="Breadcrumb" className="font-mono text-xs text-muted">
        <Link to="/" className="inline-flex h-11 items-center hover:text-ink">
          Lessons
        </Link>
        <span className="mx-2" aria-hidden="true">
          /
        </span>
        <span className="text-ink">{lesson.topic}</span>
      </nav>
      <header className="mb-10 mt-2 max-w-[60ch]">
        <h1 className="font-display text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.025em]">
          {lesson.title}
        </h1>
        <p className="mt-4 text-lg text-muted">{lesson.summary}</p>
      </header>
      <Suspense fallback={<div className="aspect-[16/10] animate-pulse rounded-[var(--radius-lg)] bg-surface" />}>
        <Component />
      </Suspense>
    </div>
  )
}
