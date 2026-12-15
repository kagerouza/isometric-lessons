import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function SsrfLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="ssrf.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the URL, as it arrived' },
          { swatch: 'bg-macro', label: 'code you wrote / the key at rest' },
          { swatch: 'bg-micro', label: 'a check that held / served as intended' },
          { swatch: 'bg-webapi', label: 'fooled, reached, leaked' },
          { swatch: 'bg-neutral', label: 'no check / at rest' },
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
              Any feature that fetches a URL for the user (link previews, webhooks, “import from URL”, PDF renderers,
              image proxies) makes your server a client that the user steers. Your server sits inside the network: it
              can reach admin APIs on localhost, databases, other services and the cloud metadata endpoint at{' '}
              <Code>169.254.169.254</Code>, none of which the user can reach. <Term>Server-side request forgery</Term>{' '}
              (SSRF) is the user borrowing that position. The <Term>open redirect</Term> is its cousin: your site lends
              its trusted name to send someone else somewhere you never meant.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="The URL">
                is a string the user controls, and many strings mean the same place: <Code>127.1</Code>,{' '}
                <Code>2130706433</Code>, <Code>[::1]</Code>, <Code>LOCALHOST</Code>, a DNS name that resolves to{' '}
                <Code>10.0.0.5</Code>, or a public site that answers with a redirect.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="The fix">
                decide on the parsed URL, not its text: an allow-list of hosts (and scheme and port), then resolve the
                name and refuse private addresses, connect to the address you checked, and don’t follow redirects.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="What it protects">
                services that trust their network instead of asking who is calling: an internal API, a metadata service
                that hands out cloud credentials, a database’s HTTP port.
              </KeyItem>
            </KeyList>
            <p>
              In the sample everything runs on <Code>127.0.0.1</Code>: the admin API and the app are two local{' '}
              <Code>http</Code> servers. Real DNS can’t make a name public on this machine, so the fixed version looks
              names up in a small fake DNS table (<Code>203.0.113.7</Code> is a documentation address standing in for a
              public one) and connects to the local port behind that name. The checks around it are real code.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Never fetch a user-supplied URL from inside your network without an allow-list of hosts. Blocklists lose to the next spelling.',
                'Parse once with new URL() and make every decision on the parsed result, the same one you connect with.',
                'Resolve the host, refuse loopback, private, link-local and unique-local addresses (IPv4 and IPv6), then connect to that exact address so a second DNS answer can’t differ.',
                'Turn redirects off (redirect: \'manual\') and treat a 3xx as a refusal, or run every hop through the same checks.',
                'Internal services should still require authentication. SSRF is worst against things that trust their network.',
                'For ?next= after login, resolve it against your own origin and keep only the path if the host is still yours. Otherwise go to /.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Checking the address, then letting fetch look it up again">
                <Code>dns.lookup(host)</Code> says public, then <Code>fetch(url)</Code> resolves the name again and gets{' '}
                <Code>127.0.0.1</Code>: DNS rebinding. Connect to the address you checked (pass it as the host with the
                original <Code>Host</Code> header, or give the HTTP client a custom <Code>lookup</Code>). Node’s{' '}
                <Code>net.BlockList</Code> can hold the private ranges for the check.
              </Trap>
              <Trap title="startsWith('/') is not a relative path">
                Browsers read <Code>//evil.example</Code> as “same scheme, other host”, and treat <Code>/\evil.example</Code>{' '}
                the same way. The second quiz shows both getting through. Resolve with <Code>new URL(next, origin)</Code>{' '}
                and compare the host, as <Code>safeNext</Code> does.
              </Trap>
              <Trap title="The response is not the only leak">
                Even if you never show the body, timings, status codes and error messages tell an attacker which
                internal ports are open. Return one generic error for every refusal and failure.
              </Trap>
              <Trap title="An open redirect on an allowed host">
                Step 8 is the two bugs together: an allow-listed host with an open redirect sends the fetch anywhere.
                That is why redirects stay off even for hosts you trust. Treat the redirect like the other places user
                input steers your code, such as <LessonLink course="sec" slug="path-traversal">paths and commands</LessonLink>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Would you approve this webhook URL check? It parses the URL and refuses internal hosts."
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Parsing does catch 127.1 (the parser turns it into 127.0.0.1). But [::1] is loopback over IPv6, and 169.254.169.254 is the cloud metadata service, which hands out credentials. Neither is on the list, and a DNS name pointing inside would pass too. Use an allow-list and check the resolved address."
              />
              <Quiz
                question="A ?next= check that keeps only paths starting with /: where does the browser land?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="https://evil.example doesn't start with a slash, so it becomes /. But //evil.example is a scheme-relative URL, and the URL parser turns the backslash in /\evil.example into a slash for http and https. Both start with / and both leave the site."
              />
              <Quiz
                question="fetch and a redirect: what does this print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="fetch follows redirects by default (redirect: 'follow', up to 20 hops). The final response is the admin API's 200, r.redirected is true, and the body is the key. Any check made on the first URL never saw the second."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
