import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function PerformanceLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="performance.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'tracked data at rest' },
          { swatch: 'bg-micro', label: 'reran or rendered because it should' },
          { swatch: 'bg-webapi', label: 'a change nobody saw' },
          { swatch: 'bg-neutral', label: 'not wrapped, not tracked, skipped' },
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
              Vue’s cost is in two places: <Term>tracking</Term> (a proxy for every object you read, and a recorded
              dependency for every read) and <Term>rendering</Term> (every component or row whose dependencies changed
              renders again and gets diffed). Most apps never notice either. Large lists and big data do, and the tools
              each cut one of them: <Code>shallowRef</Code> and <Code>markRaw</Code> cut tracking, <Code>v-memo</Code>,{' '}
              <Code>v-once</Code> and smaller components cut rendering. Measure first: the Vue devtools’ performance
              timeline and the browser profiler (Debugging course) show which one you are paying.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Deep by default">
                <Code>reactive</Code> and <Code>ref</Code> wrap every nested object lazily, on read.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Opt out">
                <Code>shallowRef</Code> tracks only <Code>.value</Code>; <Code>markRaw</Code> keeps one object out
                for good.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Then you own the updates">
                changes inside a shallow or raw object are invisible: replace <Code>.value</Code> or call{' '}
                <Code>triggerRef</Code>.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Skip renders">
                <Code>v-memo</Code> reuses a subtree while its deps are equal; components rerender only for the props
                and state they read.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Keep large read-mostly data (API results, tables, chart points) in a shallowRef and replace it instead of mutating it.',
                'markRaw class instances, map and editor objects, and anything a library owns.',
                'In long lists, put each row in its own component or use v-memo with exactly the values that change a row’s output.',
                'Use computed for derived values, so they are cached instead of recalculated on every render.',
                'Virtualize lists of thousands of rows: rendering fewer rows beats rendering each one faster.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A v-memo that misses a dep">
                v-memo reuses the old output whenever its array is equal, even if something else the row shows changed.
                Leave a value out and that row goes stale without a warning.
              </Trap>
              <Trap title="Private fields and proxies">
                A class with <Code>#private</Code> fields throws <Code>TypeError</Code> when its getters run through a
                proxy, because <Code>this</Code> is the proxy. markRaw it.
              </Trap>
              <Trap title="Mutating shallow data">
                <Code>push</Code> on a shallowRef’s array changes the data and updates nothing. It looks fine until the
                next unrelated render shows it.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real Vue 3.5 in Node. It counts effect runs and row renders instead of timing them,
                because times change per machine and per run.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this speed-up? Two todos are pushed. What does the effect see?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. push changes the plain array inside the shallowRef, which Vue doesn’t track: the effect never reruns, so a list on screen would stay empty. Assign a new array (todos.value = [...todos.value, x]) or call triggerRef(todos)."
              />
              <Quiz
                filename="predict.js"
                question="The same list without v-memo: the selection moves from 1 to 3. How many renders in all?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Four on mount. Every row reads sel for its class, so the change rerenders the whole list and show() runs for all four rows again: eight. v-memo would make it six."
              />
              <Quiz
                filename="predict.js"
                question="Player keeps its time in a #private field. What happens with and without markRaw?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="a.player is a proxy, so the getter runs with this set to the proxy, which has no #time: TypeError. markRaw keeps the real instance in b, the getter runs on it and returns 0."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
