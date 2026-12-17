import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ReadingBrowserErrorsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="reading-browser-errors.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a file or response at rest' },
          { swatch: 'bg-micro', label: 'ran, allowed, handled' },
          { swatch: 'bg-webapi', label: 'blocked or failed' },
          { swatch: 'bg-neutral', label: 'not reached yet' },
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
              Some errors come from your code; many come from the <Term>browser</Term> enforcing a rule your code can’t
              see. When the browser blocks something (a cross-origin response, an inline script, a file with the wrong
              type) it writes the reason to the Console and usually tells your JavaScript nothing useful. So the red
              line in the Console is often the only place the cause is written down, and it is precise: it names the
              header, the directive or the type it checked.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Uncaught (in promise)">
                a promise rejected and no handler was attached in time. The bug is the missing await or catch, not
                (only) the error inside it.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="CORS">
                “blocked by CORS policy: No 'Access-Control-Allow-Origin' header…”. The server answered; the browser
                hid the answer. The fix is a header on the other server.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="CSP">
                “violates the following Content Security Policy directive…”. Names the directive; the policy is a header
                (or meta tag) on the document.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="MIME type">
                “Refused to execute script … MIME type ('text/html')”. Usually a 404 or an SPA fallback serving HTML where
                a script was expected.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Reading a browser error">
            <p>
              Read the whole line, not the first three words. Then open the Network panel and click the request it
              names: the status, the response headers and the Content-Type say which side to fix. A CORS error with
              status 200 means the server works and only needs the header; a CORS error on a 404 or 500 often means the
              error page lacks the header the normal response has, so fix the error first. A
              module script gets its own wording for the MIME case: “Expected a JavaScript module script but the server
              responded with a MIME type of "text/html"”, typical of a deploy that removed an old chunk. Mixed content
              (an <Code>http:</Code> request from an <Code>https:</Code> page) is blocked with a message that names
              both URLs. What CORS and CSP allow and why is covered in{' '}
              <LessonLink course="web" slug="cors">
                CORS
              </LessonLink>{' '}
              and{' '}
              <LessonLink course="web" slug="csp">
                CSP
              </LessonLink>
              ; promises that lose their errors in{' '}
              <LessonLink course="debug" slug="lost-errors">
                lost errors
              </LessonLink>
              .
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Read the Console line to the end: it names the header, directive or type the browser checked.',
                'Open the request in Network before changing code: status and headers say which side is wrong.',
                'Fix CORS on the server that answers, with the exact origin; never with mode: “no-cors”.',
                'Fix CSP by moving inline code to a file (or adding a nonce), not by adding unsafe-inline.',
                'Log the real error where you catch “Failed to fetch”, and tell users the network failed, not “unknown error”.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="“Failed to fetch” hides everything">
                CORS, DNS failure, a refused connection, an ad blocker and going offline all reach your code as{' '}
                <Code>TypeError: Failed to fetch</Code>. That is deliberate: the browser won’t tell a page why a
                cross-origin request failed. Error trackers only collect that line, so reproduce with the Console open.
              </Trap>
              <Trap title="no-cors is not a fix">
                <Code>mode: 'no-cors'</Code> makes the error go away and gives you an <Code>opaque</Code> response: status
                0, empty body. Your code then fails later and further from the cause (quiz 3).
              </Trap>
              <Trap title="Late handlers count as unhandled">
                A rejection is reported when the task ends without a handler: <Code>unhandledrejection</Code> fires and
                error trackers send it. Attaching <Code>.catch</Code> later, after an <Code>await</Code> on something else
                or in a <Code>setTimeout</Code>, doesn’t take that back.
              </Trap>
              <Trap title="What the console shows">
                The sample runs in headless Edge on localhost:5300; api.test is a second origin on the same server.
                Lines starting <Code>browser · error ·</Code> are what the page’s console received over the Chrome
                DevTools Protocol: <Code>Runtime.exceptionThrown</Code> for uncaught errors and rejections,{' '}
                <Code>Log.entryAdded</Code> for the browser’s own CORS, CSP and MIME messages, first line only.{' '}
                <Code>served()</Code> is the test server’s own log, which DevTools doesn’t have.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="api.test now sends Access-Control-Allow-Origin. What does the page print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="With the header, the browser lets the page read the response, so the data arrives and no error is printed. * fits public data; for anything with cookies, send the exact origin (http://localhost:5300) instead."
              />
              <Quiz
                filename="predict.js"
                question="save() rejects twice: once with a catch, once without. What does the Console show, in order?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The handled rejection runs its catch in a microtask. The unhandled one is reported after the microtasks finish and nothing claimed it, so it prints second, with “Uncaught (in promise)” in front."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? It fixes the CORS error with mode: 'no-cors'."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. The CORS line is gone, but the response is opaque: status 0, no readable body, so r.json() fails with a parse error that points nowhere near the cause. The fix is Access-Control-Allow-Origin on api.test."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
