import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ServiceWorkersLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="service-workers.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'current state / request' },
          { swatch: 'bg-macro', label: 'worker and its cache' },
          { swatch: 'bg-micro', label: 'done / answered' },
          { swatch: 'bg-webapi', label: 'not found' },
          { swatch: 'bg-neutral', label: 'page, server, not yet' },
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
              A <Term>service worker</Term> is a script the browser runs on its own thread, outside any page, for one
              origin and path scope. Once it <Term>controls</Term> a page, every request that page makes turns into a{' '}
              <Code>fetch</Code> event in the worker first. The worker can answer it itself, answer from a{' '}
              <Term>cache</Term>, or pass it to the network. It is a proxy you install into the browser, and it keeps
              running for later visits after the page is closed.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Lifecycle">
                installing → installed → activating → activated. <Code>install</Code> prepares (fill caches),{' '}
                <Code>activate</Code> cleans up (delete old caches). A failed install throws the new worker away.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Control">
                a page keeps the controller it loaded with. The first visit has none; it gets one on reload, or at once
                if the worker calls <Code>clients.claim()</Code>.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="fetch">
                <Code>event.respondWith(promise)</Code> takes over the response. Without it, the request goes to the
                network as if the worker were not there.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Service workers need a secure context: HTTPS, or http://localhost while developing.',
                'A new version installs alongside the old one and waits until no page uses the old one, unless it calls self.skipWaiting().',
                'respondWith must be called during the fetch event’s dispatch. Microtasks still count; a timer or a network await does not.',
                'waitUntil keeps the worker alive and in its current state until the promise settles.',
                'The worker has no DOM and no localStorage. It talks to pages with postMessage and stores data in the Cache API or IndexedDB.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Registered is not controlling">
                After the first <Code>register()</Code> the page is still uncontrolled, even once{' '}
                <Code>navigator.serviceWorker.ready</Code> resolves. Its own fetches skip the worker until a reload or{' '}
                <Code>clients.claim()</Code>.
              </Trap>
              <Trap title="The stuck new version">
                A deploy ships a new <Code>sw.js</Code>, but users keep the old one: the new worker sits in waiting while
                any tab still uses the old one. Closing every tab, or <Code>skipWaiting()</Code>, lets it activate.
              </Trap>
              <Trap title="Cache keys include the query string">
                <Code>caches.match('/a?v=2')</Code> does not find <Code>/a</Code>. Pass{' '}
                <Code>{'{ ignoreSearch: true }'}</Code> or store the exact URLs you will request.
              </Trap>
              <Trap title="What the console shows">
                The page runs in headless Edge with a fresh profile, served by a local server that only knows{' '}
                <Code>/</Code> and <Code>/sw.js</Code>; any other path is a 404 unless the worker answers it. The order
                of the logs was the same on every run.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="The worker answers every fetch. After ready resolves, is the page controlled, and what does fetch('/x') return?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="ready resolves once the worker is active, but this page loaded before any worker existed and nobody called clients.claim(). It stays uncontrolled, so fetch('/x') goes straight to the server, which has no /x."
              />
              <Quiz
                filename="predict.html"
                question="The worker calls respondWith at once for /now, and after a timer for /late. What does the page get?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="By the time the timer fires, the fetch event has finished dispatching and the browser has already sent the request to the network. The late respondWith throws inside the worker and /late is the server’s 404."
              />
              <Quiz
                filename="predict.html"
                question="Cache /a, then look up /a?v=2 with and without ignoreSearch."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Cache lookups compare the whole URL, query string included, so the strict match is undefined. ignoreSearch drops the query from the comparison and finds the A response."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
