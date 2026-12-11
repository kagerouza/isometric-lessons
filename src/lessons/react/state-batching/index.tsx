import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function StateBatchingLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="App.jsx"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'rendered' },
          { swatch: 'bg-webapi', label: 'update queued' },
          { swatch: 'bg-micro', label: 'update applied' },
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
              <Code>setX</Code> does not change <Code>x</Code>. It appends an <Term>update</Term> to a queue that belongs
              to that one <Code>useState</Code> slot on the component's fiber, and asks React for a render. The variable{' '}
              <Code>x</Code> you are holding is a constant of the render that created your handler.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Queue">
                every setter call adds one entry: either a value (<Code>setX(5)</Code>) or an updater function (
                <Code>{'setX(x => x + 1)'}</Code>).
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Batching">
                React lets the whole event handler finish, then renders once for all the updates it queued, across every
                component and every hook.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Processing">
                during that render, each <Code>useState</Code> walks its queue in order. A value replaces the running
                result; an updater receives it.
              </KeyItem>
            </KeyList>
            <p>
              That is why <Code>setA(a + 1)</Code> three times gives 1: it queues "set to 1" three times. Three updaters
              give 3 because each one sees the previous result.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Calling a setter never changes the state variable in the code that is running. The new value shows up in the next render.',
                'Updates queued during one event are batched into one render and one commit. Since React 18 this also holds in timeouts, promises and native listeners.',
                'A queue is processed in call order. setX(value) replaces; setX(fn) computes from the result so far.',
                'Use an updater whenever the next state depends on the previous one and you set it more than once, or from code that might hold an old value.',
                'If the final value is Object.is-equal to the current one, React can skip rendering the children.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Reading state right after setting it">
                <Code>setCount(count + 1); send(count)</Code> sends the old count. Compute the next value into a local
                variable, use it for both, or do the follow-up in the render or an effect that sees the new state.
              </Trap>
              <Trap title="Timers and promises keep the old snapshot">
                A <Code>setTimeout</Code> or <Code>.then</Code> callback created in a render reads that render's state
                forever, even after newer renders. Use an updater function for the write, or a ref for the latest value.
              </Trap>
              <Trap title="flushSync is the escape hatch, not the default">
                <Code>flushSync(() =&gt; setX(1))</Code> forces a synchronous render so the DOM is updated on the next
                line (for scrolling or measuring). It gives up batching, so use it only where you must read the DOM
                straight away.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="A value, then two updaters: what is the second render?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The queue holds: set 5, x => x + 1, x => x * 2. React walks it in order: 5, then 6, then 12. All three were batched, so there is exactly one extra render."
              />
              <Quiz
                question="Inside a timeout: one render or two?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Since React 18, batching is automatic everywhere, not just in React event handlers. Both setters run inside the timer callback, the callback finishes (logging first), and then App renders once with a = 1 and b = 1."
              />
              <Quiz
                question="What does the handler see, now and later?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="n is a constant of the render that created onClick, so it is 0 right after setN, and still 0 when the timer fires 100 ms later, even though App has rendered with n = 1 by then. The timer closed over the old snapshot."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
