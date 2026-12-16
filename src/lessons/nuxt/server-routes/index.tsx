import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ServerRoutesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="server-routes.js"
        steps={steps}
        outputTitle="nuxt"
        legend={[
          { swatch: 'bg-stack', label: 'the request or handler in play' },
          { swatch: 'bg-macro', label: 'a route at rest' },
          { swatch: 'bg-micro', label: 'matched and answered' },
          { swatch: 'bg-webapi', label: 'no match, an error status' },
          { swatch: 'bg-neutral', label: 'not involved' },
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
              A Nuxt app ships with its own server, <Term>Nitro</Term>, built on the h3 library. Files in{' '}
              <Code>server/</Code> become its routes the same way files in <Code>app/pages</Code> become pages: the path
              is the URL. Each file exports a handler that gets an <Code>event</Code> and returns a value. Pages and API
              routes run in the same process, so a page rendering on the server can call its own API without leaving
              it.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Path and method from the file name">
                <Code>server/api/users/[id].get.ts</Code> is <Code>GET /api/users/:id</Code>; without a method suffix,
                a route answers every method.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Middleware">
                <Code>server/middleware/*</Code> runs before every request, pages included. Return nothing to let it
                continue.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Return, don’t send">
                return an object and Nitro sends JSON; throw <Code>createError</Code> and it sends that status.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="In-process $fetch">
                on the server, <Code>$fetch(&apos;/api/…&apos;)</Code> calls the handler directly: no HTTP, and no
                headers from the original request.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Add .get, .post, .delete to route files so each method is a deliberate choice.',
                'Return only the fields the client needs: everything a page fetches during SSR ends up in the HTML.',
                'Throw createError({ statusCode, statusMessage }) for failures the client should see; let other errors become a 500.',
                'Validate the body and query (readValidatedBody, getValidatedQuery with zod or similar): readBody and getQuery trust the client.',
                'On the server, use useFetch or useRequestFetch when the API needs the user’s cookies; plain $fetch doesn’t send them.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Server-side $fetch drops the cookie">
                Checked with this checker: with <Code>user=ana</Code> in the request, <Code>$fetch</Code> in setup
                reached the API with no cookie, while <Code>useRequestFetch()</Code> and <Code>useFetch</Code> passed it
                on. An API that checks the session then answers as if nobody were logged in.
              </Trap>
              <Trap title="A query value can be an array">
                <Code>?q=tea&amp;q=jam</Code> makes <Code>getQuery(event).q</Code> an array, and a missing one is{' '}
                <Code>undefined</Code>. Code that calls <Code>q.toLowerCase()</Code> breaks on input you didn’t expect.
              </Trap>
              <Trap title="An API route is a public endpoint">
                <Code>/api/me</Code> answers anyone who can reach the server, not only your pages. Check who is asking in
                the handler (or in middleware). The{' '}
                <LessonLink course="sec" slug="broken-authorization">
                  broken authorization lesson
                </LessonLink>{' '}
                shows what happens when nobody does.
              </Trap>
              <Trap title="What the console shows">
                The sample is built with real Nuxt 4.7 (production build) and served by Node; the driver sends real HTTP
                requests. <Code>server · </Code> lines come from the middleware: <Code>network</Code> means the request
                had a socket, <Code>in-process</Code> means Nitro called the route directly. Response lines are the
                status and the body (for errors, its statusMessage), printed by <Code>run.js</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this profile page? It only shows the name. Is the password hash in the HTML?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. useFetch puts the whole response in the payload so the browser doesn’t fetch again, and the template showing only the name doesn’t change that: the hash is in the page source. The API itself also hands it to anyone. Return only name (and email if needed) from the route."
              />
              <Quiz
                filename="predict.js"
                question="ping.get.ts exists. What status does a POST to /api/ping get?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The .get suffix limits the route to GET. A POST matches no API route, falls through to the page router, finds no page and gets a 404."
              />
              <Quiz
                filename="predict.js"
                question="What does getQuery return for ?q=tea, ?q=tea&q=jam and no query?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="A repeated key becomes an array, and a missing one is undefined (so JSON leaves q out). Validate the query before using it."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
