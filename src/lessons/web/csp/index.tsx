import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function CspLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="csp.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'in focus / in flight' },
          { swatch: 'bg-macro', label: 'policy in force' },
          { swatch: 'bg-micro', label: 'allowed, ran' },
          { swatch: 'bg-webapi', label: 'blocked' },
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
              <Term>Content Security Policy</Term> is an allow-list the server sends with the page. Before the browser
              runs any script, it asks the policy: is this code vouched for? Files are judged by where they come from
              (<Code>'self'</Code>, a host). Inline code is judged by a <Term>nonce</Term>: a random token in the header
              that must match the <Code>nonce</Code> attribute on the <Code>&lt;script&gt;</Code>. Injected code cannot
              know this response’s nonce, so even when an attacker gets markup onto the page, it does not run.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Runs">
                a <Code>&lt;script&gt;</Code> whose nonce matches; a file from a source the policy lists; with{' '}
                <Code>'strict-dynamic'</Code>, scripts that a trusted script creates.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Blocked">
                inline scripts without the nonce, inline event handlers (<Code>onclick="…"</Code>),{' '}
                <Code>javascript:</Code> URLs, and string-to-code calls like <Code>eval</Code> and{' '}
                <Code>new Function</Code>.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Reported">
                each block fires <Code>securitypolicyviolation</Code> on the document. With{' '}
                <Code>'report-sample'</Code> the event carries the first 40 characters of the blocked code.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Generate a new random nonce for every response. A fixed nonce, like the one in this sample, is only good for stable output.',
                "Once a nonce or hash is present, 'unsafe-inline' is ignored: browsers that understand nonces stop trusting inline code wholesale.",
                "'strict-dynamic' trusts scripts created by an already trusted script and ignores host and 'self' sources.",
                'A <meta http-equiv="Content-Security-Policy"> works for script-src, but cannot set frame-ancestors or reporting, and only applies after it is parsed.',
                'Roll out with Content-Security-Policy-Report-Only first: violations are reported, nothing is blocked.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A trusted script can still inject">
                Code that a nonce script creates with <Code>textContent</Code> is a new inline script, and it is blocked
                unless the policy has <Code>'strict-dynamic'</Code>. Prefer loading a file over building code strings.
              </Trap>
              <Trap title="Inline handlers in templates">
                Server templates full of <Code>onclick="…"</Code> break under a strict policy. Move them to{' '}
                <Code>addEventListener</Code> in a script file; there is no nonce for attributes.
              </Trap>
              <Trap title="Caching a page with a nonce">
                If a CDN caches the HTML, every visitor gets the same nonce, and it is no longer secret. Do not cache
                nonce pages publicly, or use hashes of fixed inline scripts instead.
              </Trap>
              <Trap title="What the console shows">
                The <Code>server · </Code> line is the Node server; <Code>browser · </Code> lines are the page’s console
                in headless Edge. Only the request for <Code>/</Code> is logged, because later requests interleave
                with the browser’s console in a different order on each run.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The policy adds 'strict-dynamic'. Does the injected script run? Does /app.js?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="'strict-dynamic' passes trust on: a script created by the nonce script runs. But it also makes the browser ignore 'self' and host sources, so /app.js, which has no nonce, is blocked."
              />
              <Quiz
                filename="predict.html"
                question="The policy lists both a nonce and 'unsafe-inline'. What is logged?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="When a nonce is present, 'unsafe-inline' is ignored. The script without the nonce is blocked, and so is the onclick handler, so the click logs nothing. Only the two nonce scripts run."
              />
              <Quiz
                filename="predict.html"
                question="A nonce script calls eval, new Function and JSON.parse. What happens to each?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Turning strings into code needs 'unsafe-eval', even inside a trusted script, so eval and new Function throw EvalError. JSON.parse only parses data, so it is allowed."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
