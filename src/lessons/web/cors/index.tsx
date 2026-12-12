import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function CorsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="cors.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'request / in focus' },
          { swatch: 'bg-macro', label: 'received by the server' },
          { swatch: 'bg-micro', label: 'allowed to read' },
          { swatch: 'bg-webapi', label: 'blocked by the browser' },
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
              An <Term>origin</Term> is scheme + host + port. The <Term>same-origin policy</Term> lets a page send
              requests almost anywhere, but read responses only from its own origin. <Term>CORS</Term> is how another
              origin opts in: its response says, in <Code>Access-Control-Allow-Origin</Code>, which origins may read it.
              The check happens in the browser, after the response has arrived. For requests that could not have been
              made before CORS existed, the browser first sends a <Term>preflight</Term> and waits for permission.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Simple request">
                GET, HEAD or POST with only safelisted headers and a form or text/plain body. Sent at once; only the
                reading is checked.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Preflight">
                any other method, a JSON content type or a custom header. An <Code>OPTIONS</Code> request asks first,
                and the real request is sent only if the answer allows it.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Blocked">
                the browser rejects the fetch with a TypeError ("Failed to fetch"). The real reason is only in the
                DevTools console, never available to your code.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Different scheme, host or port means a different origin: localhost and 127.0.0.1 are different, even on one server.',
                'Access-Control-Allow-Origin must be * or exactly the requesting origin; the browser compares it to the Origin header it sent.',
                'A preflight must allow the method (Access-Control-Allow-Methods) and every non-safelisted header (Access-Control-Allow-Headers).',
                'With credentials: "include", * is not accepted: the server must name the origin and add Access-Control-Allow-Credentials: true.',
                'CORS never stops a simple request from reaching the server. Protect state-changing endpoints with auth, SameSite cookies or CSRF tokens.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A CORS error is not a network error">
                The server answered, possibly with a 500 or a 401 whose details would help you. The browser hides all of
                it behind the same "Failed to fetch". Check the Network panel or the server log.
              </Trap>
              <Trap title="mode: 'no-cors' does not get around it">
                It turns the response into an opaque one: the request is sent, but status, headers and body are all
                hidden. Useful for fire-and-forget, useless for reading.
              </Trap>
              <Trap title="Echoing Origin back blindly">
                This sample echoes any Origin for brevity. A real server must check it against a list, especially with
                credentials, or every site on the web can read your users’ data.
              </Trap>
              <Trap title="What the console shows">
                The page on localhost calls the same Node server as 127.0.0.1, so the server’s own log comes back through
                a same-origin <Code>/log</Code>. Run in headless Edge; output is identical on every run.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The server allows the origin and the method, but not the header. What happens to the PUT?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="content-type: application/json triggers a preflight that asks for that header. The answer lists PUT but not content-type, so the browser stops there: the real PUT is never sent and the server only ever sees OPTIONS."
              />
              <Quiz
                filename="predict.js"
                question="The API answers with Access-Control-Allow-Origin: *. What do the two fetches print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="* is enough for a request without credentials. With credentials: 'include' the browser requires the exact origin and Access-Control-Allow-Credentials: true, so the second read is blocked even though the server answered."
              />
              <Quiz
                filename="predict.js"
                question="A cross-origin POST with a text/plain body, and no CORS headers at all. Does the server see it?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="A POST with text/plain is a simple request, so there is no preflight: it is sent at once and the server runs it. Only the reading fails. That is why CORS is not CSRF protection."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
