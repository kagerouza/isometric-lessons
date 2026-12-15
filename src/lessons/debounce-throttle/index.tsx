import { LessonPlayer } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { useLang } from '../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function DebounceThrottleLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="debounce-throttle.js"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'arriving / waiting now' },
          { swatch: 'bg-macro', label: 'timer or closed window' },
          { swatch: 'bg-micro', label: 'fn ran' },
          { swatch: 'bg-[#334155]', label: 'dropped' },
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
              Both wrap a function so a burst of events (keystrokes, scrolls, resizes) produces fewer calls. They differ
              in <Term>which</Term> calls survive. The sample replaces <Code>setTimeout</Code> with a fake clock: timers
              sit in a list and run only when <Code>advance()</Code> moves time forward, so every run prints the same
              thing. Real timers behave the same way, just in real milliseconds. Test suites do this with fake timers
              (<Code>jest.useFakeTimers()</Code>, <Code>vi.useFakeTimers()</Code>, <Code>node:test</Code>'s{' '}
              <Code>mock.timers</Code>).
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="debounce (trailing edge)">
                every call restarts one timer. fn runs once the events stop for <Code>ms</Code>, with the last
                arguments. Good for search-as-you-type and autosave.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="throttle (leading edge)">
                the first call runs and opens a window; calls inside it are dropped. Good for scroll and pointer
                handlers that must respond at once but not 100 times a second.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="edges">
                leading runs at the start of a burst, trailing at the end. A debounce can be leading, a throttle can add
                a trailing call; lodash's <Code>debounce</Code> and <Code>throttle</Code> take{' '}
                <Code>{'{ leading, trailing }'}</Code> for this.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Create the wrapper once and reuse it. A new debounce per event (or per React render) has a fresh timer every time and debounces nothing.',
                'Use function and fn.apply(this, args), not an arrow that calls fn(), when the wrapped function is a method: otherwise this is lost.',
                'A debounced call always runs ms after the last event. If the user leaves before that, it never runs unless you flush it.',
                'A leading-only throttle loses the last event of a burst. Add a trailing call when the final state matters (the last scroll position).',
                'Give the wrapper cancel() and flush() so the owner can clean up on unmount and save on exit.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Pending work dies with the page">
                A timer waiting to save is lost when the tab closes. Flush on <Code>pagehide</Code> or{' '}
                <Code>visibilitychange</Code> (with <Code>navigator.sendBeacon</Code> or <Code>fetch</Code> with{' '}
                <Code>keepalive</Code>), and cancel on unmount so a late call does not write to something already gone.
              </Trap>
              <Trap title="Debounce is not cancellation">
                Debounce limits how often you start a request; it does not stop a slow earlier response from arriving
                after a newer one. Abort the old request too: see{' '}
                <LessonLink course="js" slug="abort-controller">Cancellation with AbortController</LessonLink>.
              </Trap>
              <Trap title="A throttle measured with Date.now() is hard to test">
                The sample's throttle reads the fake <Code>now</Code>. Code that reads <Code>Date.now()</Code> needs a
                clock you can control too: fake timers in test runners mock both.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="A leading-edge debounce on the same burst: what does it print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="a runs at once because no timer is pending. b, c and d each push the quiet timer back, to 190. At 200 the timer has expired, so e runs at once too. It is the mirror image of the trailing debounce, which ran d and e."
              />
              <Quiz
                question="A throttle with a trailing call: what does it print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="a runs at 0. b schedules one call for when the window ends (100); c and d only replace the saved arguments, so d runs at 100. At 200 the window from 100 has ended, so e runs at once."
              />
              <Quiz
                question="Would you approve this autosave? The user types, pauses, types once more and closes the tab at t=1200."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. 'hi' was saved at 600, but 'hi!' waits for a timer due at 1500. The tab closes at 1200 with that timer still pending, so the last edit is lost. Flush the pending call on pagehide or visibilitychange."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
