import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function BuildOutputLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="page.tsx"
        steps={steps}
        outputTitle="next"
        legend={[
          { swatch: 'bg-stack', label: 'rendering now' },
          { swatch: 'bg-macro', label: 'prerendered (○ ●)' },
          { swatch: 'bg-micro', label: 'shipped to the browser' },
          { swatch: 'bg-webapi', label: 'server-only / per request' },
          { swatch: 'bg-neutral', label: 'idle' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'not found' },
        ]}
        az={{ steps: az.steps, legend: az.legend }}
        renderScene={(step, i) => <Scene step={step} stepIndex={i} />}
      />

      {lang === 'az' ? (
        <az.ArticleAz />
      ) : (
        <Article>
          <Section title="The mental model">
            <p>
              <Code>next build</Code> is the moment most things get decided. It renders every page it can, and it
              compiles your code into bundles with every <Code>process.env.NEXT_PUBLIC_…</Code> replaced by its
              value. The route table is its report. <Code>next start</Code> only serves what the build left in{' '}
              <Code>.next</Code>, reading the environment again just for code that still runs per request.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="○ and ●">
                HTML that exists after the build. Anything those pages read from the environment, they read during the
                build.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="ƒ">
                rendered on each request by the running server, so <Code>process.env.SECRET</Code> there is the value{' '}
                <Code>next start</Code> was given.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="NEXT_PUBLIC_">
                pasted into the bundles as a string literal, client and server alike. It is public by design and
                frozen until the next build.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                '○ (Static): prerendered as static content. ● (SSG): prerendered from generateStaticParams. ƒ (Dynamic): rendered on demand.',
                'The legend lists only the symbols the build used. Next 16.5 prints no Size or First Load JS columns.',
                'With cacheComponents: true, the table can also show ◐ (Partial Prerender): a static shell with dynamic parts streamed per request.',
                'NEXT_PUBLIC_ values are inlined at build into every bundle. Changing them at next start changes nothing.',
                'Other env vars are read where the code runs: during the build for static pages, per request for dynamic ones. Client bundles never get them.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A secret rendered by a static page is in the HTML">
                Server-only means its code never ships to the browser; it doesn’t stop you sending its output. If a ○
                page renders <Code>process.env.SECRET</Code>, the value is in the prerendered HTML, frozen at the build
                value.
              </Trap>
              <Trap title="An unprefixed variable in a client component">
                The server render sees it, the browser bundle doesn’t, so the HTML and the hydrated component disagree.
                That is a hydration error, not a quiet <Code>undefined</Code>.
              </Trap>
              <Trap title="standalone doesn’t include static files">
                <Code>.next/standalone</Code> holds <Code>server.js</Code> and the traced <Code>node_modules</Code>, but
                not <Code>.next/static</Code> or <Code>public</Code>: copy them next to it or serve them from a CDN. In
                our test app, nested in a workspace, <Code>server.js</Code> sat one folder deeper (
                <Code>&lt;app&gt;</Code> in the console), at the app’s path below the tracing root.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Built with SECRET=one, started with SECRET=two. What is in the HTML?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The page uses nothing per-request, so it is ○: rendered once, during the build, with SECRET=one. next start sends that file; the new value is never read. The secret is now in public HTML."
                filename="page.tsx"
              />
              <Quiz
                question="A dynamic page, built with A and started with B. What does it show?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The page renders per request, but the component's code was compiled with the literal 'A' in place of process.env.NEXT_PUBLIC_URL. There is no variable left to read at runtime."
                filename="page.tsx"
              />
              <Quiz
                question="A client component reads a variable without the prefix. What do curl and the browser show?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The prerender ran on the server, where process.env.API_URL exists, so the HTML has the URL. The browser chunk reads a process.env without it, gets undefined, and React reports the text mismatch and renders the client version."
                filename="page.tsx"
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
