import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ActionStateLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="TodoForm.tsx"
        steps={steps}
        outputTitle="next"
        legend={[
          { swatch: 'bg-stack', label: 'optimistic / running now' },
          { swatch: 'bg-micro', label: 'confirmed / in the browser' },
          { swatch: 'bg-webapi', label: 'on the network' },
          { swatch: 'bg-neutral', label: 'idle' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'rolled back' },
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
              A Server Action call takes a round trip, and these two hooks decide what the user sees during it. Both
              hang off the same <Term>transition</Term>: it starts when the form calls the action and ends when the
              response has been applied. Everything optimistic lives only inside that window.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="useOptimistic">
                returns its input (here the <Code>todos</Code> prop) plus any guesses added during the transition. When
                the transition ends the guesses are dropped and you see whatever the prop is now, confirmed or not.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="useActionState">
                wraps the action so it receives the previous state, gives you a <Code>run</Code> function for{' '}
                <Code>{'<form action>'}</Code>, and stores whatever the server returned: the place for validation
                errors.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="isPending">
                true from the click until the response is applied. The old state stays on screen meanwhile.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Call the optimistic setter inside the action (or another transition); the guess shows in the same paint as isPending = true.',
                'When the transition ends, optimistic values are thrown away. If the action revalidated, the new prop already contains the real item; if not, the guess just disappears.',
                <>
                  Return expected errors as data (<Code>{'{ error }'}</Code>). The response then carries only that value,
                  and <Code>state</Code> shows it.
                </>,
                'state keeps its last value while the next action runs; it changes only when an action returns.',
                'React resets the form after every action it ran, whether the action succeeded or returned an error.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Throwing is not returning">
                In a production build a thrown error reaches the browser without its message, only a digest. With no{' '}
                <Code>error.tsx</Code>, the whole page became “This page couldn’t load”. Throw for bugs; return{' '}
                <Code>{'{ error }'}</Code> for anything the user can fix.
              </Trap>
              <Trap title="The rejected input is wiped">
                The automatic form reset clears what the user typed even when you return an error. Return the submitted
                value as well and use it as the input’s <Code>defaultValue</Code>; the third quiz shows it working.
              </Trap>
              <Trap title="Optimistic keys must survive the swap">
                The guess and the confirmed item are different array entries. Here each <Code>{'<li>'}</Code> is keyed by
                its text, and the guess’s text has “ (saving)” appended, so React mounts a new element when the real one
                arrives. Give guesses the id the server will use if the element holds state or animates.
              </Trap>
            </Traps>
            <p className="mt-6 text-muted">
              Times in the output are rounded from playwright runs: the guess painted about 30 ms after the click, the
              result 1010–1060 ms after.
            </p>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="An error, then a valid submit. Does the old error linger?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="useActionState only replaces state when an action returns. The recorded states: walk dog (saving), Adding… and Too short together, then walk dog with no error."
                filename="TodoForm.tsx"
              />
              <Quiz
                question="The action throws instead of returning. What does the user see?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The response is a 500. The client re-throws it during rendering, with production React omitting the message, and with no error.tsx the root boundary replaces the page. The optimistic item goes with everything else."
                filename="actions.ts"
              />
              <Quiz
                question="Return the text too and use it as defaultValue. What does the input hold?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The form still resets, but a reset sets each input back to its defaultValue, which now is the rejected text. The recorded state after the error: input ok, p Too short."
                filename="TodoForm.tsx"
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
