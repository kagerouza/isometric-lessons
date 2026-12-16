import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function FileBasedRoutingLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="file-based-routing.js"
        steps={steps}
        outputTitle="nuxt"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a file or route at rest' },
          { swatch: 'bg-micro', label: 'matched, rendered' },
          { swatch: 'bg-webapi', label: 'rendered again, or empty' },
          { swatch: 'bg-neutral', label: 'no match' },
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
              A Vue app with Vue Router has a router file you write by hand. Nuxt writes it for you: at build time it
              reads <Code>app/pages</Code> and turns every <Code>.vue</Code> file into a route. The file’s path is the
              URL, square brackets are parameters, and a page next to a folder of the same name is a <Term>parent</Term>{' '}
              whose children render inside its <Code>{'<NuxtPage />'}</Code>. The same table runs on the server for the
              first request and in the browser for every link after it.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Paths from files">
                <Code>index.vue</Code> is the folder’s own URL, <Code>[id].vue</Code> a parameter,{' '}
                <Code>[[lang]]</Code> an optional one, <Code>[...slug].vue</Code> everything that’s left, as an array.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Ranked, not listed">
                the router sorts routes by how specific they are: <Code>/posts/new</Code> beats{' '}
                <Code>/posts/:id</Code>, and a catch-all always comes last.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Nested by naming">
                <Code>users.vue</Code> plus a <Code>users/</Code> folder makes a parent and its children; without{' '}
                <Code>{'<NuxtPage />'}</Code> in the parent, the children never show.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Two sides">
                the first page renders on the server and hydrates in the browser (setup runs on both). After that,{' '}
                <Code>NuxtLink</Code> navigates in the browser alone. The <LessonLink course="vue" slug="ssr-and-hydration">Vue SSR lesson</LessonLink>{' '}
                shows what hydration checks.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Name files for the URL you want; read parameters with useRoute().params, not by parsing the path.',
                'A parent page must render <NuxtPage /> where its child goes, or the child is silently missing.',
                'Add folder/index.vue when the parent URL itself should show something in the child slot.',
                'Handle unknown URLs with app/error.vue (or a catch-all that sets a 404 status), not with a page called 404.vue.',
                'Use NuxtLink for links inside the app, so navigation stays in the browser instead of loading a new page.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="pages/404.vue is just /404">
                It becomes a route like any other file. An unknown URL still gets Nuxt’s error page with status 404,
                and your page is only shown to people who type /404. Use <Code>app/error.vue</Code> for the not-found
                page.
              </Trap>
              <Trap title="A catch-all answers 200">
                <Code>[...slug].vue</Code> catches every unknown URL and, unless you say otherwise, returns status 200,
                so crawlers index your not-found page. Throw <Code>{"createError({ statusCode: 404 })"}</Code> there, or
                set the status.
              </Trap>
              <Trap title="Setup runs twice on the first page">
                Code in a page’s setup runs on the server and again during hydration. Logging, counters and fetches
                there happen twice; the data lessons show how <Code>useFetch</Code> avoids the second request.
              </Trap>
              <Trap title="What the console shows">
                The sample is built with real Nuxt 4.7 (production build), served by its Node server and opened in
                headless Edge. Lines are marked by where they ran: <Code>server · </Code>, <Code>browser · </Code>; the
                rest is printed by <Code>run.js</Code>, the driver that requests pages and clicks the link. The route
                table comes from <Code>useRouter().getRoutes()</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this 404 page? What does a visitor to /pricing get?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. 404.vue is just the route /404. /pricing matches nothing, so Nuxt answers with status 404 and its own error page, and the custom text never shows. Put the page in app/error.vue."
              />
              <Quiz
                filename="predict.js"
                question="Both files could match /posts/new. What do the two requests show?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The router ranks a static segment above a parameter, so /posts/new goes to new.vue whatever the file order. /posts/12 matches only [id].vue."
              />
              <Quiz
                filename="predict.js"
                question="users.vue has no <NuxtPage />. Does /users/7 show the parent, the child, or both?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The route matches parent and child, and the parent renders. But the child only appears where the parent puts <NuxtPage />, and there is none, so user 7 is missing."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
