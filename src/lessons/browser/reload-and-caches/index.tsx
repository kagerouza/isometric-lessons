import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ReloadAndCachesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="reload-and-caches.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a file or copy at rest' },
          { swatch: 'bg-micro', label: 'fresh from the server' },
          { swatch: 'bg-webapi', label: 'served without asking' },
          { swatch: 'bg-neutral', label: 'skipped, wiped' },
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
              A reload is not one thing. Each kind decides differently, file by file, whether to use the copy the
              browser already has, ask the server if it is still good, or download it again. And in front of all of
              that may sit a <Term>service worker</Term>, which answers before the HTTP cache is even consulted.
              “I reloaded and still see the old version” is almost always one of these layers doing exactly what it
              was told.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Reload (F5, Ctrl+R)">
                revalidates the page and its no-cache files (304 when unchanged); files still within their max-age
                come straight from memory or disk cache.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Hard reload (Ctrl+Shift+R)">
                ignores the cache for everything the page loads, sends no If-None-Match, and bypasses the service
                worker for that load.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Empty cache and hard reload">
                right-click the reload button with DevTools open. Wipes the HTTP cache first, so even later fetches
                go to the network.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Service worker">
                its own cache, its own rules. Plain reloads go through it; only a hard reload, Unregister or Clear
                site data gets past it.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Reading where a file came from">
            <p>
              The Network panel’s Size column is the answer: a byte count means it came over the wire,{' '}
              <Code>(memory cache)</Code> or <Code>(disk cache)</Code> means the server was never asked, and{' '}
              <Code>(ServiceWorker)</Code> means the worker answered. A 304 in the Status column means the browser
              asked and the copy was still good. Tick <Term>Disable cache</Term> at the top of Network to treat every
              load like a hard reload while DevTools is open; it does not turn off the service worker, which has its
              own switches under Application → Service workers: <Term>Update on reload</Term> (install the new worker
              on every reload) and <Term>Bypass for network</Term>. How the headers decide all this is in the{' '}
              <LessonLink course="web" slug="caching">
                Web platform course on caching
              </LessonLink>
              , and how a worker’s cache and update cycle work in{' '}
              <LessonLink course="web" slug="service-workers">
                service workers
              </LessonLink>
              .
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Read the Size column before blaming the server: (disk cache) and (ServiceWorker) mean it was never asked.',
                'Keep Disable cache ticked while you develop, and remember it does nothing to a service worker.',
                'Use Empty cache and hard reload when files fetched after load might be stale; a hard reload alone doesn’t reach them.',
                'Give HTML no-cache and put long max-age only on files whose name changes when their content does (app.3f9a.js).',
                'For a stuck service worker, use Application → Service workers → Unregister or Clear site data, not more reloads.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="max-age on a file whose name never changes">
                Quiz 1 serves <Code>app.js</Code> with a year of max-age. A normal reload revalidates the page but
                takes app.js from memory without asking, so a fixed app.js never reaches anyone who already has the old
                one. Hash the file name, or use no-cache.
              </Trap>
              <Trap title="It works after a hard reload, so it’s fixed">
                A hard reload hides the problem for you, once. Your users press F5 or just come back, and get the
                cached file or the service worker’s copy. Check with a normal reload, or better, with Disable cache off.
              </Trap>
              <Trap title="What the console shows">
                The sample is a small site served on localhost:5300 and opened in headless Edge. <Code>run.js</Code>{' '}
                drives it over the Chrome DevTools Protocol, the one the DevTools window uses:{' '}
                <Code>page.reload()</Code> is <Code>Page.reload</Code>, with <Code>ignoreCache</Code> for a hard
                reload and <Code>Network.clearBrowserCache</Code> first to empty the cache; the Size-column labels come
                from <Code>fromDiskCache</Code>, <Code>requestServedFromCache</Code> and{' '}
                <Code>fromServiceWorker</Code> on the Network events. <Code>served()</Code> is the test server’s own
                log. Lines starting <Code>browser ·</Code> are the page’s own console messages.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="app.js is served with max-age=31536000. After a normal reload, what did the server get?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The page is no-cache, so it is revalidated (304). app.js is fresh for a year, so it comes from memory cache and the server only sees the request for /. A new app.js would sit on the server unseen."
              />
              <Quiz
                filename="predict.js"
                question="Disable cache is ticked and the page has a service worker. Where do the files come from on reload?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Disable cache turns off the HTTP cache, not the service worker. The worker answers from its own cache as before. Use Bypass for network, a hard reload or Unregister to get past it."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? It caches the HTML page for a day to make navigation faster."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. Following a link to /home now takes the page from disk cache without asking the server, so for a day after each deploy users get the old HTML pointing at old code. Keep HTML on no-cache and cache the hashed assets instead."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
