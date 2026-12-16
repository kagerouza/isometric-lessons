import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function LifecycleAndCleanupLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="lifecycle-and-cleanup.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'mounted, a listener at rest' },
          { swatch: 'bg-micro', label: 'cleaned up, the fix' },
          { swatch: 'bg-webapi', label: 'leaked, running for nothing' },
          { swatch: 'bg-neutral', label: 'unmounted, gone' },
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
              A component instance is created, runs <Code>setup</Code>, renders, is inserted into the DOM (
              <Term>mounted</Term>), rerenders as its data changes (<Term>updated</Term>), and is finally removed (
              <Term>unmounted</Term>). Lifecycle hooks register callbacks for those moments. On unmount Vue cleans up
              everything Vue made: the DOM, the render effect, watchers and computeds created in setup. It cannot clean
              up what you started yourself outside Vue. React’s useEffect cleanup is the same contract; in Vue the start
              and the cleanup are two separate hooks.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Inside out">
                children mount before their parent, so a parent’s <Code>onMounted</Code> sees a complete subtree.
                Unmounting starts at the parent (<Code>onBeforeUnmount</Code>) and finishes with it (
                <Code>onUnmounted</Code>) after its children are gone.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Vue cleans up its own">
                the DOM, the component’s render effect, and every watch, watchEffect and computed created during setup
                stop on unmount.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="You clean up yours">
                window and document listeners, setInterval, setTimeout, WebSockets, observers and third-party widgets
                keep running and keep the instance in memory until you undo them.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="KeepAlive deactivates">
                a component kept alive is not unmounted when hidden: <Code>onDeactivated</Code> runs, its state stays,
                and <Code>onActivated</Code> runs when it comes back.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Start side effects in onMounted and undo each one in onUnmounted, with the same function reference you added.',
                'Keep the handler in a const so add and remove get the same function; an inline arrow in remove removes nothing.',
                'Touch the DOM in onMounted, not in setup: before mount there is no element yet.',
                'Inside KeepAlive, pause polling and listeners in onDeactivated and resume them in onActivated.',
                'Wrap a start-and-stop pair in a composable (useEventListener, useInterval) so the cleanup can’t be forgotten.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A new arrow in removeEventListener">
                <Code>removeEventListener('keydown', (e) =&gt; …)</Code> is given a brand-new function that was never
                added, so it does nothing. The original listener stays.
              </Trap>
              <Trap title="It only shows after navigating">
                A leak is invisible on a page you load once. It appears in a single-page app after the user opens and
                leaves a view a few times: handlers multiply, and each holds its old instance.
              </Trap>
              <Trap title="Hooks after an await">
                <Code>onMounted</Code> must be called while setup runs. Inside a callback or a timer, or after an{' '}
                <Code>await</Code> in a plain <Code>setup()</Code>, there is no current instance and Vue warns that the hook
                can’t be registered. <Code>{'<script setup>'}</Code> restores the instance after a top-level await for you.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real Vue 3.5 in Node, with jsdom’s window; the sample dispatches the resize events
                itself, so there is no real browser window. Quizzes leave out the <Code>import</Code> line in main.js;
                components keep theirs.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this cleanup? Escape is pressed, the search unmounts, Escape is pressed again. What prints?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. onUnmounted passes a new arrow function to removeEventListener, which was never added, so the original stays and close prints after unmount. Keep the handler in a const, add it in onMounted and remove that same const."
              />
              <Quiz
                filename="predict.js"
                question="A parent with one child is mounted, then the whole app is unmounted. In what order do the hooks run?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Mounting finishes inside out: the child first. Unmounting starts at the parent with onBeforeUnmount, unmounts the child, and ends with the parent’s onUnmounted."
              />
              <Quiz
                filename="predict.js"
                question="The tab is inside KeepAlive. Text is typed, the tab is hidden and shown again. What prints?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="KeepAlive caches the instance instead of unmounting it: deactivated, then activated again, and unmounted never runs. The input’s text survives because it is the same instance and the same DOM."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
