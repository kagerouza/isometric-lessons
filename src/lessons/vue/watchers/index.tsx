import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function WatchersLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="watchers.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'a source, a queued job, a request in flight' },
          { swatch: 'bg-micro', label: 'fired or applied as it should' },
          { swatch: 'bg-webapi', label: 'missed, stale or dropped' },
          { swatch: 'bg-neutral', label: 'not run yet' },
        ]}
        az={{ steps: az.steps, legend: az.legend }}
        renderScene={(step) => <Scene step={step} />}
      />

      {lang === 'az' ? (
        <az.ArticleAz />
      ) : (
        <Article>
          <Section title="The mental model">
            <p>
              A computed derives a value; a <Term>watcher</Term> does something when data changes: fetch, save, log,
              touch the DOM. <Code>watch(source, cb)</Code> tracks only its source and calls you with the new and old
              value. <Code>watchEffect(fn)</Code> runs <Code>fn</Code> now and tracks whatever it read, like a render.
              Both are queued, not called on the spot: by default they run once, before the next component update, with
              the latest value.
            </p>
            <KeyList>
              <KeyItem swatch="bg-neutral" name="Lazy or eager">
                <Code>watch</Code> waits for the first change unless you pass <Code>immediate: true</Code>;{' '}
                <Code>watchEffect</Code> always runs at once.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Shallow or deep">
                a getter source is compared by <Code>Object.is</Code>, so mutating the array it returns fires nothing.
                Pass <Code>deep: true</Code>, or watch a reactive object itself, which is deep by default.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="When it runs">
                <Code>flush: 'pre'</Code> (default) before the component updates, so the DOM is old;{' '}
                <Code>'post'</Code> after, with the new DOM; <Code>'sync'</Code> right inside the write, every time.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Cleanup per run">
                <Code>onWatcherCleanup(fn)</Code> runs <Code>fn</Code> before the next run and when the watcher stops,
                so an async run can tell it has been replaced.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Derive with computed; watch only to cause a side effect.',
                'Every async watcher needs a way to ignore a stale result: onWatcherCleanup with a flag, or an AbortController it aborts.',
                'Call onWatcherCleanup before the first await, or pass the third callback argument onCleanup and use that.',
                'Watch a getter (() => state.key) for one key; add deep: true only when nested changes really matter, it walks the whole value.',
                'Use flush: post when the callback reads the DOM; avoid sync unless you need every single write.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Watching a value, not a source">
                <Code>watch(state.count, cb)</Code> passes the number 0, not something Vue can track. Vue warns{' '}
                <Code>Invalid watch source</Code> and never calls you. Pass <Code>{'() => state.count'}</Code>.
              </Trap>
              <Trap title="Last write wins, earlier ones vanish">
                Two writes before the flush mean one callback with the final value. If you need every value (an undo
                history), use <Code>flush: 'sync'</Code> or push to a list where you write.
              </Trap>
              <Trap title="Watchers you create later">
                A watcher made inside <Code>setup</Code> stops when the component unmounts. One made after an{' '}
                <Code>await</Code> or in a timeout belongs to no component and keeps running: keep the stop function it
                returns and call it.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real Vue 3.5 in Node. <Code>load</Code> is a fake request whose resolve function is
                kept in <Code>pending</Code>, so the sample decides the order responses arrive in; a real network does it
                at random. Quizzes leave out the <Code>import</Code> line.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this search watcher? The user typed an, then ben. What ends up on screen?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The answer for an arrives last and overwrites Ben, so the screen shows Ana for the query ben. Register onWatcherCleanup before the await and skip the write when the run is stale, or abort the old request."
              />
              <Quiz
                filename="predict.js"
                question="Three watchers with different flush timing read the paragraph. What prints?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="sync runs inside the write, before set prints, and sees the old DOM. pre runs at the next tick before the component updates: still 1. post runs after the update and sees 2."
              />
              <Quiz
                filename="predict.js"
                question="Three watchers on the same state, two changes. Which fire?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Watching the reactive object is deep, so A fires both times. Changing the name keeps the same user object, so B (a shallow getter) doesn’t fire; C does. Replacing user fires B, but the name is still Ben, so C stays quiet."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
