import { Suspense, useEffect } from 'react'
import { courseInfo, coursePath, type CourseId } from '../courses'
import { useParams } from 'react-router-dom'
import { LangLink, useLang, useT } from '../i18n'
import { ui } from '../i18n/ui'
import { findLesson, lessonText } from '../lessons/registry'
import { NextLessonCard } from '../components/NextLesson'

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
  return (
    <div className="mx-auto max-w-[1240px] px-5 pb-28 pt-10 sm:px-8">
      <nav aria-label="Breadcrumb" className="font-mono text-xs text-muted">
        <LangLink to={coursePath(course)} className="inline-flex h-11 items-center hover:text-ink">
          {t(ui.breadcrumbLessons)}
        </LangLink>
        <span className="mx-2" aria-hidden="true">
          /
        </span>
        <span className="text-ink">{text.topic}</span>
      </nav>
      <header className="mb-10 mt-2 max-w-[60ch]">
        <h1 className="font-display text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.025em]">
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
