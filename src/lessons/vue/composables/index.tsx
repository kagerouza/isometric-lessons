import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ComposablesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="composables.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'state at rest' },
          { swatch: 'bg-micro', label: 'updated as it should, cleaned up' },
          { swatch: 'bg-webapi', label: 'changed by someone else, outlived its app' },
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
              A <Term>composable</Term> is just a function you call in <Code>setup</Code>. Vue gives it nothing special:
              whether two components share state depends only on <em>where</em> the <Code>ref</Code> is created. Inside the
              function, every call makes a new one. Outside it, at module level, the file makes one when it loads and every
              caller gets that same ref. Lifecycle hooks called inside it attach to whichever component is running{' '}
              <Code>setup</Code> at that moment. It is closer to a React custom hook than it looks, minus the rules about
              call order: <Code>setup</Code> runs once, not on every render.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Inside the function">
                one ref per call, so one per component. This is the default you want.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Outside the function">
                one ref for the whole page, shared by every caller and kept after the app unmounts. Useful on purpose,
                a bug by accident, and a data leak on a server.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Hooks follow the caller">
                <Code>onMounted</Code>, <Code>onUnmounted</Code> and <Code>watch</Code> inside a composable belong to
                the component that called it, and stop with it.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Return refs">
                return the refs themselves. <Code>x.value</Code> or a spread hands back a number that never changes.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Create per-component state inside the composable function, never next to it at module level.',
                'If state really should be shared, say so in the name and the docs, or use a Pinia store (next lesson), which is also safe on a server.',
                'Call composables in setup before any await, so their hooks and watchers know which component they belong to.',
                'Return refs (or toRefs of a reactive object), not .value and not a spread.',
                'Accept refs or getters as arguments and read them with toValue() inside a watcher, so the composable follows changes.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="State that survives">
                Module-level refs keep their value across mounts, across tests in one file, and across requests on a
                server. A test that passes alone and fails after another test is often this.
              </Trap>
              <Trap title="Hooks after await">
                <Code>onUnmounted</Code> called after an <Code>await</Code> in a plain <Code>setup()</Code> finds no
                current component: Vue warns and the hook never runs. <Code>{'<script setup>'}</Code> restores the component
                after each await, but code you share is often called from both.
              </Trap>
              <Trap title="Called outside setup">
                A composable called from an event handler or a plain module runs fine but has no component, so its
                hooks warn and its watchers never stop.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real Vue 3.5 in Node, with jsdom as the page. <Code>click()</Code> is the checker’s
                helper: it clicks and waits a tick, because Vue batches renders. Quizzes leave out the{' '}
                <Code>import</Code> line.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this composable? Two cards call it with different ids. What do they show?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. user is made once, at module level, so both calls write and return the same ref. The second call overwrites the first: both cards show user 2. Move const user = ref(null) inside useUser."
              />
              <Quiz
                filename="predict.js"
                question="useMouse returns x and move. What does x hold after move(42)?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="x: x.value returns the number 0, not the ref. move changes the ref, but the caller only has the copy. Return x itself and read x.value (a template unwraps it for you)."
              />
              <Quiz
                filename="predict.js"
                question="useSettings creates its state on the first call only. What prints?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The first call stores the reactive object in the module, the second returns the same one. header and footer are the same object, so footer sees dark. A deliberate singleton like this is fine in the browser; on a server it is shared by every request."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
