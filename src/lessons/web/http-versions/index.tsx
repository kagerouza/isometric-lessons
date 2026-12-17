import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function HttpVersionsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="http-versions.mjs"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'being handled by the server' },
          { swatch: 'bg-macro', label: 'on the connection' },
          { swatch: 'bg-micro', label: 'answered' },
          { swatch: 'bg-webapi', label: 'stalled by a lost packet' },
          { swatch: 'bg-neutral', label: 'waiting on the client' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'a lost TCP or QUIC packet' },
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
              All three versions carry the same HTTP: methods, status codes, headers, bodies. They differ in how many
              messages can share one connection at the same time. <Term>HTTP/1.1</Term> sends one request and waits for
              its whole response. <Term>HTTP/2</Term> cuts messages into frames tagged with a <Term>stream</Term> id and
              interleaves them on one TCP connection. <Term>HTTP/3</Term> keeps the streams but moves them onto{' '}
              <Term>QUIC</Term>, which runs over UDP and orders data per stream instead of per connection.
            </p>
            <KeyList>
              <KeyItem swatch="bg-neutral" name="HTTP/1.1">
                one request in flight per connection. Browsers open up to six connections per host to get parallelism,
                and each one pays its own TCP and TLS handshake.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="HTTP/2">
                one connection per origin, many concurrent streams, binary frames, compressed headers (HPACK). A lost
                TCP packet still stalls every stream, because TCP hands bytes over strictly in order.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="HTTP/3">
                streams over QUIC. Loss stalls only the affected stream, the handshake includes TLS 1.3, and a
                connection survives a change of network (Wi-Fi to mobile) because it is identified by an id, not by IP
                and port.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'On one HTTP/1.1 connection, responses come back in request order. A slow response delays everything queued behind it.',
                'HTTP/2 responses arrive in the order they finish. Client-opened streams have odd ids (1, 3, 5…), server-pushed ones even.',
                'HTTP/2 headers are lowercase and the request line becomes pseudo-headers: :method, :path, :scheme, :authority.',
                'Browsers only speak HTTP/2 and HTTP/3 over TLS. Plain-text HTTP/2, as in this sample, works between servers and tools.',
                'A server advertises HTTP/3 with an Alt-Svc header (or a DNS HTTPS record); the browser switches on later requests.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="HTTP/1.1 pipelining is not the fix">
                HTTP/1.1 allows sending several requests without waiting, but responses must still come back in order,
                so one slow response still blocks the rest. Browsers never turned it on.
              </Trap>
              <Trap title="Old HTTP/1.1 tricks hurt on HTTP/2">
                Domain sharding (spreading assets over many hostnames) and giant bundles worked around the six-connection
                limit. On HTTP/2 they add extra connections and defeat caching of small files.
              </Trap>
              <Trap title="Node has no HTTP/3">
                Node’s <Code>http2</Code> module covers HTTP/2. Node 26 has no usable QUIC (node:quic is experimental and doesn’t load in the standard
                build) and no HTTP/3, which is why the last two steps are explained rather than run.
              </Trap>
              <Trap title="What the console shows">
                The order comes from timing: <Code>/slow</Code> waits 300 ms and the others 10 ms, a margin wide enough
                that repeated runs always print the same lines. Ports are never printed.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.mjs"
                question="Same server, but the agent may open two sockets. In what order do the responses arrive, and how many sockets are used?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="/slow and /a go out on two connections at once. /a finishes after 10 ms, its socket is free, so /b goes out on it and finishes 10 ms later. /slow is still working. Two connections give two lanes, but each lane is still one request at a time."
              />
              <Quiz
                filename="predict.mjs"
                question="Four requests are opened before the session connects. What are their ids right away, and after the responses?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="A stream only gets its id when it is actually opened on the connection, so right after s.request() the ids are undefined. Once connected, the client numbers its streams 1, 3, 5, 7: odd, in the order they were requested."
              />
              <Quiz
                filename="predict.mjs"
                question="An HTTP/2 request with a custom X-Note header. What does the server see?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The compat API still offers req.method and req.url, but on the wire the request line is gone: it travels as the pseudo-headers :method, :path, :scheme and :authority. HTTP/2 requires lowercase header names, so X-Note arrives as x-note."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
