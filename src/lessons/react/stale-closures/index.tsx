import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function StaleClosuresLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="App.jsx"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'rendering / in use' },
          { swatch: 'bg-macro', label: 'latest / new' },
          { swatch: 'bg-micro', label: 'kept: effect skipped' },
          { swatch: 'bg-webapi', label: 'update queued' },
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
              A render is one call of your component. Like any function call it gets its own scope, and the{' '}
              <Code>count</Code> in that scope is a constant: React keeps the real state on the fiber and passes each call
              a <Term>snapshot</Term>. Every function created during that call, whether an effect, an event handler or a
              timer callback, is a <Term>closure</Term> over that one snapshot.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="The latest render">
                its closures see current values. Event handlers are recreated every render, so they almost always belong
                here.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="A kept effect">
                when the dependency array is unchanged, React keeps the old effect and whatever it started. Anything that
                effect created still reads the render it came from.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="A stale closure">
                a callback that outlives its render and then reads state or props. It is not broken JavaScript; it is
                reading an old snapshot exactly as written.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Inside one render, props and state never change. setCount schedules a new render; it does not touch the current count.',
                'An effect sees the values of the render whose commit ran it. If it is skipped, the previous run, and its closures, stay in place.',
                'Fix one: list every value the effect reads in its dependency array. It then re-runs, cleans up and re-creates with fresh values.',
                'Fix two: if you only need the previous state to compute the next, use setCount(c => c + 1). React passes the latest value, so the closure needs none.',
                'Fix three: for a long-lived callback that must read the latest value without restarting, store it in a ref updated after each commit and read ref.current.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Leaving a value out of the array to “run once”">
                <Code>[]</Code> is a promise that the effect reads nothing that changes. If it reads <Code>count</Code>,
                that promise is false. The <Code>react-hooks/exhaustive-deps</Code> lint rule catches exactly this.
              </Trap>
              <Trap title="Async work started by an old render">
                A <Code>setTimeout</Code>, a fetch <Code>.then</Code> or an <Code>await</Code> inside a handler resumes in
                the render that started it. Logging state there shows the old value, as in the second quiz.
              </Trap>
              <Trap title="Re-subscribing too often">
                Adding a value to the array is correct, but it restarts the interval on every change, which resets its
                timing. When that matters, prefer the functional update or a ref.
              </Trap>
              <Trap title="useEffectEvent (React 19.2+)">
                React 19.2 added <Code>useEffectEvent</Code> for exactly this: a function an effect can call that always
                sees the latest props and state, without being a dependency. It is the built-in version of the ref fix.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="The classic counter: what is on screen after three seconds?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The interval belongs to render #1, where count is 0. Every tick calls setCount(0 + 1). The first tick moves state to 1; the next ones set 1 again, which changes nothing. setCount(c => c + 1) would count up."
              />
              <Quiz
                question="A timeout started from a handler: which count does it log?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="report was the handler of the render where count was 0. The timeout's callback closes over that render, so three later renders cannot change what it reads, even though the button shows 3."
              />
              <Quiz
                question="The ref fix: what does the interval log?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="count inside the interval is render #1's 0. latest is the same ref object in every render, and the effect without an array writes the newest count into it after each commit, so latest.current is 2."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
