import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ReadingNetworkLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="reading-network.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a line or request at rest' },
          { swatch: 'bg-micro', label: 'answered, what the page uses' },
          { swatch: 'bg-webapi', label: 'an error status, failed' },
          { swatch: 'bg-neutral', label: 'missing on the page' },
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
              Every row in the Network panel is one request the page made, with three questions answered: what was
              asked for, what came back, and who asked. The first two are the <Term>Status</Term> and{' '}
              <Term>Type</Term> columns and the Headers tab. The third, the <Term>Initiator</Term> column, is the one
              people skip, and it is the one that turns “some API call is failing” into a file and a line number.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Status">
                the HTTP status the server sent. 4xx and 5xx rows turn red, but they are still responses: the server
                answered.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="(failed)">
                no response at all: connection refused, DNS failure, blocked by CORS or by the client, cancelled. The
                reason (<Code>net::ERR_…</Code>, CORS error) is in the same cell.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Initiator">
                the line that caused the request: an HTML tag for parser requests, a file and line for{' '}
                <Code>fetch</Code>. Hover for the full call stack, click to open it in Sources.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Headers, Payload, Response">
                the full request and response for one row. Request headers show what really left the browser.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Reading a row">
            <p>
              Start from the filter bar: <Code>Fetch/XHR</Code> hides assets, the text box filters by URL, and{' '}
              <Code>status-code:404</Code>, <Code>method:POST</Code> or <Code>-domain:cdn.test</Code> narrow it further.
              Tick <Term>Preserve log</Term> when a redirect or a form submit would otherwise wipe the list. Click a
              row for its tabs: Headers (status, response headers, request headers), Payload (the body you sent),
              Response and Preview (what came back), Timing. When a request goes out twice, hover the Initiator of
              each: the two stacks usually differ by one frame, and that frame is the bug. Right-click → Copy gives
              you the request as <Code>fetch</Code> or cURL, cookies and all, so you can replay it outside the page.
              Reading the timing bars and spotting requests that wait on each other is covered in the{' '}
              <LessonLink course="debug" slug="network-waterfall">
                Debugging course
              </LessonLink>
              ; what the status codes and headers mean is in{' '}
              <LessonLink course="web" slug="http-anatomy">
                the anatomy of an HTTP request
              </LessonLink>
              .
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Read the Initiator before searching the codebase for a URL: it names the file and line.',
                'A red row with a status code means the server answered; a row marked (failed) means it never did. They are different bugs.',
                'Check content-type in the response headers when res.json() throws: an HTML error page is the usual culprit.',
                'Check the request headers to know what really left the browser, not what the code meant to send.',
                'Copy as fetch or cURL to put a failing request in a bug report or replay it without the page.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="fetch doesn’t reject on 404 or 500">
                A promise from <Code>fetch</Code> rejects only when no response arrives. A 404 or a 500 resolves,
                with <Code>res.ok</Code> false. A <Code>try</Code>/<Code>catch</Code> around it catches network failures,
                not error statuses: quiz 3 is that PR.
              </Trap>
              <Trap title="The initiator is the helper, not the caller">
                When every request goes through one <Code>api.get()</Code>, every row says <Code>api.js:2</Code>.
                Hover the initiator for the stack, or ignore-list the helper file in Sources so the column points
                at your code.
              </Trap>
              <Trap title="What the console shows">
                The sample is a small site served on localhost:5300 and opened in headless Edge. <Code>run.js</Code>{' '}
                reads it over the Chrome DevTools Protocol, the one the DevTools window uses:{' '}
                <Code>page.requests()</Code> is built from the <Code>Network.requestWillBeSent</Code>,{' '}
                <Code>Network.responseReceived</Code> and <Code>Network.loadingFailed</Code> events the panel draws
                its rows from, and <Code>page.asFetch()</Code> rebuilds Copy as fetch from the same request, trimmed to
                the headers that matter. Lines starting <Code>browser ·</Code> are the page’s own console messages.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The server answers 500. Does the page log 'failed'?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. A 500 is a response, so the promise resolves and .then runs with res.ok false. The Network row is red with status 500; .catch would only run if the request had failed outright."
              />
              <Quiz
                filename="predict.js"
                question="Two requests go through one helper. What does the Initiator column say for each?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The initiator is the top frame of the stack, the line inside get() that called fetch. Both rows point at api.js:2. Hover the initiator to see app.js:1 and app.js:2 below it."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? It wraps the avatar request in try/catch to fall back to a default image when the avatar is missing."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. The 404 resolves, so catch never runs and the page uses the error body, 'not found', as the image source. Check res.ok (or res.status) and fall back there."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
