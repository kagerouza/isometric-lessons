import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ApplicationPanelLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="application-panel.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a header or entry at rest' },
          { swatch: 'bg-micro', label: 'stored, sent, readable' },
          { swatch: 'bg-webapi', label: 'hidden from scripts' },
          { swatch: 'bg-neutral', label: 'cleared, gone' },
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
              The <Term>Application</Term> panel is the browser’s filing cabinet for one site: cookies, local and
              session storage, IndexedDB, the Cache API, service workers. The page’s JavaScript only sees part of
              it (<Code>document.cookie</Code> hides HttpOnly cookies, for a start), so when “the user is logged in but
              the app says they aren’t”, this panel is where you find out what the browser actually holds.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Cookies">
                one row per cookie with every flag: HttpOnly, Secure, SameSite, Expires, Domain, Path. Double-click a
                value to edit it, select a row and press Delete to remove it.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="HttpOnly">
                stored and sent, but invisible to scripts. Only this table and the Network panel show it.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Local and session storage">
                string key-value pairs per origin, readable by any script on the page and never sent to a server.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Clear site data">
                Storage → Clear site data: everything for this origin at once, with checkboxes for what to keep.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Reading the Cookies table">
            <p>
              Pick the origin under Cookies in the sidebar. An empty Expires column reads <Code>Session</Code>: the
              cookie dies with the browser session. A cookie you expected but can’t find was probably refused: open
              the response that set it in Network, Cookies tab: each refused Set-Cookie is highlighted, with the
              reason in its tooltip (Secure over http, a Domain that doesn’t match, SameSite=None without Secure). The
              other way round, the same tab on a request lists the cookies that were sent; tick “show filtered out
              request cookies” to see the ones left out, and why. The Storage pane above shows how much the origin
              uses. What each flag means and why it exists is covered in{' '}
              <LessonLink course="web" slug="cookies">
                the Web platform course on cookies
              </LessonLink>
              , and the trade-offs between storage APIs in{' '}
              <LessonLink course="web" slug="browser-storage">
                browser storage
              </LessonLink>
              .
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Check the Application → Cookies table, not document.cookie, to know what the browser holds.',
                'When a cookie is missing, look at the Set-Cookie response’s Cookies tab in Network for the reason it was refused.',
                'Keep session tokens in HttpOnly cookies; anything in localStorage is readable by every script on the page.',
                'Reproduce “fresh user” bugs with Clear site data, not by deleting a single cookie.',
                'Use an incognito window when you need a clean profile without losing your own session.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Secure works on localhost and nowhere else over http">
                Chrome treats <Code>http://localhost</Code> as a secure context, so a Secure cookie sticks there and
                is refused on any other http address. Quiz 1 shows the same login on <Code>shop.test</Code> losing its
                cookie.
              </Trap>
              <Trap title="JavaScript can’t overwrite an HttpOnly cookie">
                Writing <Code>document.cookie = 'sid=…'</Code> when an HttpOnly <Code>sid</Code> exists is silently
                ignored. Logging out has to happen on the server, with a Set-Cookie that expires it.
              </Trap>
              <Trap title="What the console shows">
                The sample is a small site served on localhost:5300 and opened in headless Edge. <Code>run.js</Code>{' '}
                reads it over the Chrome DevTools Protocol, the one the DevTools window uses:{' '}
                <Code>page.cookies()</Code> is <Code>Network.getCookies</Code> (the Cookies table),{' '}
                <Code>page.clearSiteData()</Code> is <Code>Storage.clearDataForOrigin</Code> with every storage type,
                and a request’s <Code>blockedCookies</Code> come from <Code>Network.responseReceivedExtraInfo</Code>,
                the event behind the Cookies tab’s warnings. Lines starting <Code>browser ·</Code> are the page’s own
                console messages.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The same Secure cookie is set on http://localhost and on http://shop.test. Which tab keeps it?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="localhost counts as a secure context, so the Secure cookie is stored. shop.test over plain http doesn’t, so the browser refuses it, and the login response records why: SecureOnly."
              />
              <Quiz
                filename="predict.js"
                question="A script tries to replace an HttpOnly session cookie. What does it read back, and what is stored?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The script can’t see sid, and the browser refuses to let it overwrite an HttpOnly cookie, so the write does nothing: document.cookie is empty and the table still holds sid=42."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? It keeps the API token in localStorage so the app can attach it to every request."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. Any script running on the page, an analytics tag or an injected one, reads it with one expression. An HttpOnly cookie keeps the token away from scripts; see the XSS lesson in the Security course."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
