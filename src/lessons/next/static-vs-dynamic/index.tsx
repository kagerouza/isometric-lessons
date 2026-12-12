import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function StaticVsDynamicLesson() {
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
          { swatch: 'bg-macro', label: '○ prerendered' },
          { swatch: 'bg-webapi', label: 'ƒ per request / network' },
          { swatch: 'bg-micro', label: 'sent to the browser' },
          { swatch: 'bg-neutral', label: 'not built yet' },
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
              <Code>next build</Code> renders every route it can, with no visitor present, and saves the result. A route
              that renders without touching the request becomes a file: <Term>○ Static</Term>. A route whose render
              asks for something only a request has (cookies, headers, the query string, or simply "a connection")
              cannot be finished at build time, so Next keeps it as a function: <Term>ƒ Dynamic</Term>. The route
              table at the end of the build is the verdict.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="○ Static">
                rendered once, during the build. Its <Code>console.log</Code> lines appear in the build output; every
                request gets the same HTML with <Code>x-nextjs-cache: HIT</Code> and{' '}
                <Code>Cache-Control: s-maxage=31536000</Code>.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="ƒ Dynamic">
                rendered on every request. Logs appear in the server terminal each time, and the response carries{' '}
                <Code>Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate</Code>.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="The switch">
                <Code>cookies()</Code>, <Code>headers()</Code>, awaiting <Code>searchParams</Code>,{' '}
                <Code>connection()</Code>. Calling one anywhere in the route’s render (page or layout) flips it.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'This is the default mode (no cacheComponents). Every route is static unless its render reads request data.',
                'Request data means cookies(), headers(), the searchParams prop once awaited, and connection().',
                'A layout counts: a dynamic call in a layout makes every page under it dynamic.',
                'A static page’s output is frozen at build time, including Date, Math.random() and any data you fetched.',
                'Read the route table after every build. ○ and ƒ are the only honest answer to "is this cached?"',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Timestamps that never move">
                A page that prints <Code>new Date()</Code> and nothing dynamic is static. It shows the build time to
                every visitor for as long as the deployment lives. Call <Code>connection()</Code> first if the time
                should be per request.
              </Trap>
              <Trap title="Declaring searchParams is not reading it">
                A page that destructures <Code>searchParams</Code> but never awaits it still builds as ○. The prop is a
                promise; the request is only needed when you await it.
              </Trap>
              <Trap title="Dynamic routes can still log at build time">
                When a layout calls <Code>headers()</Code>, the page under it may already have started rendering, so
                its log line can appear in the build output even though the route ends up ƒ. Trust the table, not the
                logs.
              </Trap>
              <Trap title="What the console shows">
                Timestamps are replaced with <Code>{'{build-time}'}</Code>, <Code>{'{t1}'}</Code>,{' '}
                <Code>{'{t2}'}</Code>, and only the headers this lesson is about are listed. The{' '}
                <Code>{'<!-- -->'}</Code> in the HTML is React separating two text nodes, not something you wrote.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="page.tsx"
                question="Static or dynamic, and what does each request show?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Math.random() is not request data, so the page renders once at build. The number in the build log is the number every visitor sees, until the next build."
              />
              <Quiz
                filename="layout.tsx"
                question="The page itself is plain. What does the route table say about /shop/about?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The layout is part of the route’s render, and it reads headers(). That makes the whole route dynamic. The page’s log still shows up in the build output because it rendered alongside the layout before Next gave up."
              />
              <Quiz
                filename="page.tsx"
                question="The page accepts searchParams. Static or dynamic?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="searchParams is a promise. Only awaiting it needs the request, so a page that never awaits it is prerendered like any other."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
