import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function DomXssLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="dom-xss.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'the URL, as the reader opened it' },
          { swatch: 'bg-macro', label: 'elements the page has itself' },
          { swatch: 'bg-micro', label: 'a text node: shown, never run' },
          { swatch: 'bg-webapi', label: 'markup from the URL / in its hands' },
          { swatch: 'bg-neutral', label: 'at rest' },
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
              <Term>DOM XSS</Term> happens entirely in the browser. The page’s own JavaScript takes a value the
              attacker controls, such as the URL’s hash or query, <Code>postMessage</Code> data or a stored setting,
              and writes it into a <Term>sink</Term>: an API that parses a string as HTML or runs it as code. The server
              may never see the payload, so server-side escaping and request logs miss it. What matters is the line
              where a string meets a sink.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Sinks that parse">
                <Code>innerHTML</Code>, <Code>outerHTML</Code>, <Code>insertAdjacentHTML</Code>,{' '}
                <Code>document.write</Code>, jQuery’s <Code>.html()</Code> and <Code>$(string)</Code>. A{' '}
                <Code>{'<script>'}</Code> inserted this way does not run, but an element with an event handler does.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Sinks that run">
                <Code>eval</Code>, <Code>new Function</Code>, <Code>setTimeout(string)</Code>, and URLs: an{' '}
                <Code>href</Code> or <Code>location</Code> set to <Code>javascript:…</Code> runs it when followed.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Safe ways in">
                <Code>textContent</Code>, <Code>setAttribute</Code> on non-URL attributes, <Code>createElement</Code>,
                and for links a URL whose protocol you checked is <Code>http:</Code> or <Code>https:</Code>.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="What React does for you">
            <p>
              React puts text children and attribute values in with DOM APIs, never by parsing HTML, so{' '}
              <Code>{'<p>{name}</p>'}</Code> is safe whatever <Code>name</Code> holds. React 19 also replaces a{' '}
              <Code>javascript:</Code> URL in <Code>href</Code> with one that throws{' '}
              <Code>React has blocked a javascript: URL</Code>; earlier versions only warned. The escape hatch is{' '}
              <Code>dangerouslySetInnerHTML</Code>, which is innerHTML by another name: it parses whatever you pass.
              Refs that touch <Code>innerHTML</Code> directly skip React altogether.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Put user text into the page with textContent (or a framework’s text binding), never with innerHTML.',
                'Treat location, document.referrer, postMessage data, localStorage and window.name as untrusted input.',
                'Before using a URL from input as an href or a redirect, parse it with new URL() and allow only http: and https:.',
                'When HTML from users must render, sanitise it with DOMPurify and keep the result away from other sinks.',
                'Search diffs for innerHTML, dangerouslySetInnerHTML, insertAdjacentHTML, eval and javascript: before approving.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Trusted Types">
                Chromium browsers can enforce <Code>{"require-trusted-types-for 'script'"}</Code> through CSP: string
                assignments to sinks then throw unless they went through a policy you wrote. It turns every sink into a
                visible, reviewable call.
              </Trap>
              <Trap title="Encoding is not escaping">
                The hash arrived percent-encoded, which looks safe until the code decodes it. <Code>encodeURIComponent</Code>{' '}
                makes text safe inside a URL, not inside HTML.
              </Trap>
              <Trap title="What the console shows">
                The page is served over http://localhost and opened in headless Edge. It sets its own hash with{' '}
                <Code>history.replaceState</Code> to stand in for the link the reader clicked. The handler’s line prints
                last because the image’s error event fires after the script ends. Stored XSS from the server is in{' '}
                <LessonLink course="sec" slug="xss">the previous lesson</LessonLink>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="Two strings go in through innerHTML. What is logged?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="A script element created by innerHTML is marked as already started, so it never runs. The img is a normal element: it requests x, fails, and its onerror runs after the current script finishes. Blocking script tags is not enough."
              />
              <Quiz
                filename="predict.html"
                question="Would you approve this sanitiser for user bios?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. The regex removes script tags, which innerHTML would not have run anyway, and leaves the img with its handler. There are dozens of other elements and attributes that run code; use DOMPurify, or render the bio as text."
              />
              <Quiz
                filename="predict.html"
                question="A ?next= link becomes the Back button. What is logged?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="safe() correctly says the URL is not http or https, but the code sets href and clicks before anyone checks. Following a javascript: URL runs it, so ran appears. Check the protocol first, and fall back to a fixed path when it fails."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
