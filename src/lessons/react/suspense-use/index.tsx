import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function SuspenseUseLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="App.jsx"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'rendering now' },
          { swatch: 'bg-macro', label: 'rendered' },
          { swatch: 'bg-webapi', label: 'suspended / pending' },
          { swatch: 'bg-micro', label: 'resolved' },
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
              <Code>use(promise)</Code> lets a component read a value that is not there yet. If the promise has
              resolved, <Code>use</Code> returns its value like a normal function call. If it is still pending, the
              component <Term>suspends</Term>: <Code>use</Code> throws, the render of that component stops, and React
              looks for help further up the tree.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Suspend">
                the component cannot finish. React remembers the promise and attaches a <Code>.then</Code> to it.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Nearest boundary">
                React walks up to the closest <Code>{'<Suspense>'}</Code> and renders its <Code>fallback</Code> in place
                of all of that boundary's children.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Resolve and retry">
                when the promise settles, React renders the boundary's children again. This time <Code>use</Code>{' '}
                returns the value and the real content replaces the fallback.
              </KeyItem>
            </KeyList>
            <p>
              A retry is a fresh call of your component from the top, not a resume from line 21. That is why the promise
              has to be the same object on every call: React recognises it and reads the result it stored.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'use(promise) returns the value of a resolved promise and suspends on a pending one. A rejected promise throws to the nearest error boundary.',
                'A suspended component is caught by the closest Suspense above it. Everything inside that boundary is replaced by its fallback, siblings included.',
                'Nested boundaries split the page: the inner one catches what is inside it, so the outer content can appear first.',
                'When the promise resolves, React retries from the waiting boundary. Components above it do not render again.',
                'In React 19, after showing a fallback React pre-warms the suspended subtree in the background so siblings can start their own requests early.',
                'Unlike other hooks, use can be called inside if and loops. It still has to be called during render.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Creating the promise during render">
                <Code>use(fetchUser())</Code> builds a new promise on every call. Each retry gets a new pending promise,
                suspends again, and the fallback never goes away. Create the promise outside render: in a loader, in a
                cache, in a parent Server Component, or in a library that caches by key.
              </Trap>
              <Trap title="An already-resolved promise still suspends once">
                A plain promise does not expose its state synchronously. The first time React sees it, it has to wait a
                tick, so the fallback can flash. Libraries avoid this by caching the value and the promise together.
              </Trap>
              <Trap title="One boundary for the whole page">
                A single top-level Suspense hides everything until the slowest promise is done. Put boundaries around the
                parts that load independently, so fast content is not held back by slow content.
              </Trap>
              <Trap title="Fallbacks are throttled">
                React holds a newly shown fallback on screen for a short moment (about 300 ms) before revealing content, so
                quick promises do not cause flicker. In the sample the delays are long enough that this never shows.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="A promise made inside render: what happens?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Each call to fetchName() creates a new pending promise. Name suspends, React waits for that promise, retries, and the retry creates yet another one. It never sees a resolved promise, so the fallback stays forever."
              />
              <Quiz
                question="Nested boundaries: which fallback shows?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Comments suspends inside the inner boundary, which is the nearest one, so only the inner fallback renders. The outer boundary's children, including Header, commit normally. (Comments also logs once more during React 19's pre-warm pass and again when the promise resolves.)"
              />
              <Quiz
                question="An already-resolved promise: does the fallback render?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="React cannot read a native promise's state synchronously. On the first render use() attaches a .then and suspends, so the fallback renders. A tick later the promise reports 'Ada' and React renders Name again."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
