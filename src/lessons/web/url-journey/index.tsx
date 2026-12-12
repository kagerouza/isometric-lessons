import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function UrlJourneyLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="url-journey.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'working now' },
          { swatch: 'bg-macro', label: 'in flight' },
          { swatch: 'bg-micro', label: 'stage done' },
          { swatch: 'bg-neutral', label: 'idle / skipped' },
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
              A request is not one trip but several, and each waits for the one before. First a name becomes an
              address (<Term>DNS</Term>). Then the two machines agree to talk (<Term>TCP</Term>). For https they also
              agree on keys (<Term>TLS</Term>). Only then does the <Term>HTTP</Term> request go out. Each stage costs
              at least one <Term>round trip</Term>, and round trips, not bandwidth, are what make a first request slow.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="DNS">
                name → IP address. Cached at many levels (browser, OS, resolver), so it is often free the second time.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="TCP">
                a three-way handshake (SYN, SYN-ACK, ACK) before any data. A kept-alive connection skips it next time.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="TLS and HTTP">
                TLS 1.3 adds one round trip for https. Then the request and the response share the next round trip.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'A cold https request costs at least four round trips before the first byte: DNS, TCP, TLS, HTTP.',
                'Latency multiplies by round trips: 4 trips on a 100 ms mobile network is 400 ms before the first byte arrives.',
                'An IP literal (http://127.0.0.1) skips DNS. A reused connection skips TCP and TLS.',
                'The #fragment never leaves the client; the server receives only the path and query.',
                'response fires when the status line and headers arrive; the body follows as data chunks until end.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="What the console shows, and what it doesn’t">
                The console lines are real Node events: <Code>lookup</Code>, <Code>connect</Code>, <Code>finish</Code>,{' '}
                <Code>response</Code>. The SYN, SYN-ACK and ACK packets in the scene happen inside the operating system
                and are explained, not observed; Node only tells you the handshake finished.
              </Trap>
              <Trap title="localhost can mean two addresses">
                Without <Code>family: 4</Code>, Node 20 looks up both <Code>::1</Code> and <Code>127.0.0.1</Code> and
                emits <Code>lookup</Code> twice. A server that listens on only one of them can make localhost requests
                fail or stall.
              </Trap>
              <Trap title="fetch follows redirects, http.get doesn’t">
                A 301 is one more full request. <Code>fetch</Code> follows it silently; check{' '}
                <Code>res.redirected</Code> to notice the extra round trip.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The URL uses an IP address instead of a name. Which socket events fire?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="There is no name to resolve, so Node skips DNS entirely and lookup never fires. The TCP handshake still has to happen, so connect does."
              />
              <Quiz
                filename="predict.js"
                question="The URL ends in #reviews. What does the server receive?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The fragment is for the client only: it is never written into the request line. The server sees the path and the query string."
              />
              <Quiz
                filename="predict.js"
                question="/old answers 301 to /new. What do http.get and fetch each report, and how many requests does the server see?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="http.get hands you the 301 as is. fetch reads the Location header and makes a second request on its own, so the server logs /old twice and /new once, and res.redirected is true."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
