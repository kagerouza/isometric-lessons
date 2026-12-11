import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function EffectTimingLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="App.jsx"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'ran this pass' },
          { swatch: 'bg-micro', label: 'skipped: deps same' },
          { swatch: 'bg-webapi', label: 'update queued' },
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
              Every update goes through the same pipeline. Knowing which stage your code runs in tells you what it can see
              and what the user can see.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Render">
                React calls your component. It must be pure: no DOM, no subscriptions. Effects are only recorded here.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Commit">
                React applies the differences to the DOM. Then, still synchronously, it runs layout cleanups and{' '}
                <Code>useLayoutEffect</Code>.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Paint">
                The browser draws the new DOM. This is the first moment the user can see the change.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Passive effects">
                <Code>useEffect</Code> cleanups, then <Code>useEffect</Code> setups. Usually after paint, in a separate
                task; after a discrete event such as a click, React runs them right after the commit instead.
              </KeyItem>
            </KeyList>
            <p>
              The <Term>dependency array</Term> decides whether an effect takes part in a pass at all. React compares each
              entry with the previous render's using <Code>Object.is</Code>: no array means every commit, <Code>[]</Code>{' '}
              means only the first, <Code>[n]</Code> means whenever <Code>n</Code> changed.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Effects never run during render. The earliest any effect sees is the committed DOM.',
                'useLayoutEffect runs after DOM mutation and before paint. Use it to measure or adjust layout without a flicker.',
                'useEffect normally runs after paint. Do not rely on that order: for updates from clicks and key presses React may run it before the browser paints.',
                'Before an effect re-runs, React calls the cleanup from the previous run. Each cleanup sees the values from the render that created it.',
                'On unmount, React runs every remaining cleanup. An effect skipped by its dependency array keeps its old cleanup until it re-runs or unmounts.',
                'Within one component, effects of the same kind run in the order they are declared; all layout effects come before all passive effects.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Development runs mount effects twice (StrictMode only)">
                In development under <Code>{'<StrictMode>'}</Code>, React mounts, runs every effect, runs every cleanup,
                then runs the effects again. This is a dev-only check that your cleanup undoes your setup. Production runs
                each effect once, as in this lesson, which uses no StrictMode.
              </Trap>
              <Trap title="useLayoutEffect blocks the paint">
                Everything in a layout effect, and any state update it triggers, finishes before the user sees a frame.
                Keep it to measuring and small fixes; slow work there is slow work on screen.
              </Trap>
              <Trap title="Cleanup sees the old values, but the new DOM">
                A layout cleanup closes over the previous render's state, yet it runs after React has already written the
                new DOM. If you read the DOM in a cleanup, you get the new version.
              </Trap>
              <Trap title="Objects in the array re-run the effect every time">
                <Code>{'[{ id }]'}</Code> or a function created in render is a new value each time, so{' '}
                <Code>Object.is</Code> never matches. Depend on primitives, or move the object inside the effect.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Three dependency arrays: which effects run on the click?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="On mount every effect runs. The click changes b only. The effect with no array runs after every commit; [] never changes; [a] still holds [0], so it is skipped."
              />
              <Quiz
                question="Changing a dependency, then unmounting: what is logged?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="When id changes, React first runs the old cleanup (it closed over id 1), then the new effect with id 2. Hiding Timer unmounts it, which runs the last cleanup, holding id 2."
              />
              <Quiz
                question="Handler, render and both effect kinds: in what order?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="setN does not render on the spot: the handler finishes first. Then render, then the layout effect inside the commit, then the passive effect. Declaring useEffect above useLayoutEffect does not change that."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
