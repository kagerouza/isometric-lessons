import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function XssLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="xss.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the comment, as it was posted' },
          { swatch: 'bg-macro', label: 'markup the developer wrote, a policy' },
          { swatch: 'bg-micro', label: 'shown as text / blocked in time' },
          { swatch: 'bg-webapi', label: 'comment that became script / read' },
          { swatch: 'bg-neutral', label: 'never runs / at rest' },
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
              A page is HTML the browser parses from top to bottom. When the server pastes stored text into that HTML,
              the parser cannot tell the site’s tags from tags inside the text. A comment containing{' '}
              <Code>{'<script>'}</Code> becomes a script, and it runs in every reader’s browser with the site’s
              origin: the same cookies, the same API, the same page. That is <Term>cross-site scripting</Term> (XSS),
              and the stored kind reaches everyone who opens the page. The fix is the same idea as SQL parameters: keep
              the text as text, by escaping it where it is put into HTML.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Escape on output">
                replace <Code>{'& < > " \''}</Code> with character references when text goes into HTML. Store what
                the user typed; escape when you render it, for the place you render it.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="HttpOnly">
                a cookie flag that hides the cookie from <Code>document.cookie</Code>. The browser still sends it, so a
                script that runs can still act as the reader; it just can’t copy the session elsewhere.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Content-Security-Policy">
                a response header listing which scripts may run. With <Code>{"script-src 'nonce-…'"}</Code>, only
                script tags carrying that per-response random nonce run; injected ones and inline event handlers are
                refused.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Render user text through a template engine or framework that escapes by default; treat every way of switching that off as a review item.',
                'Escape for the context: HTML text and quoted attributes need the five characters; URLs, JavaScript and CSS need their own handling, or better, no user input at all.',
                'Session cookies get HttpOnly, Secure and a SameSite value.',
                'Send a CSP with a fresh nonce per response (or strict hashes) and no unsafe-inline for scripts. Start with Content-Security-Policy-Report-Only to find what it would break.',
                'If users may write rich text, sanitise it with a maintained allowlist sanitiser (DOMPurify, sanitize-html), not a regex.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Escaping on input">
                Escaping before saving breaks the data for every other use (search, exports, JSON APIs) and still
                misses the places that render it raw. Store raw, escape on output.
              </Trap>
              <Trap title="A nonce that never changes">
                The sample’s <Code>r4nd</Code> is fixed so its output is stable. A real nonce is random per response (
                <Code>crypto.randomBytes(16).toString('base64')</Code>); a fixed one is just a password every attacker
                can read. The header in full is in{' '}
                <LessonLink course="web" slug="csp">CSP</LessonLink> in the Web course.
              </Trap>
              <Trap title="Stored, reflected, DOM">
                Stored XSS comes back from the database; reflected XSS comes from the request itself (a search term
                echoed into the page); DOM XSS never reaches the server at all. The next lesson,{' '}
                <LessonLink course="sec" slug="dom-xss">DOM XSS and sinks</LessonLink>, covers that one.
              </Trap>
              <Trap title="What the console shows">
                A Node server on 127.0.0.1, opened in headless Edge. The strict page loads in an iframe of the first,
                so its HttpOnly cookie replaces the first one after the first page’s script ran. Its nonce script
                reports CSP violations itself, because the checker prints the page console, not the browser’s own
                warnings.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this? The name is escaped before it goes into the page."
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation={
                  'No. esc() handles < and > only. In the alt attribute the name’s " closes the value, and onerror="…" becomes a new attribute. /a.png is not an image, so onerror runs. Escape " and \' too (and &), and keep attribute values quoted.'
                }
              />
              <Quiz
                filename="predict.js"
                question="The comment uses an event handler instead of a script tag. What does the page log?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The nonce policy also refuses inline event handlers, reported as script-src-attr. Only a script element carrying the nonce may run. The comment is still unescaped HTML: the policy caught it, the template did not."
              />
              <Quiz
                filename="predict.js"
                question="The session cookie is HttpOnly. What does the injected script manage?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="It cannot read sid, but fetch('/api/me') is a same-origin request, so the browser attaches the cookie and the API answers as the reader. HttpOnly stops the cookie being copied away; it does not stop the script acting while the page is open."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
