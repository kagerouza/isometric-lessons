import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function PartialPrerenderingLesson() {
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
          { swatch: 'bg-macro', label: 'prerendered / cached' },
          { swatch: 'bg-webapi', label: 'hole: per request' },
          { swatch: 'bg-micro', label: 'sent to the browser' },
          { swatch: 'bg-neutral', label: 'idle / fallback' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'build error' },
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
              With <Code>cacheComponents: true</Code> the build no longer gives up on a route because one part of it
              needs the request. It renders as far as it can, stops at each Suspense boundary whose children need
              request data, and saves the result as a <Term>shell</Term> with marked holes. At request time Next sends
              that shell from disk at once and resumes the render only for the holes, streaming them into the same
              response.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Static and cached parts">
                plain components and <Code>{"'use cache'"}</Code> functions render at build time and land in the shell.
                A cached function’s output is reused on later renders instead of running again.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Holes">
                a Suspense boundary whose children call <Code>cookies()</Code>, <Code>headers()</Code>,{' '}
                <Code>connection()</Code> or await <Code>searchParams</Code>. The fallback goes into the shell; the
                content is rendered per request.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="One response">
                shell first (<Code>x-nextjs-prerender: 1</Code>, <Code>x-nextjs-postponed: 1</Code>), then each hole
                as a hidden div plus <Code>$RC</Code>, the same mechanism as plain streaming.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Request data and uncached work (fetch, a database call, even a setTimeout) must sit inside a Suspense boundary or behind \'use cache\'.',
                "If neither is true, the build fails instead of quietly making the route dynamic.",
                'A route with holes is ◐ Partial Prerender. One with no holes is ○, with Revalidate and Expire from its cached parts.',
                'Values that change on every render, like new Date(), count too: cache them, or move them into a hole.',
                'The page component runs again at request time to resume; cached functions inside it do not.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The error is the feature">
                Without a boundary, <Code>cookies()</Code> used to turn the whole route dynamic in silence. Under Cache
                Components the build stops with "Next.js encountered uncached or runtime data during prerendering"
                and offers three fixes: wrap it in Suspense, cache it, or opt out with{' '}
                <Code>export const instant = false</Code> (that route then builds as ƒ).
              </Trap>
              <Trap title="Logs run more often than you think">
                The build rendered Product twice, and every request renders it again to resume. Side effects in a page
                component run per request even on a ◐ route; only the <Code>{"'use cache'"}</Code> function stayed at
                one call.
              </Trap>
              <Trap title="A config warning in 16.5">
                Turning on <Code>cacheComponents</Code> alone prints a warning asking you to also set{' '}
                <Code>partialPrefetching</Code> to <Code>true</Code> or <Code>false</Code>. It concerns client
                prefetching, not the server behaviour shown here, so the console leaves it out.
              </Trap>
              <Trap title="What the console shows">
                Build and server lines are verbatim. HTML chunks are abridged (script tags left out) and arrival times
                rounded: ~0 s was about 50 ms on a warm server. The last step is a separate build of the variant.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="page.tsx"
                question="Only a cached component, no request data. What does the route table print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Everything renders at build time and there is no hole, so the route is plain ○ Static. The Revalidate and Expire columns come from the cached Price."
              />
              <Quiz
                filename="page.tsx"
                question="The same page without 'use cache'. What happens at build?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="An uncached await (here a timer, in real code a fetch or a query) is treated as data that must not block the shell. It is neither cached nor inside Suspense, so the build fails."
              />
              <Quiz
                filename="page.tsx"
                question="No await at all, just the current time. Does it build?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="In the default mode this page would be ○ with the build time frozen in. Cache Components refuses: a value that differs on every render must be cached or rendered per request inside Suspense."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
