import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ComputedCachingLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="computed-caching.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'a source or count at rest' },
          { swatch: 'bg-micro', label: 'cached, or recomputed because it should' },
          { swatch: 'bg-webapi', label: 'dirty, or work done again for nothing' },
          { swatch: 'bg-neutral', label: 'not run yet' },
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
              A <Code>computed</Code> is a getter with a cache and a <Term>dirty</Term> flag. It is an effect like the
              ones in the last lesson, with one difference: when a dependency changes it doesn’t rerun, it only marks
              itself dirty and tells its own readers. The getter runs when someone reads <Code>.value</Code> and the
              flag is set. React’s <Code>useMemo</Code> recomputes during the next render; a computed recomputes on the
              next read, wherever that read happens.
            </p>
            <KeyList>
              <KeyItem swatch="bg-neutral" name="Lazy">
                defining a computed runs nothing. One that nothing reads never runs at all.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Cached">
                any number of reads between changes cost one run. The template can use it five times.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Dirty, not rerun">
                ten changes in a row mark it dirty ten times and run it zero times; the next read runs it once.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Same value, no news">
                if a recomputed value is the same as the cached one (by <Code>Object.is</Code>), effects that read it
                don’t rerun.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Use computed for anything derived from state that a template or effect reads, instead of a method called in the template.',
                'Keep getters pure: no fetches, no writes to other state, no logging events. They may run later, once, or never.',
                'Don’t write to a computed. If you need a two-way value, give it a get and a set, and have set write to the source.',
                'Return a new value only when something changed: a getter that builds a fresh array every time can’t take the same-value shortcut.',
                'Need something to happen when data changes? That’s a watcher, the next lesson.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Side effects in a getter">
                Analytics, saving to storage or changing other refs inside a getter runs only when someone reads it, and
                only once per change. That makes the side effect depend on rendering, which is exactly what you can’t
                predict.
              </Trap>
              <Trap title="Methods in the template">
                <Code>{'{{ format(price) }}'}</Code> runs on every render of the component, for any reason: a keystroke in
                an unrelated input re-renders it and pays again. For cheap formatting that’s fine; for filtering a long
                list, use a computed.
              </Trap>
              <Trap title="Reading things Vue can’t track">
                <Code>{'computed(() => Date.now())'}</Code> or a getter reading <Code>localStorage</Code> caches the first
                value forever, because nothing reactive changes to mark it dirty.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real Vue 3.5 in Node; the component uses a runtime <Code>template</Code> string, and{' '}
                <Code>html()</Code> and <Code>tick()</Code> are the checker’s helpers (the page’s HTML and{' '}
                <Code>await nextTick()</Code>). Quizzes leave out the <Code>import</Code> line.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this analytics change? How many events are recorded?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Two changes only mark badge dirty, so nothing is recorded; then two reads cost one run, so one event. The count depends on when and how often something reads the badge, not on views. Record the event in a watcher or where the badge is shown."
              />
              <Quiz
                filename="predict.js"
                question="n changes four times. How many times does the effect that reads isBig run?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Once at the start and once when isBig turns true. n = 2 and n = 3 recompute isBig, but it is still false, so its readers aren’t told. n = 30 leaves it true."
              />
              <Quiz
                filename="predict.js"
                question="The code writes to a computed. What prints?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="A computed without a setter is read-only: Vue warns and ignores the write, so it still reads Hi Ana. Changing first marks it dirty, and the next read gives Hi Cem."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
