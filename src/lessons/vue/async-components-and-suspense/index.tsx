import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function AsyncComponentsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="async-components-and-suspense.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'waiting, pending' },
          { swatch: 'bg-micro', label: 'resolved, shown' },
          { swatch: 'bg-webapi', label: 'a placeholder standing in' },
          { swatch: 'bg-neutral', label: 'not loaded yet' },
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
              Two things can make a component wait. <Code>defineAsyncComponent(loader)</Code> wraps a component whose
              code isn’t loaded yet: the wrapper calls the loader on first render and caches what it returns. An{' '}
              <Code>async setup()</Code> returns a promise instead of render state. <Term>Suspense</Term> is the boundary
              that waits for both: it renders its default slot off screen, counts every unresolved piece inside it, shows{' '}
              <Code>#fallback</Code> meanwhile, and swaps the whole tree in once the count reaches zero. React’s{' '}
              <Code>Suspense</Code> plays the same role; in Vue it is still marked experimental.
            </p>
            <KeyList>
              <KeyItem swatch="bg-neutral" name="Lazy">
                the loader runs when the component first renders, once; every later instance reuses the result.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="All or nothing">
                Suspense waits for every async piece in its slot, then shows them together.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Fallback">
                stands in until then. Without Suspense an async component shows its own loadingComponent, or nothing.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Errors">
                a rejected setup or loader is an error like any other: catch it with <Code>onErrorCaptured</Code> above
                the boundary, or the user gets an empty spot.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Split heavy, rarely shown components with defineAsyncComponent(() => import(...)); keep small ones in the main bundle.',
                'Put every component with async setup() under a Suspense, and give the Suspense a #fallback.',
                'Handle failures: an errorComponent and timeout on the async component, or onErrorCaptured in a parent that renders an error state.',
                'Place Suspense where waiting makes sense to the user: one per panel, not one around the whole app.',
                'Treat Suspense as experimental: it prints a notice in development and its API may change.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Async setup without Suspense">
                Vue warns that no Suspense boundary was found and renders an empty comment where the component should be.
                Nothing on the page tells the user.
              </Trap>
              <Trap title="A failed load stays failed">
                If the loader rejects (a chunk that 404s after a deploy), that instance stays on its errorComponent, or
                empty. Only the next mount calls the loader again. Use <Code>onError(err, retry, fail)</Code> in the
                options to retry in place.
              </Trap>
              <Trap title="Hooks after await">
                In an <Code>async setup()</Code>, register hooks and watchers before the first <Code>await</Code>. Only{' '}
                <Code>{'<script setup>'}</Code> restores the current component after an await: its compiler wraps each
                one.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real Vue 3.5 in Node, jsdom as the page. Vue’s one-time notice that Suspense is
                experimental is left out of the console here. The loader’s promise is resolved by hand to stand in for <Code>import()</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this? The user API answers 503. What does the page show?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The rejected await makes setup throw. Nothing catches it, so Vue logs it and the slot renders an empty comment: the spinner goes away and the user gets a blank space. Catch it with onErrorCaptured and render an error state."
              />
              <Quiz
                filename="predict.js"
                question="Three MapView components share one async definition. What prints, and how often does the loader run?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Without Suspense and without a loadingComponent, each wrapper renders an empty comment while loading. The loader runs once; the other two wait on the same promise. Then all three render the loaded component."
              />
              <Quiz
                filename="predict.js"
                question="Feed’s setup throws after an await. The parent has onErrorCaptured. What does the page show?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The error travels up to the parent’s onErrorCaptured, which stores the message and returns false to stop it there. err is now set, so the v-if swaps the Suspense for the error message."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
