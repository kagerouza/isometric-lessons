import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function TransitionsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="Search.jsx"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'rendering now' },
          { swatch: 'bg-macro', label: 'rendered this pass' },
          { swatch: 'bg-micro', label: 'skipped by memo' },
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
              Every update gets a <Term>lane</Term>, a priority. React always renders the highest-priority lane that
              has work, and only renders updates from that lane in that pass. Two lanes matter here:
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Urgent">
                a setState from a click, a keystroke or other discrete event. Rendered synchronously, start to commit,
                without stopping. The user must see it now.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Transition">
                a setState inside <Code>startTransition</Code>. Rendered in slices: React yields to the browser every few
                milliseconds and, if urgent work has arrived, drops the half-built render and starts it again later with
                the latest state.
              </KeyItem>
            </KeyList>
            <p>
              A transition render works on a copy of the tree in memory, so nothing it does is visible until it
              commits. That is what makes throwing it away safe, and why the user never sees a half-updated list.{' '}
              <Code>isPending</Code> is true from the moment the transition is queued until it commits.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Only setState calls made synchronously inside the startTransition callback are marked as transitions.',
                'Urgent updates always render before pending transitions, even if they were queued later.',
                'An interrupted transition is restarted from the top with all pending transition updates, not resumed where it stopped.',
                'isPending turns true in an urgent render and false in the transition commit, so you can show a spinner without blocking input.',
                'A transition cannot drive a controlled input: the input value must come from urgent state, or typing lags.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Without memo the slow part renders in the urgent pass too">
                In the urgent render App re-renders, and so does every child it returns. If <Code>List</Code> were not
                wrapped in <Code>memo</Code>, it would render with the old query during the urgent pass, and every
                keystroke would pay for the slow list anyway. The transition only helps if the slow subtree can be
                skipped in the urgent render.
              </Trap>
              <Trap title="Code after an await or in a timer is not a transition">
                startTransition only marks updates made while its callback runs. A setState inside{' '}
                <Code>setTimeout</Code>, or after <Code>await</Code> in an async callback, happens later and is a normal
                update. Wrap that later setState in its own <Code>startTransition</Code>.
              </Trap>
              <Trap title="Interruption is about rendering, not about your code">
                React can only yield between components. One component that blocks for 200 ms blocks for 200 ms, transition
                or not. Split the work into many components (or move it off the main thread) so there are places to stop.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="isPending around a fast transition: what is logged?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="startTransition queues isPending = true as an urgent update, so App renders once with the old n and isPending true. Then the transition lane renders: n becomes 1 and isPending goes back to false in the same commit."
              />
              <Quiz
                question="Queued first, rendered second: what is logged?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="setB(1) is urgent and setA(1) is a transition. React renders the urgent lane first, so b changes while a is still 0, even though setA was called first. The transition renders next."
              />
              <Quiz
                question="A timer inside startTransition: what is logged?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The callback queues no update itself, it only starts a timer. So the transition finishes empty: isPending goes true, then false, with n still 0. Ten ms later setN(1) runs outside any transition, as a normal update."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
