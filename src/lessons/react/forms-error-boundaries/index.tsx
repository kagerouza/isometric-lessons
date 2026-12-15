import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function FormsErrorBoundariesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="Form.jsx"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'running / being typed in' },
          { swatch: 'bg-macro', label: 'value held in React state' },
          { swatch: 'bg-neutral', label: 'value lives in the DOM' },
          { swatch: 'bg-webapi', label: 'warning or uncaught error' },
          { swatch: 'bg-micro', label: 'caught by the boundary' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'render that threw' },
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
              Two questions decide how a form and its failures behave: <em>where does the value live</em>, and{' '}
              <em>is React on the stack when the error is thrown</em>.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Controlled input">
                <Code>value</Code> + <Code>onChange</Code>. The value lives in state; every keystroke is a render, and React
                writes the state back into the input. You can validate, format or reset it at any time.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Uncontrolled input">
                <Code>defaultValue</Code> sets the starting text and React lets go. The value lives in the DOM; read it when
                you need it, through a <Term>ref</Term> or <Code>new FormData(form)</Code> on submit. No render per keystroke.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="value without onChange">
                React owns the value but nothing can change it, so the field is effectively read-only and React warns. Add{' '}
                <Code>onChange</Code>, switch to <Code>defaultValue</Code>, or say <Code>readOnly</Code>.
              </KeyItem>
            </KeyList>
            <p>
              An <Term>error boundary</Term> is a class component with <Code>static getDerivedStateFromError</Code> (and
              optionally <Code>componentDidCatch</Code> for logging). React catches what is thrown while it renders the
              children, runs their lifecycle methods or effects, and hands it to the nearest boundary above, which renders a
              fallback in their place. There is no hook for this yet; libraries such as <Code>react-error-boundary</Code>{' '}
              wrap the class for you.
            </p>
          </Section>

          <Section title="What a boundary does not catch">
            <p>
              Event handlers, timers, promise callbacks and anything else that runs after React has finished rendering.
              When they throw, React is not on the stack, so the error goes where any JavaScript error goes: the
              browser's <Code>window</Code> <Code>error</Code> event (or <Code>unhandledrejection</Code> for promises) and
              the console. The UI does not change, which often looks like "the button does nothing".
            </p>
            <p>
              In the sample, jsdom reports the click error to <Code>window</Code> the way a browser does. The timer runs
              in Node, so the hidden driver forwards its uncaught exception to <Code>window</Code> as an{' '}
              <Code>ErrorEvent</Code>, which is what a browser would do with it; the third quiz forwards its unhandled promise rejection the same way. To show a fallback for such an error,
              catch it and put it in state (<Code>setError(e)</Code>, then render or throw based on it).
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Pick one owner per field: state (value + onChange) or the DOM (defaultValue + ref or FormData). Do not switch a field between the two.',
                'A value prop with no onChange is a read-only field. React warns when it mounts.',
                'Error boundaries catch errors thrown while rendering, in lifecycle methods and in effects of the components below them.',
                'They do not catch errors in event handlers, timers, async code, or in the boundary itself.',
                'When a boundary catches, React unmounts everything below it. State and typed input in that subtree are gone.',
                'Place boundaries around independent parts of the page so one broken widget does not blank the rest.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="React retries a failed render once">
                The log shows render '' and the fallback twice. After a render error React throws the attempt away and
                renders once more from scratch before it gives up; a render with side effects would run them twice.
              </Trap>
              <Trap title="undefined to a value switches the field to uncontrolled">
                <Code>value={'{user.name}'}</Code> while <Code>user.name</Code> is still undefined makes an uncontrolled
                input; when the name arrives React warns that it switched. Start from <Code>''</Code>.
              </Trap>
              <Trap title="An async handler fails silently">
                <Code>await</Code> in an <Code>onClick</Code> that rejects becomes an unhandled rejection. The boundary
                above never hears of it. Wrap the await in try/catch and render the error from state.
              </Trap>
              <Trap title="Development shows more than production">
                The warning and React's "The above error occurred…" log are from the development build. Production still
                catches and renders the fallback, but logs much less: report errors yourself from{' '}
                <Code>componentDidCatch</Code> or the root's <Code>onCaughtError</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="onChange that does not set state: what gets logged?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Typing fires onChange with the text the user typed, so 'change Adam' is logged. But value='Ada' never changes, so React writes 'Ada' back into the input after the event. Reading the DOM afterwards gives 'Ada'. With onChange present, React does not warn."
              />
              <Quiz
                question="An effect throws under a boundary: what gets logged?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Effects run as part of React's work on the tree, so a throw there is caught like a render error. Chart renders and commits, its effect throws, and the nearest boundary switches to its fallback, unmounting Chart."
              />
              <Quiz
                question="A pull request wraps Profile in a boundary to 'handle failed saves'. Would you approve this?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. The rejection happens in an async event handler, long after rendering. React is not on the stack, so the boundary never sees it: there is no fallback, msg never changes, and the error ends up as an unhandled rejection. Catch it in save and store it in state, then show it or throw it during render."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
