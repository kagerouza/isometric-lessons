import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RefsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="App.jsx"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'running / in use' },
          { swatch: 'bg-macro', label: 'rendered / state' },
          { swatch: 'bg-micro', label: 'same box reused' },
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
              <Code>useRef(initial)</Code> gives you a <Term>box</Term>: a plain object <Code>{'{ current: initial }'}</Code>{' '}
              that React creates on the first render, stores on the fiber, and hands back unchanged on every render after
              that. React never looks inside it.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="State">
                React owns the value. Setting it schedules a render, and each render sees its own snapshot.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="A ref">
                you own the value. Writing <Code>ref.current</Code> is an ordinary property assignment: nothing renders, and
                every render and closure sees the same, latest contents.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="A DOM ref">
                pass the box as <Code>ref={'{box}'}</Code> and React fills it during commit with the real node, and sets it
                back to <Code>null</Code> when the node is removed.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'useRef returns the same object on every render. Its argument is only used the first time.',
                'Changing ref.current never causes a render. If the screen should show the value, it belongs in state.',
                'DOM refs are null during the first render. React sets them in the commit, before layout effects run.',
                'Read and write refs in event handlers and effects, not while rendering. Render must be pure; a ref read there may be out of date or, for DOM refs, empty.',
                'When the element unmounts, React sets its ref back to null.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Expecting the screen to update">
                <Code>{'<p>{ref.current}</p>'}</Code> shows whatever the box held at the last render. It changes on screen
                only when something else renders, as the first quiz shows.
              </Trap>
              <Trap title="Reading refs during render (this lesson does it on purpose)">
                The sample logs <Code>input.current</Code> in render to show that it is <Code>null</Code> there. In real
                code, React's lint rules and the React Compiler treat reading or writing <Code>ref.current</Code> during
                render as a bug. The one accepted case is lazy initialisation: <Code>if (ref.current === null)</Code>.
              </Trap>
              <Trap title="A ref on your own component (React 19)">
                In React 19 a function component receives <Code>ref</Code> as a normal prop, so{' '}
                <Code>{'function Field({ ref }) { return <input ref={ref} /> }'}</Code> works without{' '}
                <Code>forwardRef</Code>. Ref callbacks may also return a cleanup function.
              </Trap>
              <Trap title="A local variable is not a ref">
                <Code>let x = 0</Code> inside a component is created fresh by every render, so writes to it are lost.
                Module-level variables survive but are shared by every instance of the component.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Mutating a ref, then rendering: what is logged?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The three ref writes cause no renders, so nothing is logged for them. The refresh click changes state, App renders, and reads the box, which by then holds 3."
              />
              <Quiz
                question="A ref on a node that goes away: what does the effect see?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="After the first commit React has put the <p> into box.current. The toggle removes the <p>, and React clears the ref to null during that commit, before the effect runs."
              />
              <Quiz
                question="A ref versus a local variable: what is logged?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The ref is the same object each render, so the handler's increments accumulate. plain is a new variable in every render; the handler bumps the old render's copy, which no one reads again."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
