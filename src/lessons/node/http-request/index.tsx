import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function HttpRequestLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="http-request.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running on the main thread' },
          { swatch: 'bg-macro', label: 'waiting: bytes, free socket' },
          { swatch: 'bg-micro', label: 'delivered, ended' },
          { swatch: 'bg-webapi', label: 'OS: TCP socket, listener' },
          { swatch: 'bg-neutral', label: 'idle' },
        ]}
        az={{ steps: az.steps, legend: az.legend }}
        renderScene={(step, i) => <Scene step={step} stepIndex={i} />}
      />

      {lang === 'az' ? (
        <az.ArticleAz />
      ) : (
        <Article>
          <Section title="The mental model">
            <p>
              An HTTP request in Node is three layers stacked on each other. At the bottom is a <Term>TCP socket</Term>{' '}
              the OS gives you: a two-way stream of bytes. On top of it the server runs an <Term>HTTP parser</Term> that
              turns those bytes into requests. Each request reaches your handler as two streams: <Code>req</Code>, a
              Readable you pull the body from, and <Code>res</Code>, a Writable you push the answer into. One socket can
              carry many requests, one after another, which is what keep-alive is for.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Socket">
                one TCP connection. The server emits <Code>'connection'</Code> once per socket, however many requests ride
                on it.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Parser and handler">
                the parser emits <Code>'request'</Code> as soon as the headers are in. Your handler runs on the main
                thread, before the body has arrived.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Agent pool">
                with <Code>keepAlive: true</Code> the client's agent parks a finished socket here and hands it to the next
                request for the same host and port.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Ended">
                <Code>req</Code> emits <Code>'end'</Code> when the body is complete; <Code>res.end()</Code> finishes the
                response but leaves a keep-alive socket open.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                "'connection' fires once per TCP socket; 'request' fires once per request on it.",
                "The handler runs when the headers are parsed. The body comes later, as 'data' chunks on req, then 'end'.",
                'writeHead stores the status and headers; they go out with the first write or with end.',
                'Without Content-Length, Node sends the body in chunked encoding, so you can write as you go.',
                'A keep-alive agent reuses a socket only after the previous response on it has ended and the socket is back in its pool.',
                'A listening server keeps the process alive. Call server.close() (and agent.destroy() for idle client sockets) to let it exit.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Per-request work in 'connection'">
                Counting requests, starting timers or reading auth in <Code>'connection'</Code> runs once for all the
                requests on a keep-alive socket. Per-request work belongs in the <Code>'request'</Code> handler.
              </Trap>
              <Trap title="An unread response holds its socket">
                Once you add a response callback, you must consume <Code>res</Code>: read it, pipe it or call{' '}
                <Code>res.resume()</Code>. Until it ends, its socket never goes back to the pool and the data sits in
                memory.
              </Trap>
              <Trap title="A server that never closes">
                The listening socket is an open handle, so the script in this lesson would run forever without{' '}
                <Code>server.close()</Code>. In Node 19 and later, <Code>close()</Code> also closes idle keep-alive
                connections; older versions waited for them to time out.
              </Trap>
              <Trap title="Never hard-code the port in a test">
                <Code>listen(0)</Code> lets the OS pick a free port, and <Code>server.address().port</Code> tells you which.
                It differs on every run, so log it only when you need it.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="keepAlive is on. How many times does 'connection' print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Twice. When the first response ends, the agent puts the socket back in its pool on the next tick (process.nextTick), after your 'end' listener has run. A request made synchronously inside 'end' finds the pool empty and opens a second socket. The lesson's sample awaits first, so it reuses s1."
              />
              <Quiz
                question="What does the handler see in body, and when?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The parser emits 'request' as soon as the headers are parsed, so the handler's synchronous code runs before any body bytes are delivered. The body arrives later as 'data', and it is complete only at 'end'."
              />
              <Quiz
                question="The server writes 'a', then ends 50 ms later. What does the client log?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The status line and headers go out with the first write, so the client gets 'response' right away, while the server still has the response open. res is a Readable: 'a' arrives as one chunk, 'b' as another 50 ms later, then 'end'."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
