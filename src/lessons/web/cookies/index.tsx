import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function CookiesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="cookies.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'cookie or request in focus' },
          { swatch: 'bg-macro', label: 'stored in the jar' },
          { swatch: 'bg-micro', label: 'visible / sent' },
          { swatch: 'bg-neutral', label: 'hidden / held back' },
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
              A cookie is a small value the <em>server</em> asks the browser to keep, with <Code>Set-Cookie</Code>.
              The browser files it in a <Term>cookie jar</Term> keyed by site, and from then on it decides, on every
              request, which cookies ride along in the <Code>Cookie</Code> header. The attributes on each cookie are the
              rules for that decision. A <Term>session</Term> is nothing more than one of those cookies holding an id the
              server can look up.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Sent">
                every cookie whose domain, path and attributes match the request, oldest first within the same path
                length, longer paths first.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Hidden from scripts">
                <Code>HttpOnly</Code> cookies never appear in <Code>document.cookie</Code> and cannot be overwritten
                from it. They are still sent.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Attributes">
                <Code>Path</Code> narrows where it goes, <Code>Secure</Code> needs HTTPS (or localhost),{' '}
                <Code>SameSite</Code> decides cross-site requests, <Code>Max-Age</Code>/<Code>Expires</Code> decide when
                it dies.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Only the server sets HttpOnly cookies; scripts can neither read nor replace them.',
                'A cookie without Max-Age or Expires is a session cookie: it is gone when the browser session ends.',
                'To delete a cookie, set it again with the same name, path and domain and Max-Age=0.',
                'SameSite defaults to Lax: a cookie without SameSite is not sent on cross-site fetches, only on top-level navigations.',
                'SameSite=None must be paired with Secure, and is the only way a cookie rides on a cross-site fetch.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="localhost is not a real test of Secure">
                Browsers treat http://localhost as a secure context, so <Code>Secure</Code> cookies work there over plain
                http. Deployed on a non-HTTPS host, the same cookies are silently dropped.
              </Trap>
              <Trap title="Two cookies with one name">
                <Code>id=root</Code> and <Code>id=api; Path=/api</Code> are different cookies. A request to{' '}
                <Code>/api</Code> sends both, and many servers just read the first.
              </Trap>
              <Trap title="HttpOnly is not CSRF protection">
                HttpOnly stops scripts from <em>reading</em> the session. A cross-site form can still make the browser{' '}
                <em>send</em> it; that is what <Code>SameSite</Code> and CSRF tokens are for.
              </Trap>
              <Trap title="What the console shows">
                The server echoes the Cookie header it received, so the page prints every line in order. Run in
                headless Edge against a local Node server; output is identical on every run.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The page tries to overwrite both cookies from JavaScript. What do the script and the server see?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="theme is a plain cookie, so the script replaces it with light. sid is HttpOnly: the script can neither read it nor overwrite it, so document.cookie = 'sid=stolen' is silently ignored and the server still gets sid=42."
              />
              <Quiz
                filename="predict.js"
                question="Two cookies are both called id, one with Path=/api. What does each reader get?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The page lives at /, so document.cookie and /me only match id=root. /api/me matches both paths, and the longer path is listed first: id=api; id=root."
              />
              <Quiz
                filename="predict.js"
                question="Four cookies are set on 127.0.0.1. A page on localhost then fetches 127.0.0.1 with credentials. Which cookies arrive?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="localhost and 127.0.0.1 are different sites, so this fetch is cross-site. plain has no SameSite and defaults to Lax; Lax and Strict are never sent on a cross-site fetch. Only SameSite=None; Secure rides along."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
