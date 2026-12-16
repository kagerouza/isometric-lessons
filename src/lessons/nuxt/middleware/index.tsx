import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function MiddlewareLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="middleware.js"
        steps={steps}
        outputTitle="nuxt"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'at rest' },
          { swatch: 'bg-micro', label: 'let through, rendered' },
          { swatch: 'bg-webapi', label: 'redirected or refused' },
          { swatch: 'bg-neutral', label: 'skipped' },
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
              Nuxt has two kinds of middleware that look alike and run in different places.{' '}
              <Term>Server middleware</Term> (<Code>server/middleware</Code>) runs in Nitro for every HTTP request: pages,
              API routes, even <Code>/favicon.ico</Code>. <Term>Route middleware</Term> (<Code>app/middleware</Code>) runs
              in the Vue router before a page renders, on the server for the first load and in the browser for every
              navigation after it. It never sees API requests.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="server/middleware/*.ts">
                every request, in Nitro. Return nothing to let it through.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="app/middleware/x.global.ts">
                every route, before the page’s own middleware, on server and browser.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="app/middleware/x.ts">
                only on pages that name it in <Code>{"definePageMeta({ middleware: 'x' })"}</Code>.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="navigateTo / abortNavigation">
                returned from route middleware: redirect (a 302 on the server) or stop with an error (its status on the
                server).
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Return navigateTo(…) or abortNavigation(…) from route middleware; return nothing to continue.',
                'A global redirect must skip its own target: if (to.path === \'/login\') return.',
                'Protect API routes on the server (server middleware or the handler); route middleware only guards pages.',
                'Keep server middleware cheap: it runs for every request, assets and API calls included.',
                'Remember route middleware runs in the browser too: read cookies with useCookie, not from the request.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A redirect loop on the server">
                A global middleware that sends everyone to <Code>/login</Code>, including visitors already on{' '}
                <Code>/login</Code>, doesn’t just bounce the browser: the server resolves the redirect inside the same
                request and runs the middleware again, forever. Without the demo’s cap, the server process ran out of
                memory after about 30 seconds.
              </Trap>
              <Trap title="A guarded page, an open API">
                Hiding <Code>/admin</Code> behind route middleware does nothing for <Code>/api/admin/users</Code>. Anyone
                can call the API directly; check the user in the handler too.
              </Trap>
              <Trap title="Client-side is advice">
                After the first load, route middleware runs in the browser, where the visitor controls the code. It
                decides what to show; the server decides what data to give.
              </Trap>
              <Trap title="What the console shows">
                The sample is built with real Nuxt 4.7 (production build), served by its Node server and opened in
                headless Edge. <Code>server · </Code> lines come from Nitro’s process (both kinds of middleware on the
                first load), <Code>browser · </Code> lines from Edge. The other lines come from <Code>run.js</Code>, the
                driver.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? What happens on a request for / without a cookie?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The middleware redirects /login to /login too. On the server Nuxt resolves the redirect within the same request and runs the middleware again for /login, over and over: only the demo's cap stops it. Without it the request never ends. Skip the target: if (to.path === '/login') return."
              />
              <Quiz
                filename="predict.js"
                question="A user without the admin role requests /admin. What status comes back, and does the page’s setup run?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="403. abortNavigation with an error stops the navigation before the page is created, so setup never logs, and on the server the response gets the error's status."
              />
              <Quiz
                filename="predict.js"
                question="One request for /. How many times does the server middleware run?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Twice. The page request runs it, and useFetch('/api/menu') during the server render is a request to Nitro too (handled in the same process, but through the same middleware). Count that in anything the middleware does: logging, rate limits, auth lookups."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
