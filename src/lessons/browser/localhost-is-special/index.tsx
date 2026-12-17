import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function LocalhostIsSpecialLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="localhost-is-special.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a file or header at rest' },
          { swatch: 'bg-micro', label: 'available, kept' },
          { swatch: 'bg-webapi', label: 'missing, rejected' },
          { swatch: 'bg-neutral', label: 'not looked at yet' },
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
              Many browser features need a <Term>secure context</Term>: a page served over HTTPS, so nobody on the
              network can read or change it. Browsers make one exception: <Code>http://localhost</Code>,{' '}
              <Code>http://127.0.0.1</Code> and other loopback addresses count as secure, because the traffic never
              leaves your machine. That exception is why a feature can work in development and break the moment the
              same code is opened under any other name over http.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Secure context">
                <Code>isSecureContext</Code> in the console. True for https:// and for loopback over http; false for
                a LAN IP, a <Code>.test</Code> or <Code>.local</Code> name, or staging over http.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Secure-only APIs">
                crypto.subtle, service workers, the async clipboard, getUserMedia (camera and microphone), Web
                Bluetooth and USB, and more. In an insecure context they’re simply missing, not erroring.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Secure cookies">
                a cookie with <Code>Secure</Code> set over http is rejected, except on localhost. Its other rules are
                in the Web course’s{' '}
                <LessonLink course="web" slug="cookies">
                  cookies
                </LessonLink>{' '}
                lesson.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Permissions">
                camera, microphone, notifications and geolocation prompts are tied to the origin: allowing localhost
                allows nothing for your LAN IP.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Reading it in DevTools">
            <p>
              Type <Code>isSecureContext</Code> in the console first; it settles the question in one line. The
              Application panel’s frame view (Frames → top) shows the origin and whether it’s a secure context, with
              the reason. For cookies, the Network panel’s Cookies tab on the response lists every cookie the server
              tried to set; one with a yellow warning was blocked, and hovering it gives the reason (here: Secure
              over an insecure connection). The Application panel’s Cookies view only lists cookies that were stored,
              so a rejected one is simply absent there. The Issues panel collects the same warnings for the whole
              page.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'When something works on localhost and fails elsewhere, check isSecureContext and the Network Cookies tab before touching the code.',
                'Test on a phone through HTTPS: a tunnel, or a local certificate with mkcert, not http://192.168.x.x.',
                'Run staging on HTTPS, like production; a http staging server tests a different browser.',
                'Feature-detect secure-only APIs ("serviceWorker" in navigator) and fail with a clear message instead of a TypeError.',
                'Chrome’s “Insecure origins treated as secure” flag is fine for a quick check on your own machine, never as the fix.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The name decides, not the IP">
                shop.test and dev.test resolve to 127.0.0.1 here, the same address as localhost, and still aren’t
                secure (quiz 1). The browser looks at the URL’s host name, not where the packets end up.
              </Trap>
              <Trap title="Missing APIs fail far from the cause">
                <Code>navigator.clipboard</Code> is undefined on http, so a copy button throws “Cannot read properties
                of undefined (reading 'writeText')” (quiz 2). Nothing in the message says “insecure context”.
              </Trap>
              <Trap title="localhost cookies are shared across ports">
                Cookies ignore the port: <Code>localhost:3000</Code> and <Code>localhost:5173</Code> see each other’s
                cookies, so two local apps can log each other out. Production subdomains don’t behave like that.
              </Trap>
              <Trap title="What the console shows">
                The sample is a small site served on port 5300 and opened in headless Edge, which maps every{' '}
                <Code>*.test</Code> name to 127.0.0.1, so shop.test is the same server over the same plain http. The{' '}
                <Code>// @header:</Code> line makes the server send the Set-Cookie header. <Code>page.cookies()</Code>{' '}
                is <Code>Network.getCookies</Code> for the page’s origin, what the Application panel’s Cookies view
                lists.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The same page is opened as http://127.0.0.1 and as http://dev.test (which resolves to 127.0.0.1). Which is a secure context?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="127.0.0.1 is a loopback address, trusted like localhost. dev.test points to the same machine, but the browser doesn’t trust a name just because it resolves locally."
              />
              <Quiz
                filename="predict.js"
                question="The shop is opened over http://shop.test and the user clicks Copy code. What happens?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="navigator.clipboard exists only in secure contexts, so it’s undefined here and the handler throws. The promise from the async handler rejects and nobody catches it, hence Uncaught (in promise)."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? It registers a service worker for offline support and says it works on localhost. QA tests on http://staging.test."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. navigator.serviceWorker is missing outside secure contexts, so register throws and nothing after it runs. Guard it with 'serviceWorker' in navigator, and put staging on HTTPS so QA tests what users get."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
