import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function NoEffectNeededLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="App.jsx"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'rendering now / DOM written' },
          { swatch: 'bg-macro', label: 'rendered this pass' },
          { swatch: 'bg-webapi', label: 'effect queued an update' },
          { swatch: 'bg-neutral', label: 'idle' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'screen shows a wrong value' },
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
              An effect runs <em>after</em> React has committed a render. If the effect only computes something from props
              or state and puts it in state, the render it follows was built with the old value, and the user may see that
              frame. Then the <Code>setState</Code> asks for another render to fix it. You pay for an extra render and get a
              wrong frame in between.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Derived state in an effect">
                Total copies a sum into state. Every change of items costs two renders, and the first one shows the old sum.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Derived value in render">
                Sum computes <Code>items.reduce(…)</Code> while rendering. One render, always right. If it is expensive, wrap
                it in <Code>useMemo</Code>, still in render.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Resetting with a key">
                a component's state belongs to its place in the tree. Give it a different <Term>key</Term> and React treats
                it as a new component: the old state is thrown away and the new one starts from its initial value.
              </KeyItem>
            </KeyList>
            <p>
              The log counts renders with a module counter. Over two prop changes the effect versions rendered 4 and 3
              times; the render and key versions twice each.
            </p>
          </Section>

          <Section title="When you do need an effect">
            <p>
              Effects are for synchronising with something <em>outside</em> React: a subscription, a timer, a socket, a DOM
              API, a fetch (with a cleanup, see{' '}
              <LessonLink course="react" slug="fetch-races">
                Fetch races in effects
              </LessonLink>
              ). If the code only reads props and state and writes state, it belongs in render. If it happens because the
              user did something (clicked buy, submitted a form), it belongs in that event handler.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'If a value can be computed from props or state, compute it during render. Do not store it.',
                'An effect that only calls setState with something derived costs an extra render and shows one stale frame.',
                'To reset all of a component\'s state when an id changes, give it key={id}. To adjust one piece, store the previous prop and compare during render.',
                'Logic caused by a user action goes in the event handler, not in an effect that watches the state the handler set.',
                'Chains of effects that set state that triggers more effects render once per link. Compute the whole next state in one place.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="useEffect + setState looks harmless in tests">
                Tests usually check the final DOM, which is right in the end. The extra render and the wrong frame only show
                up as flicker and as slow typing when the derived work is heavy.
              </Trap>
              <Trap title="A key resets the whole subtree">
                Every child under the keyed component remounts too, and their effects run again. Use a key when a new
                identity really means a fresh start (another user's profile, another chat), not to fix one field.
              </Trap>
              <Trap title="Same value, no extra render">
                On mount Draft's effect sets the value it already has, so React bails out. The cost appears only when the
                prop really changes, which is exactly when the user is looking.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="A chain of effects: what gets logged after one click?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The click sets card and renders once. The card effect then sets gold, which renders again; the gold effect then sets round, which renders a third time. Computing gold and round in the click handler would make it one render."
              />
              <Quiz
                question="Switching tabs with a key: what gets logged?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Each key is a different component. Going to b unmounts the a counter and mounts a new one, so init runs again. Going back to a mounts yet another counter: the 1 from before is gone, because state lives with the component instance, not with the key string."
              />
              <Quiz
                question="A pull request keeps fullName in sync with useEffect. Would you approve this?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. Every prop change costs two renders, and the first one shows the old name: an empty heading on mount, Ada Lovelace for a moment after the props say Grace Hopper. const full = first + ' ' + last; in render gives two renders total and never a wrong frame."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
