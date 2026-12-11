import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function HooksListLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="App.jsx"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'running / created now' },
          { swatch: 'bg-macro', label: 'rendered' },
          { swatch: 'bg-micro', label: 'call matched its slot' },
          { swatch: 'bg-webapi', label: 'call hit the wrong slot' },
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
              A component's hooks are not stored by name. Each component instance has a <Term>fiber</Term>, and the
              fiber holds a linked list of <Term>hook slots</Term>. A render walks that list with a cursor: every hook
              call takes the next slot.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="On mount">
                each call appends a new slot and stores its initial data: a state value and update queue, a ref box, an
                effect, a memoized value.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="On update">
                each call reads the slot at its position. Initial arguments like <Code>useState('Ada')</Code> are
                ignored; the slot already has a value.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="If the order changes">
                calls read slots that belong to other hooks. Values move to the wrong variables, or React finds a slot
                of the wrong shape and throws.
              </KeyItem>
            </KeyList>
            <p>
              That is the whole reason for the Rules of Hooks: position is the only identity a hook has, so every render
              must make the same calls in the same order.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Call hooks at the top level of a component or custom hook, never inside if, loops, nested functions or after an early return.',
                'A custom hook is just more calls in the same list. Two useCounter() calls get two separate sets of slots.',
                'Branch on the value, not the call: run useState every time and decide afterwards what to do with it.',
                'Different hook kinds landing on each other trigger a development warning and usually an error. Same kinds swapping places do neither: the values just swap.',
                'Hook state belongs to the fiber, so it lives as long as the component stays mounted at that place with that key.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="An early return is a conditional hook">
                <Code>if (!user) return null</Code> above a <Code>useEffect</Code> means some renders call fewer hooks.
                React throws "Rendered fewer hooks than expected" or "Rendered more hooks than during the previous
                render". Move the return below every hook.
              </Trap>
              <Trap title="Silent swaps are worse than crashes">
                Two <Code>useState</Code> calls trading places raise no warning. The hook kinds match, so each variable
                quietly gets the other one's value. Lint with <Code>eslint-plugin-react-hooks</Code>; it catches this
                statically.
              </Trap>
              <Trap title="An error without a boundary blanks the page">
                In React 19 an uncaught render error unmounts the whole root (after one synchronous retry). Wrap risky
                parts of the tree in an error boundary so a bug in one widget does not take the page down.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="An early return before a hook: what happens on the click?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="On mount Badge returns early after one hook, so its list has one slot. With show = true it makes a second useState call and there is no slot for it. React warns about the order change, retries the render once, then throws and unmounts the root."
              />
              <Quiz
                question="Two useState calls swap places: what is logged?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Slot 0 holds 'A' and slot 1 holds 'B'. After the flip, the first call (meant for b) reads slot 0 and gets 'A'; the second (meant for a) gets 'B'. Both are useState, so React sees nothing wrong."
              />
              <Quiz
                question="One custom hook, called twice: do the counters share state?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Each useCounter() call runs its own useState, so App's list has two slots: slot 0 for a and slot 1 for b. Clicking a updates slot 0 only. A custom hook shares logic, never state."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
