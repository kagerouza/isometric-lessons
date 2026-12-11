import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ExternalStoresLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="store.jsx"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'rendering / reading snapshot' },
          { swatch: 'bg-macro', label: 'rendered / subscribed' },
          { swatch: 'bg-webapi', label: 'store changed / re-render queued' },
          { swatch: 'bg-[#334155]', label: 'idle' },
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
              An <Term>external store</Term> is any state React does not own: a module variable, a Redux or Zustand
              store, <Code>navigator.onLine</Code>, a WebSocket cache. React cannot notice it changing, so{' '}
              <Code>useSyncExternalStore</Code> asks the store for two functions:
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="getSnapshot()">
                returns the current value. React calls it during every render and compares results with{' '}
                <Code>Object.is</Code>.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="subscribe(listener)">
                registers a callback and returns an unsubscribe function. React calls it after commit, once per
                component using the hook.
              </KeyItem>
            </KeyList>
            <p>
              When the store calls a listener, React reads a fresh snapshot. If it differs, that component re-renders,
              with its children but without the components above it. Components that never subscribed stay idle.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'getSnapshot must return the same value while the store has not changed. Return a stored primitive or a cached object, never a new one.',
                'The store must call its listeners after every change. Mutating without notifying leaves the screen stale.',
                'Keep subscribe stable (define it outside the component). A new function each render makes React unsubscribe and subscribe again.',
                'A re-render happens only when the snapshot differs by Object.is, so selecting a small piece narrows who updates.',
                'Store-triggered updates render synchronously; they are never time-sliced, which is how the hook avoids tearing.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A fresh object from getSnapshot loops forever">
                <Code>{'() => ({ count })'}</Code> is a new object on every call, so React always sees a change and
                re-renders, then reads again, and again. In development React warns "The result of getSnapshot should
                be cached", then stops with "Maximum update depth exceeded". Return the stored object itself, or cache the
                derived one.
              </Trap>
              <Trap title="Tearing, and why useEffect + useState is not enough">
                In a concurrent render React may pause between components. If an external store changes during that
                pause, components rendered before it show the old value and those after it the new one: the UI is{' '}
                <Term>torn</Term>. useSyncExternalStore checks every snapshot it read before committing; if one changed,
                it throws away the render and redoes it synchronously, so one commit never mixes two store versions.
              </Trap>
              <Trap title="It opts out of transitions">
                Because store updates are synchronous, wrapping a store change in <Code>startTransition</Code> does not
                make it interruptible. If a store-driven render is slow, keep the slow part behind{' '}
                <Code>useDeferredValue</Code> or move the value into React state.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="A snapshot that is never the same: what happens on mount?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Each getSnapshot call returns a new object, so the value React just rendered with never matches the next read. React warns that the result should be cached, keeps forcing re-renders, and gives up with 'Maximum update depth exceeded'."
              />
              <Quiz
                question="Selecting one field: who re-renders on the click?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Both components are subscribed, so both listeners run. But User's snapshot is still the string 'Ada', equal by Object.is, so React skips it. Only Theme's snapshot changed."
              />
              <Quiz
                question="Mutation without notifying: what is logged?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The click changes count but never calls the listeners, and nothing else asks React to render. The snapshot is only read during a render, so the screen keeps showing 0 until something else causes one."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
