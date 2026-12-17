import { useMemo, useState } from 'react'
import { Quiz } from '../components/Quiz'
import { ResetProgress } from '../components/ResetProgress'
import { courseInfo } from '../courses'
import { LangLink, useLang, useT } from '../i18n'
import { findLesson, lessonPath } from '../learn/lessonRef'
import { useDocTitle, finishDay, grade, streak, today, useProgress, type Card, resetGym } from '../learn/progress'
import { reviews, type Review } from '../learn/reviews.gen'

const SET = 5
const cardId = (r: Review) => `${r.course}/${r.slug}#${r.n}`

/** Same order all day, a different one tomorrow: a small seeded shuffle of the new cards. */
function dayShuffle<T>(items: T[], seed: string) {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0
    const j = h % (i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Which cards the gym draws from: every lesson quiz, or only the "would you approve this?" reviews. Kept per browser. */
type Mode = 'all' | 'reviews'
const MODE_KEY = 'iso.gym.mode'
const readMode = (): Mode => {
  try {
    return localStorage.getItem(MODE_KEY) === 'reviews' ? 'reviews' : 'all'
  } catch {
    return 'all'
  }
}
const poolFor = (mode: Mode) => (mode === 'reviews' ? reviews.filter((r) => r.kind === 'review') : reviews)

/** The next set: due cards first (most overdue first), then new ones in today's order. Graded cards drop out. */
function pickSet(pool: Review[], cards: Record<string, Card>, now = Date.now()) {
  const due = pool
    .filter((r) => cards[cardId(r)] && cards[cardId(r)].due <= now)
    .sort((a, b) => cards[cardId(a)].due - cards[cardId(b)].due)
  const fresh = dayShuffle(
    pool.filter((r) => !cards[cardId(r)]),
    today(),
  )
  return [...due, ...fresh].slice(0, SET)
}

const copy = {
  title: { en: 'Review gym', az: 'Review gym' },
  intro: {
    en: 'Five questions a day from every lesson: reviews (would you approve this?) and predictions (what does this print?). Read the code, decide, then open the answer and be honest: missed ones come back in two days, ones you got come back in a week, then less often.',
    az: 'Hər dərsdən gündə beş sual: review-lar (bunu approve edərdinmi?) və təxminlər (bu nə çap edir?). Kodu oxu, qərar ver, sonra cavabı aç və dürüst ol: səhv etdiklərin iki gün sonra, bildiklərin bir həftə sonra, sonra daha seyrək qayıdır.',
  },
  of: { en: 'of', az: '/' },
  from: { en: 'From', az: 'Mənbə' },
  got: { en: 'I got it', az: 'Bildim' },
  missed: { en: 'I missed it', az: 'Səhv etdim' },
  revealFirst: { en: 'Open the answer, then mark how you did.', az: 'Cavabı aç, sonra necə etdiyini qeyd et.' },
  doneTitle: { en: 'Done for today', az: 'Bugünlük bitdi' },
  doneBody: {
    en: 'Come back tomorrow for the next five, or keep going now.',
    az: 'Növbəti beşi üçün sabah qayıt, və ya indi davam et.',
  },
  more: { en: 'Five more', az: 'Daha beş' },
  allDone: {
    en: 'You have seen every card that is due. New ones appear as lessons are added.',
    az: 'Vaxtı çatan bütün kartları görmüsən. Dərslər əlavə olunduqca yeniləri çıxır.',
  },
  streakLabel: { en: 'day streak', az: 'gün ardıcıl' },
  seenLabel: { en: 'cards seen', az: 'kart görülüb' },
  modeLabel: { en: 'Questions', az: 'Suallar' },
  modeAll: { en: 'Everything', az: 'Hamısı' },
  modeReviews: { en: 'Reviews only', az: 'Yalnız review-lar' },
  kindReview: { en: 'Review', az: 'Review' },
  kindPredict: { en: 'Predict', az: 'Təxmin et' },
  dueLabel: { en: 'due now', az: 'indi vaxtıdır' },
  reset: { en: 'Reset the gym', az: 'Gym-i sıfırla' },
  storage: {
    en: 'Progress is saved in this browser only.',
    az: 'İrəliləyiş yalnız bu brauzerdə saxlanır.',
  },
}

export function GymPage() {
  const t = useT()
  const lang = useLang()
  const progress = useProgress()
  const [round, setRound] = useState(0)
  const [mode, setModeState] = useState<Mode>(readMode)
  const pool = useMemo(() => poolFor(mode), [mode])
  // The set is fixed when a round starts, so grading a card doesn't reshuffle the cards still to come.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const set = useMemo(() => pickSet(pool, progress.cards), [round, pool])
  const [at, setAt] = useState(0)
  const [revealed, setRevealed] = useState(false)

  const [now] = useState(Date.now)
  const seen = pool.filter((r) => progress.cards[cardId(r)]).length
  const due = pool.filter((r) => progress.cards[cardId(r)]?.due <= now).length
  const card = set[at]
  useDocTitle(t(copy.title))
  const setMode = (m: Mode) => {
    try {
      localStorage.setItem(MODE_KEY, m)
    } catch {
      // Private mode: the choice lasts for this visit.
    }
    setModeState(m)
    setRevealed(false)
    setAt(0)
    setRound((r) => r + 1)
  }

  const answer = (hit: boolean) => {
    grade(cardId(card), hit)
    setRevealed(false)
    if (at + 1 >= set.length) finishDay()
    setAt(at + 1)
  }

  return (
    <div className="mx-auto max-w-[880px] px-5 pb-28 pt-12 sm:px-8">
      <h1 className="font-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.05] tracking-tight">
        {t(copy.title)}
      </h1>
      <p className="mt-4 max-w-[62ch] text-lg text-muted">{t(copy.intro)}</p>

      <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-3">
        {[
          [streak(progress.days), copy.streakLabel],
          [seen, copy.seenLabel],
          [due, copy.dueLabel],
        ].map(([n, label]) => (
          <div key={t(label as typeof copy.seenLabel)} className="flex items-baseline gap-2">
            <dt className="sr-only">{t(label as typeof copy.seenLabel)}</dt>
            <dd className="font-display text-3xl font-semibold text-ink">{n as number}</dd>
            <span aria-hidden="true" className="text-sm text-muted">
              {t(label as typeof copy.seenLabel)}
            </span>
          </div>
        ))}
      </dl>

      <div role="radiogroup" aria-label={t(copy.modeLabel)} className="mt-8 inline-flex rounded-[var(--radius-md)] border border-line p-1">
        {([
          ['all', copy.modeAll],
          ['reviews', copy.modeReviews],
        ] as const).map(([m, label]) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={mode === m}
            onClick={() => setMode(m)}
            className={`h-10 rounded-[calc(var(--radius-md)-4px)] px-4 text-sm transition-colors duration-150 ${
              mode === m ? 'bg-ink text-bg' : 'text-muted hover:text-ink'
            }`}
          >
            {t(label)}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {card ? (
          <GymCard
            key={cardId(card)}
            review={card}
            position={`${at + 1} ${t(copy.of)} ${set.length}`}
            revealed={revealed}
            onReveal={() => setRevealed(true)}
            onGrade={answer}
            lang={lang}
          />
        ) : (
          <div className="rounded-[var(--radius-lg)] border border-line bg-surface p-6 sm:p-8">
            {set.length ? (
              <>
                <h2 className="font-display text-2xl font-semibold">{t(copy.doneTitle)}</h2>
                <p className="mt-2 text-muted">{t(copy.doneBody)}</p>
              </>
            ) : (
              <p className="text-muted">{t(copy.allDone)}</p>
            )}
            {pickSet(pool, progress.cards).length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setRound(round + 1)
                  setAt(0)
                }}
                className="mt-6 inline-flex h-11 items-center rounded-[var(--radius-md)] bg-stack px-5 font-medium text-[#1c1203] transition-[transform,background-color] duration-150 hover:bg-[#fbbf24] active:scale-[0.97]"
              >
                {t(copy.more)}
              </button>
            )}
          </div>
        )}
      </div>
      <ResetProgress
        note={copy.storage}
        label={copy.reset}
        onReset={() => {
          resetGym()
          setRound((r) => r + 1)
          setAt(0)
        }}
      />
    </div>
  )
}

function GymCard({
  review,
  position,
  revealed,
  onReveal,
  onGrade,
  lang,
}: {
  review: Review
  position: string
  revealed: boolean
  onReveal: () => void
  onGrade: (hit: boolean) => void
  lang: 'en' | 'az'
}) {
  const t = useT()
  const text = (lang === 'az' && review.az) || review.en
  const lesson = findLesson(review.course, review.slug)
  const lessonTitle = lesson ? (lang === 'az' ? (lesson.az?.title ?? lesson.title) : lesson.title) : review.slug
  return (
    <div>
      <p className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted">
        <span className="text-stack">{position}</span>
        <span className={review.kind === 'review' ? 'text-webapi' : 'text-macro'}>
          {t(review.kind === 'review' ? copy.kindReview : copy.kindPredict)}
        </span>
        <span>
          {t(copy.from)}:{' '}
          <LangLink
            to={lessonPath(review)}
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-stack"
          >
            {courseInfo[review.course].label} · {lessonTitle}
          </LangLink>
        </span>
      </p>
      <Quiz
        question={text.question}
        code={review.code}
        answer={review.answer}
        explanation={text.explanation}
        filename={review.filename}
        onReveal={onReveal}
      />
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {revealed ? (
          <>
            <button
              type="button"
              onClick={() => onGrade(true)}
              className="inline-flex h-11 items-center rounded-[var(--radius-md)] border border-micro/60 bg-micro/15 px-4 text-sm font-medium text-ink transition-[transform,background-color] duration-150 hover:bg-micro/25 active:scale-[0.97]"
            >
              {t(copy.got)}
            </button>
            <button
              type="button"
              onClick={() => onGrade(false)}
              className="inline-flex h-11 items-center rounded-[var(--radius-md)] border border-webapi/60 bg-webapi/10 px-4 text-sm font-medium text-ink transition-[transform,background-color] duration-150 hover:bg-webapi/20 active:scale-[0.97]"
            >
              {t(copy.missed)}
            </button>
          </>
        ) : (
          <p className="text-sm text-muted">{t(copy.revealFirst)}</p>
        )}
      </div>
    </div>
  )
}
