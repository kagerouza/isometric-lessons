import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function AsyncLocalStorageLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="async-local-storage.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running on the main thread' },
          { swatch: 'bg-macro', label: 'parked in a timer' },
          { swatch: 'bg-micro', label: 'store returned / done' },
          { swatch: 'bg-neutral', label: 'context plate (A / B)' },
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
              Every piece of async work in Node (a promise continuation, a timer, an I/O callback) is created by some
              other piece of work. Node tracks that parent-to-child line. <Code>AsyncLocalStorage</Code> hangs a value on
              it: <Code>run(store, fn)</Code> sets the store for <Code>fn</Code> and for everything <Code>fn</Code>{' '}
              schedules, and every descendant can read it back with <Code>getStore()</Code>. It is the per-request
              equivalent of a thread-local in languages with a thread per request.
            </p>
            <KeyList>
              <KeyItem swatch="bg-neutral" name="The store">
                any object you pass to <Code>run()</Code>. Each request gets its own, so two requests never see each
                other's id even when their continuations interleave.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="A continuation">
                the code after an <Code>await</Code>, a timer callback, an I/O callback. It captures the store that was
                active when it was <Term>created</Term>, and gets it back when it runs.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="getStore()">
                returns the current store, or <Code>undefined</Code> outside any <Code>run()</Code>. Deep functions call
                it instead of taking a <Code>requestId</Code> parameter.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'run(store, fn) calls fn synchronously; the store is active inside fn and in all async work fn starts.',
                'Context follows creation: a timer or continuation keeps the store that was active when it was scheduled, not the one active when it fires.',
                'For promises, the continuation belongs to whoever calls .then or await, not to whoever created the promise.',
                'Outside every run(), getStore() returns undefined. Nested run() calls shadow the outer store and restore it when they return.',
                'Typical use: request ids in logs, tracing spans, the current user or transaction, without threading a parameter through every function.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="EventEmitter listeners run in the emitter's context">
                <Code>emit()</Code> is a plain synchronous call, so a listener sees the store of the code that emitted,
                not of the code that registered it. Wrap listeners with <Code>AsyncResource.bind(fn)</Code> to pin them to
                the context where they were added.
              </Trap>
              <Trap title="Pooled connections and custom queues lose context">
                A library that collects callbacks in its own array and calls them later (a connection pool, a batching
                queue) runs them from whatever context drains the queue. That code needs <Code>AsyncResource</Code> or{' '}
                <Code>AsyncLocalStorage.bind</Code> to carry the right store.
              </Trap>
              <Trap title="Mutating the store is shared">
                The store is an object reference. Changing a property inside one async branch changes it for every other
                branch of the same request. Call <Code>run()</Code> again with a new object if a branch needs its own
                value.
              </Trap>
              <Trap title="enterWith leaks">
                <Code>als.enterWith(store)</Code> sets the store for the rest of the current synchronous execution and
                everything it schedules, with no scope that ends. Prefer <Code>run()</Code>, which restores the previous
                store when <Code>fn</Code> returns.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Nested run(): what does each line print, and in what order?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The inner run() returns before 'after inner' logs, so the outer store is active again. The main script has no store. The timer was created inside the inner run(), so it keeps 'inner' even though it fires after both run() calls have returned."
              />
              <Quiz
                question="A listener added in A, emitted from B: which id?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="emit() calls the listeners right there, synchronously, as plain function calls. No async hop happens, so there is no captured context: the listener sees whatever store the emitting code has, which is B."
              />
              <Quiz
                question="A promise made in A, awaited in B: what do .then and await see?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Context goes with the reaction, not the promise. .then is called in the main script, outside any run(), so its callback sees undefined. The await happens inside run B, so the code after it resumes in B."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
