import { Suspense, useEffect } from 'react'
import { courseInfo, coursePath, type CourseId } from '../courses'
import { useParams } from 'react-router-dom'
import { LangLink, useLang, useT } from '../i18n'
import { ui } from '../i18n/ui'
import { findLesson, lessonText, trackText, tracksFor } from '../lessons/registry'
import { NextLessonCard } from '../components/NextLesson'

const crumb = 'inline-flex min-h-9 items-center hover:text-ink sm:min-h-11'

export function LessonPage({ course }: { course: CourseId }) {
  const { slug } = useParams()
  const lesson = findLesson(course, slug)
  const t = useT()
  const lang = useLang()
  const title = lesson ? lessonText(lesson, lang).title : undefined

  useEffect(() => {
    document.title = title ? `${title} · ${courseInfo[course].label} · isometric` : courseInfo[course].docTitle
  }, [title, course])

  if (!lesson?.Component) {
    return (
      <div className="mx-auto max-w-[1240px] px-5 py-24 sm:px-8">
        <h1 className="font-display text-3xl font-semibold">
          {lesson ? `${lessonText(lesson, lang).title} ${t(ui.notWritten)}` : t(ui.noLesson)}
        </h1>
        <LangLink to={coursePath(course)} className="mt-6 inline-flex h-11 items-center text-stack hover:underline">
          {t(ui.backToLessons)}
        </LangLink>
      </div>
    )
  }

  const { Component } = lesson
  const text = lessonText(lesson, lang)
  const tracks = tracksFor(course)
  const track = tracks.find((tr) => tr.id === lesson.track)
  const trackNo = track ? tracks.indexOf(track) + 1 : 0
  return (
    <div className="mx-auto max-w-[1240px] px-5 pb-28 pt-10 sm:px-8">
      {/* Lessons / Course – Track title (Track n) – Topic; each part but the topic links back. */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-2 font-mono text-xs text-muted">
        <LangLink to={coursePath(course, '/?section=lessons')} className={crumb}>
          {t(ui.breadcrumbLessons)}
        </LangLink>
        {/* Each separator stays on the same line as the part after it, so a wrapped line never ends in a dash. */}
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true">/</span>
          <LangLink to={coursePath(course)} className={crumb}>
            {courseInfo[course].label}
          </LangLink>
        </span>
        {track && (
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true">–</span>
            <LangLink to={coursePath(course, `/?section=track-${track.id}`)} className={crumb}>
              {trackText(track, lang).title} ({t(ui.track)} {trackNo})
            </LangLink>
          </span>
        )}
        <span className="inline-flex min-h-9 items-center gap-2 sm:min-h-11">
          <span aria-hidden="true">–</span>
          <span className="text-ink" aria-current="page">
            {text.topic}
          </span>
        </span>
      </nav>
      <header className="mb-10 mt-2 max-w-[60ch]">
        <h1 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em]">
          {text.title}
        </h1>
        <p className="mt-4 text-lg text-muted">{text.summary}</p>
      </header>
      <Suspense fallback={<div className="aspect-[16/10] animate-pulse rounded-[var(--radius-lg)] bg-surface" />}>
        {/* key: remount on language change so step state and article reset cleanly */}
        <Component key={lang} />
      </Suspense>
      <NextLessonCard course={course} slug={lesson.slug} />
    </div>
  )
}
