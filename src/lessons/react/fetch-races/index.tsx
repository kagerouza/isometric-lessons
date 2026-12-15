import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function FetchRacesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="Search.jsx"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'rendering / effect running' },
          { swatch: 'bg-macro', label: 'request in flight' },
          { swatch: 'bg-micro', label: 'answer for the current query' },
          { swatch: 'bg-webapi', label: 'answer for an old query' },
          { swatch: 'bg-neutral', label: 'ignored or dropped' },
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
              An effect that fetches starts a request on every change of its dependencies, and nothing makes the answers
              come back in the order the requests went out. Each <Code>.then</Code> holds a <Term>closure</Term> over the
              render that started it, and it calls <Code>setState</Code> whenever its answer lands. The last answer to
              arrive wins, not the last request sent: a <Term>race condition</Term>.
            </p>
            <p>
              The sample makes the race happen every time: its <Code>search</Code> is a fake fetch, a{' '}
              <Code>setTimeout</Code> that answers <Code>"r"</Code> in 300 ms and <Code>"re"</Code> in 100 ms. A real
              network does the same thing at random, which is why this bug slips through testing.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="One request per effect run">
                q goes from "r" to "re", so the effect runs twice and two requests are in flight at once.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="The stale answer">
                the request for the old query lands after the new one and overwrites it. The input says "re", the list is
                for "r".
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="The cleanup's job">
                before React runs the effect again it calls the previous run's cleanup. That is the moment to say "I no
                longer want this answer".
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Two fixes">
            <p>
              <strong>An ignore flag.</strong> Declare <Code>let ignore = false</Code> inside the effect, set it to{' '}
              <Code>true</Code> in the cleanup, and check it before <Code>setState</Code>. Each effect run has its own flag,
              so only the latest run's answer gets through. It works with any promise, even ones you cannot cancel.
            </p>
            <p>
              <strong>An AbortController.</strong> Create one in the effect, pass <Code>ctrl.signal</Code> to{' '}
              <Code>fetch(url, {'{ signal }'})</Code>, and call <Code>ctrl.abort()</Code> in the cleanup. The browser
              cancels the request and the promise rejects with an <Code>AbortError</Code>, so the old answer never arrives
              at all. Catch that rejection: it is expected, not a failure. The first quiz runs this version.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'An effect that starts async work and sets state with the result needs a cleanup that cancels or ignores that work.',
                'The cleanup of run N happens before run N + 1 starts, so a flag in run N is already true when its answer lands.',
                'Keep the flag inside the effect. One flag per run is the point; a shared ref or a mounted check cannot tell runs apart.',
                'With AbortController, handle the rejection: ignore AbortError and only report real failures.',
                'Data libraries (TanStack Query, SWR, a framework loader) key requests by their input and do this for you.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="An isMounted check is not a fix">
                A ref that turns false on unmount guards against setting state after unmount, but while the component stays
                mounted every old answer still gets through. The third quiz shows the stale answer winning anyway.
              </Trap>
              <Trap title="Fast networks hide the bug">
                On localhost every answer takes about the same time, so they come back in order. Throttle the network in
                DevTools, or use fixed fake delays as this lesson does, to see the race.
              </Trap>
              <Trap title="Debouncing is not a fix either">
                Waiting 300 ms after the last keystroke sends fewer requests, but two can still overlap. Debounce to save
                requests; ignore or abort to stay correct.
              </Trap>
              <Trap title="StrictMode makes the cleanup visible">
                In development under <Code>{'<StrictMode>'}</Code>, React runs each effect, its cleanup, and the effect
                again on mount. With a correct cleanup the first request is ignored or aborted and you see one result. See{' '}
                <LessonLink course="react" slug="effect-timing">
                  Effect timing
                </LessonLink>{' '}
                for when cleanups run.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="AbortController in the cleanup: what gets logged?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Changing q to 'ab' renders 'shows -' again, then React runs the cleanup of the 'a' effect, which aborts its signal. The fake fetch clears its timer and rejects, so 'aborted a' is logged and the 300 ms answer never comes. 'ab' resolves at 110 ms and is the only result."
              />
              <Quiz
                question="Three queries, three different delays: what gets logged?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Three renders show '-'. By the time anything answers, the 'a' and 'ab' effects have been cleaned up. 'ab' lands first (110 ms) and is dropped, 'abc' lands at 220 ms with its flag still false and is shown, and 'a' lands last at 300 ms and is dropped."
              />
              <Quiz
                question="A teammate guards setHits with a mounted ref. Would you approve this?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. mounted.current is one value shared by every effect run, and it stays true while the component is on screen. Both answers pass the check, so the slow 'a' answer lands last and overwrites 'ab'. Use a flag declared inside the effect and set in its cleanup, or an AbortController."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
