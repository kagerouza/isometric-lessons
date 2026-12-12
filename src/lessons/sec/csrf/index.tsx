import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function CsrfLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="csrf.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the attacker’s page and its request' },
          { swatch: 'bg-macro', label: 'cookie in the jar, a check in place' },
          { swatch: 'bg-micro', label: 'the bank’s money / refused in time' },
          { swatch: 'bg-webapi', label: 'cookie that rode along / money moved' },
          { swatch: 'bg-neutral', label: 'left out / not deployed' },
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
              A browser attaches a site’s cookies to every request to that site, including requests another site
              starts: a form post, an image, a link. A server that trusts the session cookie alone cannot tell the
              reader’s own click from a page elsewhere that made the browser send the same request. That is{' '}
              <Term>cross-site request forgery</Term> (CSRF). The attacker never sees the cookie or the response; they
              only need the side effect. Two defences work together: cookies that stay home on cross-site requests, and
              a check that the request came from the site’s own page.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="SameSite">
                a cookie attribute. <Code>Strict</Code>: only on same-site requests. <Code>Lax</Code>: also on
                top-level GET navigations from other sites, never on cross-site POSTs, iframes or fetches.{' '}
                <Code>None</Code> (requires <Code>Secure</Code>): always.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Site, not origin">
                a site is the scheme plus the registrable domain (<Code>bank.com</Code>). Ports and subdomains don’t
                count, so <Code>localhost:3001</Code> and <Code>blog.bank.com</Code> are same-site with the bank.
                Different hosts, like <Code>localhost</Code> and <Code>127.0.0.1</Code> here, are different sites.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="A token or the Origin header">
                a CSRF token is a secret the server stores with the session and puts in its own forms; other sites
                cannot read it. Checking that <Code>Origin</Code> (or <Code>Sec-Fetch-Site</Code>) names your own site
                does the same job for browsers that send it.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Session cookies are HttpOnly, Secure and SameSite=Lax at least; Strict where losing the session on links from other sites is acceptable.',
                'Every request that changes state checks a CSRF token or the Origin header, in middleware, not per route.',
                'Never change state on GET: Lax sends cookies on top-level GET navigations from other sites, and links, images and prefetches all make GETs.',
                'Don’t rely on browser defaults: set SameSite explicitly on every cookie you create.',
                'APIs authenticated by an Authorization header instead of cookies are not exposed to CSRF, because a browser never adds that header by itself.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="CORS is not CSRF protection">
                CORS controls who may read a response. A form post is sent without asking, and the damage is done
                before anyone reads anything. See{' '}
                <LessonLink course="web" slug="cors">CORS</LessonLink> in the Web course.
              </Trap>
              <Trap title="Subdomains you don’t control">
                Same-site includes every subdomain of the registrable domain. A user-content subdomain or a forgotten
                marketing page on it can post with Lax cookies attached. Keep tokens even with SameSite.
              </Trap>
              <Trap title="XSS beats every CSRF defence">
                A script running in your own page is same-site and can read the token from the form.{' '}
                <LessonLink course="sec" slug="xss">Fix XSS first</LessonLink>.
              </Trap>
              <Trap title="What the console shows">
                One Node server on 127.0.0.1, opened in headless Edge as http://localhost (the bank) and
                http://127.0.0.1 (the attacker). Chromium accepts Secure cookies on http://localhost, which is how{' '}
                <Code>SameSite=None</Code> works here without TLS. The token is a constant so the output is stable.
                Cookie basics are in <LessonLink course="web" slug="cookies">cookies</LessonLink>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The blog runs on another port of the same host and posts to the bank. Which cookies arrive?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Two ports on localhost are two origins but one site, so the post is same-site and the Lax cookie goes along. SameSite does nothing against pages on your own site; a token or an Origin check does."
              />
              <Quiz
                filename="predict.js"
                question="The cookie has no SameSite attribute, and the attacker posts within seconds of login. What arrives?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Chromium treats a cookie without SameSite as Lax, but sends it on top-level cross-site POSTs for its first two minutes so older login flows keep working. Firefox and Safari don't apply Lax by default at all. Set SameSite yourself."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this? Transfers moved to GET, and the session cookie is Lax."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. Lax sends cookies on top-level GET navigations from other sites, so a link or a script that sets location transfers money as the reader. State changes belong on POST (or PUT, DELETE) with a token or Origin check."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
