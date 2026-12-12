import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function TcpLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="tcp.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'handshaking now' },
          { swatch: 'bg-macro', label: 'in flight / idle in pool' },
          { swatch: 'bg-micro', label: 'open, carrying data' },
          { swatch: 'bg-webapi', label: 'lost packet' },
          { swatch: 'bg-neutral', label: 'closed / waiting' },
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
              A <Term>TCP connection</Term> is an agreement between two machines to deliver a stream of bytes in order.
              Making that agreement costs a <Term>handshake</Term> (SYN, SYN-ACK, ACK: one round trip) before any data
              moves. A new connection also starts cautiously and speeds up as ACKs come back (<Term>slow start</Term>).
              So an open connection is worth keeping: <Term>keep-alive</Term> lets the next request skip both costs.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Handshake">
                one round trip per new connection, plus TLS on top for https. Paid again after every close.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Pool">
                an Agent with keepAlive: true keeps idle sockets per host and port and hands them to the next request.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="In-order stream">
                TCP delivers bytes strictly in order, which is convenient and also why one lost packet stalls everything
                behind it.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Every new connection costs a handshake round trip before the first request byte; reuse skips it.',
                'In Node 20 the global http agent keeps connections alive; a new Agent does only with keepAlive: true.',
                'Parallel requests need parallel connections: a pool opens a new one when none is idle, up to maxSockets.',
                'req.reusedSocket tells you whether a request rode an existing connection.',
                'A new connection starts with a small congestion window (about 10 packets) that grows each round trip.',
                'One lost packet blocks every later byte on that connection until it is resent (head-of-line blocking).',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="What was observed, what was explained">
                Observed: the server’s <Code>connection</Code> count and <Code>req.reusedSocket</Code>, printed by real
                Node. Explained, not observed: the SYN, SYN-ACK, ACK and FIN packets, the congestion window and the lost
                packet. Node does not expose them; a packet capture (Wireshark, tcpdump) would show them.
              </Trap>
              <Trap title="A reused socket may already be closed">
                The server may drop an idle connection just as you send on it, and the request fails with{' '}
                <Code>ECONNRESET</Code>. Keep the client’s idle timeout shorter than the server’s, and retry idempotent
                requests when <Code>req.reusedSocket</Code> is true.
              </Trap>
              <Trap title="HTTP/2 and HTTP/3 change the picture">
                HTTP/2 sends many requests over one TCP connection, so a lost packet now stalls all of them. HTTP/3 runs
                over QUIC on UDP to avoid that. Node can’t run HTTP/3, so this lesson stays on TCP.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Three requests one after another, no agent option at all. How many handshakes?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Since Node 19 the global agent has keepAlive: true. The first request opens a connection and the next two reuse it."
              />
              <Quiz
                filename="predict.js"
                question="A keep-alive pool gets three requests at once, then one more. How many connections did the server see?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="At once, no socket is idle, so the pool opens three. Afterwards three sit idle and the fourth request takes one of them: still three."
              />
              <Quiz
                filename="predict.js"
                question="Same three requests at once, but maxSockets: 1. How many handshakes?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The pool may not open a second socket, so requests two and three queue and run one after another on the same connection. One handshake, but no parallelism."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
