import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RouteHandlersLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="route.ts"
        steps={steps}
        outputTitle="next"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'static (○), saved at build' },
          { swatch: 'bg-webapi', label: 'dynamic (ƒ) / request' },
          { swatch: 'bg-micro', label: 'response sent' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'no handler' },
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
              A <Code>route.ts</Code> file is a plain HTTP endpoint inside the App Router: the folder is the URL, each
              exported function is a method, and it takes a standard <Code>Request</Code> and returns a{' '}
              <Code>Response</Code>. The only Next-specific question is when the function runs: on every request
              (<Code>ƒ</Code>), or once at build with the body saved as a file (<Code>○</Code>).
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="ƒ (Dynamic)">
                the default for every handler in Next 16. The function runs and logs for each request.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="○ (Static)">
                a GET you opted in with <Code>dynamic = &apos;force-static&apos;</Code>. It runs once in{' '}
                <Code>next build</Code>; requests get the saved body with <Code>x-nextjs-cache: HIT</Code>.
              </KeyItem>
              <KeyItem swatch="border-2 border-webapi bg-transparent" name="No export for the method">
                Next answers <Code>405</Code> without calling anything, and answers <Code>OPTIONS</Code> with the list
                of methods you do export.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'The file’s folder is the URL; GET, POST, PUT, PATCH, DELETE, HEAD and OPTIONS are the export names.',
                'Handlers receive a Web Request and return a Web Response. Response.json sets content-type and takes { status } as its second argument.',
                'In Next 16 a GET handler is ƒ by default, even if it reads nothing from the request.',
                <>
                  <Code>export const dynamic = &apos;force-static&apos;</Code> runs GET at build and serves the saved
                  body with <Code>cache-control: s-maxage=31536000</Code>.
                </>,
                'POST and the other mutating methods always run per request.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="force-static erases the request">
                At build there is no real request, so the query string is empty. Every visitor gets the body that run
                produced, whatever they put in the URL.
              </Trap>
              <Trap title="A route.ts and a page.tsx can’t share a folder">
                Both would answer the same URL, and the build stops with{' '}
                <Code>Conflicting route and page at /x: route at /x/route and page at /x/page</Code>. Put API endpoints
                under their own segment, such as <Code>app/api/…</Code>.
              </Trap>
              <Trap title="cacheComponents changes the default">
                With <Code>cacheComponents: true</Code> in next.config, the build tries to prerender every GET: in our
                run a handler returning a constant became <Code>○</Code>, while one calling <Code>new Date()</Code> or
                reading the query stayed <Code>ƒ</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="force-static, then a request with ?name=Ada. What is the body?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The build called GET once with no query string, so name was null. The server replays that saved body for every request."
                filename="route.ts"
              />
              <Quiz
                question="The file exports only GET. What does a POST get?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Next looks for an export named after the method. There is no POST, so it answers 405 itself and your GET never runs."
                filename="route.ts"
              />
              <Quiz
                question="A GET that returns a constant. ○ or ƒ in the route table?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="With the default config, Next 16 doesn't prerender GET handlers unless you opt in, so it runs on demand. With cacheComponents: true the same handler built as ○ in our test."
                filename="route.ts"
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
