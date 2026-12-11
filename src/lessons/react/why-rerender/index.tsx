import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function WhyRerenderLesson() {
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
          { swatch: 'bg-micro', label: 'skipped by memo' },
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
              A <Term>re-render</Term> is React calling your component function again to get a fresh description of the
              UI. It is cheap compared with touching the DOM, and it happens for exactly three reasons:
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Its state changed">
                a <Code>setState</Code> on this component with a value that is not <Code>Object.is</Code>-equal to the old
                one.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Its parent rendered">
                by default, rendering a component renders every component it returns, whether their props changed or not.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="A context it reads changed">
                the nearest provider got a new <Code>value</Code>.
              </KeyItem>
            </KeyList>
            <p>
              "Its props changed" is not on the list. Props only change because the parent rendered, and the parent
              rendering is already enough.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'setState schedules a render of that component. The render starts there and flows down, never up.',
                'A rendering component renders all the children it returns, unless a child is memoized and its props are equal.',
                'memo compares each prop with Object.is. Same primitives and same object references pass; new objects fail.',
                'Rendering is not committing. React writes to the DOM only where the new output differs from the old.',
                'Setting state to the value it already has lets React bail out without rendering the children.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="New objects and functions defeat memo">
                <Code>{'style={{ color: \'red\' }}'}</Code> and <Code>{'onClick={() => …}'}</Code> create a new value on
                every render, so a memoized child sees a changed prop every time. Keep them stable with{' '}
                <Code>useMemo</Code> / <Code>useCallback</Code>, or let the React Compiler do it.
              </Trap>
              <Trap title="Children passed in are not re-rendered by the wrapper">
                Elements passed as <Code>children</Code> were created by the parent above. When the wrapper's own state
                changes, it renders, but the children element is the same object, so React skips it. Moving state down into
                a small wrapper is often better than memo.
              </Trap>
              <Trap title="Memoizing everything is not free">
                memo compares props on every parent render, and useMemo stores values. Find the slow component with the
                React DevTools Profiler first, then fix that one.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Children as props: what renders on the click?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The click updates Layout's state, so Layout renders. Its children prop is the <Heavy /> element App created earlier: the same object as last time, so React skips Heavy. App is above the update and never re-runs."
              />
              <Quiz
                question="memo with an inline object: how many times does Chart render?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Every App render creates a new { color: 'red' } object. Object.is sees a different reference each time, so memo never matches: Chart renders on mount and on both clicks."
              />
              <Quiz
                question="Setting the same value: what gets logged?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="setN(0) passes the value n already has. React compares with Object.is, sees no change and bails out without rendering. In some cases React calls the component once more before bailing out, but it never renders the children or touches the DOM."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
