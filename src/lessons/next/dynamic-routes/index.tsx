import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

const legend = [
  { swatch: 'bg-stack', label: 'rendering now' },
  { swatch: 'bg-macro', label: 'prerendered / cached' },
  { swatch: 'bg-micro', label: 'sent to the browser' },
  { swatch: 'bg-webapi', label: 'request / unlisted' },
  { swatch: 'border-2 border-webapi bg-transparent', label: '404' },
]

export default function DynamicRoutesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="page.tsx"
        steps={steps}
        outputTitle="next"
        legend={legend}
        az={{ steps: az.steps, legend: az.legend }}
        renderScene={(step, i) => <Scene step={step} stepIndex={i} />}
      />

      {lang === 'az' ? (
        <az.ArticleAz />
      ) : (
        <Article>
          <Section title="The mental model">
            <p>
              A <Code>[slug]</Code> folder is a pattern, not a page. <Code>generateStaticParams</Code> turns it into
              a list of real URLs that <Code>next build</Code> renders ahead of time. Everything else depends on one
              flag, <Code>dynamicParams</Code>: either an unlisted slug renders on its first request and joins the
              cache, or it is a 404.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Listed at build">
                rendered by <Code>next build</Code>, marked <Code>●</Code> in the route table, served with{' '}
                <Code>x-nextjs-cache: HIT</Code> and no render.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Unlisted, dynamicParams true">
                the first request renders it (<Code>MISS</Code>), the result is saved, and every later request is a{' '}
                <Code>HIT</Code>.
              </KeyItem>
              <KeyItem swatch="border-2 border-webapi bg-transparent" name="Unlisted, dynamicParams false">
                the page component never runs; the response is the not-found page with status 404.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'generateStaticParams runs once per build. Each object it returns is one path that Post renders at build time.',
                'A listed path gets ● (SSG) in the route table. The [slug] row above them has no symbol of its own.',
                'dynamicParams defaults to true: an unlisted slug renders on its first request, then is served from the cache.',
                'dynamicParams = false makes the list complete: anything else is a 404, and the page never runs for it.',
                <>
                  <Code>params</Code> is a Promise: <Code>const {'{ slug }'} = await params</Code>.
                </>,
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Synchronous params gives undefined, not an error">
                Typed as a plain object, <Code>params.slug</Code> reads a property of a Promise. In our 16.5.1 build the
                type check passed, the log said <Code>render undefined</Code> and the page was prerendered as{' '}
                <Code>Post: </Code> with nothing after it.
              </Trap>
              <Trap title="On-demand pages stay until the next build">
                A slug rendered on request is written under <Code>.next/server/route-cache</Code> and survives a restart
                of <Code>next start</Code>. If its data changes, revalidate it; otherwise it stays as first rendered.
              </Trap>
              <Trap title="dynamicParams doesn’t show in the route table">
                The build log and the route table were identical with and without <Code>dynamicParams = false</Code>.
                Only a request for an unlisted slug tells them apart. With <Code>cacheComponents: true</Code> the table
                changes shape: listed paths show as <Code>○</Code> and the pattern itself as <Code>◐</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Only 'a' is listed. Which render lines does the server print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="/posts/a was rendered by next build, so the server only serves it. /posts/b renders on its first request and is cached; the second request is a HIT and doesn't render."
                filename="page.tsx"
              />
              <Quiz
                question="dynamicParams is false. What does GET /posts/b return?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="With dynamicParams false, the slugs from generateStaticParams are the only valid ones. Next answers anything else with the not-found page without calling Post."
                filename="page.tsx"
              />
              <Quiz
                question="params is typed as a plain object. What does the build print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="params is a Promise in Next 15 and later. A Promise has no slug property, so the read gives undefined and the build prerenders an empty heading without any error."
                filename="page.tsx"
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
