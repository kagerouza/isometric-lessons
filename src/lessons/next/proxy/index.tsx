import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ProxyLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="proxy.ts"
        steps={steps}
        outputTitle="next"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'build output' },
          { swatch: 'bg-micro', label: 'answered / in the browser' },
          { swatch: 'bg-webapi', label: 'request / edge' },
          { swatch: 'bg-neutral', label: 'idle' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'build error' },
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
              <Term>proxy</Term> is one function that stands in front of every route. Next first tests the path against{' '}
              <Code>config.matcher</Code>; if it matches, <Code>proxy(req)</Code> runs before anything renders and
              decides the request's fate: answer it now (<Code>redirect</Code>, or any <Code>Response</Code>), send it to
              another route without the browser knowing (<Code>rewrite</Code>), or let it through (
              <Code>NextResponse.next()</Code>, or returning nothing) with headers added on the way.
            </p>
            <KeyList>
              <KeyItem swatch="bg-neutral" name="matcher">
                a filter evaluated before the function. Paths it excludes never call proxy at all, so it costs nothing on
                static files.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="proxy()">
                runs once per matched request, including the follow-up request after a redirect.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Runtime">
                Node.js. Next 16 renamed <Code>middleware.ts</Code> to <Code>proxy.ts</Code> and made Node the only runtime
                for the new name; the old name still defaults to edge.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'One proxy.ts per project, next to app/. It exports a function named proxy or a default function.',
                'The matcher runs first. A path it excludes is served without calling proxy.',
                'redirect answers with 307 and a Location header; the browser then makes a new request, which passes through proxy again.',
                'rewrite keeps the URL and renders another route. The response is 200 and carries x-middleware-rewrite.',
                'NextResponse.next() continues to the route; headers set on it are added to the final response.',
                'proxy runs on Node.js and cannot be switched to edge. middleware.ts still works, with a deprecation warning, and runs on edge.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Renaming the file is not enough">
                Keep <Code>export function middleware</Code> inside <Code>proxy.ts</Code> and the build fails with{' '}
                <Code>Proxy is missing expected function export name</Code>. Rename the export too, or run{' '}
                <Code>npx @next/codemod@canary middleware-to-proxy .</Code>.
              </Trap>
              <Trap title="The rename changes the runtime">
                <Code>middleware.ts</Code> defaulted to edge and still does. After renaming, your code runs on Node.js:
                Node APIs start working, and edge-only assumptions (no <Code>fs</Code>, deploys to edge regions) no longer
                hold.
              </Trap>
              <Trap title="Matcher patterns are path patterns, not prefixes">
                <Code>/docs/:path*</Code> matches <Code>/docs</Code> and <Code>/docs/a</Code> but not{' '}
                <Code>/docs-v2</Code>. Forget to exclude <Code>_next/static</Code> and every JS chunk pays for a proxy call.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="terminal"
                question="Request the rewrite target directly. What happens?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="/docs-v2 matches the matcher and is neither /old nor /docs, so proxy logs it and falls through to NextResponse.next(), which adds x-proxy. A rewrite only applies to /docs."
              />
              <Quiz
                filename="proxy.ts"
                question="A narrower matcher. Which requests call proxy?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation=":path* matches zero or more segments after /docs/, so /docs and /docs/a run proxy. /docs-v2 is a different first segment. A proxy that returns nothing lets the request through."
              />
              <Quiz
                filename="middleware.ts"
                question="The old file name and export. What does the build say, and what is logged?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Next 16.5 still runs middleware.ts but warns at build time. The old convention keeps its old default runtime, so NEXT_RUNTIME is edge, not nodejs."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
