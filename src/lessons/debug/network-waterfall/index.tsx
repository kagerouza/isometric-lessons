import { LessonPlayer } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
  LessonLink,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function NetworkWaterfallLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="network-waterfall.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-webapi', label: 'wait: no byte back yet' },
          { swatch: 'bg-macro', label: 'download: bytes arriving' },
          { swatch: 'bg-neutral', label: 'queued: no free connection' },
          {
            swatch: 'border-2 border-webapi bg-transparent',
            label: 'stuck in the queue',
          },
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
              The network panel’s <Term>waterfall</Term> is a timeline with one row per request. Each bar is split into
              phases, and each phase has a different cause and a different fix. Before you change anything, find the
              longest phase of the request that matters, and check whether the bars overlap or form a staircase.
            </p>
            <KeyList>
              <KeyItem swatch="bg-neutral" name="Queued (queueing, stalled)">
                the request exists but cannot go out yet: no free connection (six per origin over HTTP/1.1), or the
                browser gave it a low priority. Fix: fewer requests, or HTTP/2 so they share one connection (see{' '}
                <LessonLink course="web" slug="http-versions">
                  HTTP/1.1, 2 and 3
                </LessonLink>
                ).
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Wait (time to first byte)">
                the request is sent and nothing has come back. The server is working: a slow query, a cold cache, a call
                to another service. Fix it on the server, or cache the response (see{' '}
                <LessonLink course="web" slug="caching">
                  HTTP caching
                </LessonLink>
                ).
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Download (content download)">
                the first byte has arrived and the rest is streaming in. Too many bytes for the link: compress, resize
                images, ship less JavaScript.
              </KeyItem>
            </KeyList>
            <p>
              DNS, connect and TLS phases appear too, before the wait, on the first request to a new origin. On
              localhost they are near zero; on a real network they can cost several round trips (see{' '}
              <LessonLink course="web" slug="url-journey">
                From URL to first byte
              </LessonLink>
              ).
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Read the longest phase first: queued means too many requests, wait means the server, download means the size.',
                'A staircase across rows means each request started when the previous one ended. Look for awaits in a row.',
                'Over HTTP/1.1 a browser opens at most six connections per origin; the rest wait in the queue.',
                'Throttle the network in DevTools before judging: on a fast local network, size problems hide.',
                'performance.getEntriesByType("resource") gives you the same numbers from code, for real users.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The wait includes the network round trip">
                Time to first byte is server time plus one round trip. On a slow mobile link a fast server can still
                show 300 ms of wait. Compare it with the connect time of the same request.
              </Trap>
              <Trap title="Cross-origin entries hide their phases">
                For another origin’s resources, the detailed timings are zero unless that server sends{' '}
                <Code>Timing-Allow-Origin</Code>. The duration is still there.
              </Trap>
              <Trap title="Cached responses look instant">
                A request served from the HTTP cache has no wait or download. Disable the cache in DevTools when you
                measure a first visit, and keep it on when you measure a repeat one.
              </Trap>
              <Trap title="What the console shows">
                The server listens on a random port and prints <Code>open http://…</Code>; the checker opens that page
                in headless Edge and prints its console as <Code>browser · </Code>. Phases are rounded to 100 ms, so the
                output is the same on every run. <Code>done()</Code> is defined by the checker.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The server waits 100 ms, sends one row, waits 200 ms, then sends the rest. What are the phases?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The wait ends at the first byte, which the first res.write sends after 100 ms. Everything after that, including the 200 ms pause in the middle of the body, counts as download. A slow stream from the server looks like a slow link."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve load()? None of the three endpoints needs another's response. When does each start?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. Each await holds back the next request, so the waterfall shows a staircase: /user starts when /config ends, /posts when /user ends, 300 ms in total. Start all three and await Promise.all, and the page loads in about 100 ms."
              />
              <Quiz
                filename="predict.js"
                question="Ten thumbnails from one origin over HTTP/1.1, all requested at once. How many wait in the queue?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The browser opens six connections to the origin. Six thumbnails go out at once; the other four wait about 100 ms for a connection to free up. Over HTTP/2 all ten would share one connection and none would queue."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
