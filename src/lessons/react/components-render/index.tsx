import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ComponentsRenderLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="App.jsx"
        steps={steps}
        legend={[
          { swatch: 'bg-muted', label: 'element object' },
          { swatch: 'bg-stack', label: 'being called now' },
          { swatch: 'bg-macro', label: 'called this pass' },
          { swatch: 'bg-webapi', label: 'state update queued' },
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
              Three words get mixed up all the time. Keep them apart and most of React stops being mysterious.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Component">
                a plain function that takes props and returns a description of some UI. You write it; React calls it.
              </KeyItem>
              <KeyItem swatch="bg-muted" name="Element">
                what JSX evaluates to: a small frozen object like <Code>{'{ type: Greeting, props: { name: "Ada" } }'}</Code>
                . The <Code>type</Code> is either a string (<Code>'h1'</Code>, a host tag) or your component function.
                Creating one does not call anything.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Render">
                React calling a component function to get its elements, then walking into the elements it returned and
                calling those components too, until only host tags are left.
              </KeyItem>
            </KeyList>
            <p>
              A <Term>re-render</Term> is not a different mechanism. It is the same call again, with the current props
              and state, producing a brand-new tree of objects. React then compares that tree with the previous one and
              changes the DOM only where they differ. That last part is the commit, and it is a separate phase.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                <>
                  JSX is sugar for a function call: <Code>{'<Greeting name="Ada" />'}</Code> becomes{' '}
                  <Code>{"jsx(Greeting, { name: 'Ada' })"}</Code>, which returns an object.
                </>,
                'Writing <Greeting /> never runs Greeting. React decides when, and whether, to call it.',
                'Every render calls your function from the top and builds new element objects. Old ones are discarded, not patched.',
                'Each place a component appears in the tree is its own instance with its own state, even if the function is the same.',
                'Rendering produces a description; committing changes the DOM. The DOM only sees host tags, never your components.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Calling a component like a function">
                <Code>{'{Badge()}'}</Code> runs Badge right now, inside the parent's render. React never sees a Badge
                element, so any hooks inside it belong to the parent, and it can't be skipped, keyed or given its own
                state. Always write <Code>{'<Badge />'}</Code>.
              </Trap>
              <Trap title="Defining a component inside another">
                A <Code>function Row()</Code> declared inside <Code>App</Code> is a new function on every App render. The
                element's <Code>type</Code> changes, so React throws away Row's DOM and state each time. Declare components
                at module level.
              </Trap>
              <Trap title="Side effects in the render body">
                Because a render is just a call, React may call your component more often than you expect. In
                development, <Term>StrictMode</Term> (dev-only) deliberately calls each component twice to surface this.
                Keep the body pure; put side effects in event handlers or effects.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Two elements, one rendered: how many times does Hi run?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Creating a and b only builds two objects. App returns a tree that contains a, so React calls Hi for that one. b is never placed in the tree, so it is simply garbage collected."
              />
              <Quiz
                question="One function, two instances: what renders on the click?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The two <Counter> elements sit at different positions, so React keeps a separate state for each. Clicking #a updates only that instance, and React renders from it down. App and Counter b are not called."
              />
              <Quiz
                question="Calling versus JSX: in what order are the logs?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Badge() is an ordinary function call, so it runs immediately, between App start and App end. <Badge /> only creates an element; React calls Badge later, after App has returned."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
