import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RealtimeLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="realtime.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'request / in focus' },
          { swatch: 'bg-macro', label: 'open stream, pushed event' },
          { swatch: 'bg-micro', label: 'delivered' },
          { swatch: 'bg-webapi', label: 'polls spent' },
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
              HTTP is ask-then-answer: the server can only speak in reply to a request. <Term>Polling</Term> works
              within that by asking over and over, and most answers are “nothing yet”.{' '}
              <Term>Server-Sent Events</Term> bend the rule: one request whose response never ends, so the server can
              keep writing events into it. A <Term>WebSocket</Term> leaves HTTP behind: it starts as a request, the
              server answers <Code>101 Switching Protocols</Code>, and the same TCP connection then carries frames in
              both directions.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Polling">
                one request per check. Cost grows with how often you ask; delay is up to one interval. Works through
                any proxy and cache.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Server-Sent Events">
                one long response of <Code>text/event-stream</Code>: lines of <Code>data:</Code>, <Code>id:</Code>,{' '}
                <Code>retry:</Code> separated by blank lines. Server to client only; reconnects by itself and resumes
                with <Code>Last-Event-ID</Code>.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="WebSocket">
                an upgraded connection with small frames both ways. No automatic reconnect, no built-in resume: you
                write those yourself.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'An SSE event ends at a blank line; each data: line adds a line to the message, and id: sets what the browser sends back as Last-Event-ID.',
                'EventSource reconnects after a dropped or ended response, waiting retry: milliseconds (about 3 s by default). es.close() is the only way to stop it.',
                'A response that is not text/event-stream makes EventSource fail for good: readyState becomes 2 (CLOSED) and it never retries.',
                'Over HTTP/1.1 a browser allows about six connections per host, and every open SSE stream holds one. HTTP/2 multiplexes them onto one connection.',
                'Use SSE for server-to-client feeds (notifications, progress, logs); use WebSockets when the client sends often too (chat, games, editors).',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Proxies that buffer">
                Some proxies and compression layers hold a response until it ends, which turns a stream into one late
                lump. Disable buffering for the stream route (nginx: <Code>X-Accel-Buffering: no</Code>).
              </Trap>
              <Trap title="Idle connections get cut">
                Load balancers close connections that stay silent for a minute or so. Send a comment line (
                <Code>: ping</Code>) every few seconds on SSE, or a ping frame on a WebSocket.
              </Trap>
              <Trap title="Polling is still fine sometimes">
                For data that changes every few minutes, a cached poll is simpler, survives every proxy, and costs
                little. Open connections cost memory on the server for every client.
              </Trap>
              <Trap title="What the console shows">
                The page reports everything, including the server’s counters (fetched from <Code>/stats</Code>),
                because server and browser lines can reach the output in either order. The server hands out a new
                update on every third poll, so the count does not depend on timing.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Each response carries one event and then ends. What does the page log?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Ending the response is not the end for EventSource: it reconnects after retry: 10 ms and sends the last id it saw as the Last-Event-ID header. The server uses it to continue, so three connections deliver a, b, c in order."
              />
              <Quiz
                filename="predict.js"
                question="A WebSocket server with no library. What does the page log?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The WebSocket starts as an ordinary GET with Upgrade: websocket. The server proves it understood by hashing the client’s key with a fixed GUID, answers 101, and then writes one frame: 0x81 (final, text), the length, the bytes."
              />
              <Quiz
                filename="predict.js"
                question="The server sends text/plain instead of text/event-stream. What happens?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="A wrong content type is a fatal error, not a dropped connection: onerror fires, readyState is 2 (CLOSED), and EventSource never reconnects. The server saw exactly one request, and onmessage never ran."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
