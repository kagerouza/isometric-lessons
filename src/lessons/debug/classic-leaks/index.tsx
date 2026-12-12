import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ClassicLeaksLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="classic-leaks.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'just made / in focus' },
          { swatch: 'bg-macro', label: 'long-lived holder' },
          { swatch: 'bg-webapi', label: 'kept: a leak' },
          { swatch: 'bg-micro', label: 'freed by the GC' },
          { swatch: 'bg-neutral', label: 'one check() call' },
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
              Every leak has the same shape: something that lives for the whole app points at something that should
              have lived for one request, one page or one component. The garbage collector does its job; it just
              cannot free what is still reachable. So the question in a review is always:{' '}
              <Term>who holds this, and who lets go?</Term>
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Listeners">
                <Code>emitter.on</Code>, <Code>addEventListener</Code>, store subscriptions. The emitter keeps the
                function, the function keeps whatever it closes over. Needs <Code>off</Code> with the same function, or{' '}
                <Code>once</Code>, or an <Code>AbortSignal</Code>.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Timers">
                <Code>setInterval</Code> keeps its callback until <Code>clearInterval</Code>. A{' '}
                <Code>setTimeout</Code> lets go after it fires.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Closures stored somewhere">
                a callback in a queue, a retry list, a log buffer. It keeps every variable it uses, whole objects
                included, even when it needs one field.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Caches">
                a Map that only grows. Give it a size limit or an expiry, or key it by the object with a WeakMap.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'For every on, add, set or push into something long-lived, find the matching off, remove, delete or clear.',
                'Remove a listener with the same function object you added. A new arrow function is a different function.',
                'Copy the fields a stored callback needs into locals instead of closing over the whole object.',
                'Every cache needs a bound: a size limit, an expiry, or weak keys.',
                'Watch counts (listenerCount, cache.size, active handles) over time; a count that only rises is a leak.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="unref() is not cleanup">
                <Code>timer.unref()</Code> lets Node exit while the timer is pending. The timer, its callback and
                everything it closes over stay in memory.
              </Trap>
              <Trap title="Node warns, but late">
                After 10 listeners for one event, Node prints <Code>MaxListenersExceededWarning</Code>. Raising the limit
                silences the warning, not the leak.
              </Trap>
              <Trap title="Leaks look like slowness first">
                A growing heap makes every GC pause longer before anything crashes. Rising p99 latency over hours is
                often a leak.
              </Trap>
              <Trap title="What the console shows">
                The sample calls the real GC (<Code>--expose-gc</Code> turned on from inside the script) and reads a{' '}
                <Code>WeakRef</Code>. A WeakRef keeps its target until the current job ends, which is why check() waits
                one task before calling gc().
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this cleanup? How many listeners are left after three mounts and unmounts?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. bus.off removes only the exact function that was added, and the cleanup creates a new arrow function, which was never added. Keep the handler in a const and pass that same const to on and off."
              />
              <Quiz
                filename="predict.js"
                question="Page a goes to a setTimeout, page b to a setInterval. After both are dropped, which survive GC?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="A timeout releases its callback once it has fired, so a is freed. The interval keeps its callback until clearInterval, so b is kept."
              />
              <Quiz
                filename="predict.js"
                question="remember() caps the Map at 100 entries. After 1,000 pages, what is the size, and is the first page freed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="A Map iterates in insertion order, so keys().next() is the oldest key, and each insert past 100 evicts it. The first page was evicted long ago, nothing else holds it, and gc() frees it."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
