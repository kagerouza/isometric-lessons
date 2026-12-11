import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ContextPropagationLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="App.jsx"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'rendering now' },
          { swatch: 'bg-macro', label: 'rendered this pass' },
          { swatch: 'bg-micro', label: 'skipped, result reused' },
          { swatch: 'bg-webapi', label: 'update queued / value changed' },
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
              A <Term>provider</Term> is a component that holds a value for one context. A <Term>consumer</Term> is any
              component below it that calls <Code>useContext</Code> (or <Code>use</Code>) for that context. Reading
              subscribes the consumer to the nearest provider above it, however many components sit in between.
            </p>
            <p>When the provider renders with a value, React checks it against the previous one:</p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Same value (Object.is)">
                nothing to propagate. Consumers render only if something else makes them.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="New value">
                React walks the subtree, finds every component that reads this context and schedules it to render,
                even under a <Code>memo</Code> component that bailed out.
              </KeyItem>
            </KeyList>
            <p>
              So context does not travel through props. It is a side channel from the provider straight to its
              readers, and <Code>memo</Code>, which only compares props, cannot block it.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'A consumer reads the nearest provider of that exact context above it, or the createContext default if there is none.',
                'A provider value change re-renders every consumer of that context below it, and nothing else on its own.',
                'memo between the provider and a consumer does not stop the consumer; it only stops components that did not read the context.',
                'The comparison is Object.is on the value. An object created during render is a new value every time.',
                'Components only re-render for contexts they read. Splitting one big context into several narrows who updates.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="An inline object value re-renders every consumer">
                <Code>{'<Ctx value={{ user, setUser }}>'}</Code> builds a new object whenever the provider's owner
                renders, so every consumer renders too, even memoized ones. Wrap the object in <Code>useMemo</Code>,
                or pass a primitive.
              </Trap>
              <Trap title="One big context makes everyone a subscriber">
                If theme, user and cart live in one object, a component that needs only the theme re-renders when the
                cart changes. Split them: one context per thing that changes on its own schedule, or separate the
                state from its setters.
              </Trap>
              <Trap title="A consumer above its provider gets the default">
                useContext looks up, never down or sideways. A component rendered outside the provider, or above it in
                the same component, gets the <Code>createContext</Code> default and never sees updates.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="An inline object value: how many times does Name render?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Each App render creates a new { user: 'Ada' } object. Object.is sees a different value, so React re-renders every consumer, and memo cannot help because context is not a prop. Mount plus two clicks: three renders."
              />
              <Quiz
                question="Inside and outside the provider: what is logged?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The inner Show reads the nearest Lang provider. The outer one has no provider above it, so it gets the default 'en'. It still re-renders on the click, but only because its parent App rendered, and it still reads 'en'."
              />
              <Quiz
                question="The value is memoized: how many times does Name render?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="useMemo returns the same object while user stays 'Ada', so the provider value passes Object.is. Name is memoized with no props and the context did not change: neither path makes it render after mount."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
