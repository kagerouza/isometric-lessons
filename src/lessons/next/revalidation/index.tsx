import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RevalidationLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="posts.ts"
        steps={steps}
        outputTitle="next"
        legend={[
          { swatch: 'bg-stack', label: 'rendering / running now' },
          { swatch: 'bg-macro', label: 'cached' },
          { swatch: 'bg-micro', label: 'served / sent to the browser' },
          { swatch: 'bg-webapi', label: 'request / invalidation' },
          { swatch: 'bg-neutral', label: 'stale / idle' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'expired' },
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
              <Code>cacheTag('posts')</Code> writes a label on a cache entry, and on every page whose render used that
              entry. Revalidating never re-runs anything by itself: it changes what the <Term>next request</Term> for a
              labelled entry is allowed to get. The three functions differ in which entries they touch and whether that
              next request may still be handed the old copy.
            </p>
            <KeyList>
              <KeyItem swatch="bg-neutral" name="Stale">
                <Code>revalidateTag(tag, 'max')</Code>. The next request gets the old copy immediately (
                <Code>x-nextjs-cache: STALE</Code>) and triggers a background refresh; the one after sees new data.
              </KeyItem>
              <KeyItem swatch="border-2 border-webapi bg-transparent" name="Expired">
                <Code>updateTag(tag)</Code>, <Code>revalidateTag(tag, {'{ expire: 0 }'})</Code> and{' '}
                <Code>revalidatePath(path)</Code>. Nothing old may be served, so the next request renders and waits (
                <Code>MISS</Code>).
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Read your own write">
                <Code>updateTag</Code> inside a Server Action also re-renders the current page in the action’s response,
                so the person who clicked sees the change without another request.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                <>
                  <Code>cacheTag</Code> goes inside a <Code>'use cache'</Code> scope. A prerendered page inherits the tags
                  of the caches it used, so revalidating the tag also reaches the page.
                </>,
                <>
                  <Code>revalidateTag(tag, profile)</Code> takes a second argument in Next 16: <Code>'max'</Code> (serve
                  stale while refreshing), another profile name, or <Code>{'{ expire: seconds }'}</Code>. The
                  one-argument form is deprecated and behaves like <Code>{'{ expire: 0 }'}</Code>.
                </>,
                <>
                  <Code>updateTag(tag)</Code> works only in Server Actions. It expires the tag, re-renders the current
                  route into the action response, and clears the browser’s prefetched routes.
                </>,
                <>
                  <Code>revalidatePath('/')</Code> expires everything rendered for that path, including{' '}
                  <Code>'use cache'</Code> entries filled while rendering it. Use the route’s file path (for rewrites, the
                  destination), and add <Code>'page'</Code> or <Code>'layout'</Code> for a pattern like{' '}
                  <Code>/blog/[slug]</Code>.
                </>,
                'Refreshing happens on the next request for each entry, not at the moment you call the function.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="revalidateTag in an action hides the user’s own write">
                With <Code>'max'</Code>, a Server Action’s response carries no re-rendered page, so the person who
                clicked keeps seeing the old data, and the next visitor gets <Code>STALE</Code> too (quiz 2). Call{' '}
                <Code>updateTag</Code> there.
              </Trap>
              <Trap title="Module state isn’t shared between a route and a page">
                Under <Code>next start</Code> the route handler and the page are separate bundles, each with its own
                copy of a module-level variable. A plain <Code>export const db = {'{ v: 1 }'}</Code> bumped by{' '}
                <Code>/write</Code> stays at v1 inside the page. The lesson keeps its fake database on{' '}
                <Code>globalThis</Code>; a real app uses a real database.
              </Trap>
              <Trap title="A route handler can’t give read-your-writes">
                <Code>updateTag</Code> there throws and returns a 500, after your write already happened (quiz 3). Use{' '}
                <Code>revalidateTag(tag, {'{ expire: 0 }'})</Code> when a webhook needs the old data gone now.
              </Trap>
              <Trap title="Invalidation is per server instance">
                The default handlers keep tag state in memory. Behind a load balancer, a <Code>revalidateTag</Code> on
                one instance leaves the others serving old entries unless the cache handler shares tags.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="A webhook revalidates with { expire: 0 }. What do the two GETs after it return?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="An expire of 0 means no stale window, so the tagged page can’t be served: the next GET renders during the request (MISS) and already shows v2. The second one is a HIT."
                filename="route.ts"
              />
              <Quiz
                question="The Server Action uses revalidateTag(…, 'max') instead of updateTag. What does the clicker see, and the next visitor?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="With a nonzero expire, revalidateTag only marks the tag stale: no re-render goes back in the action response, so the page keeps v1. The next visitor gets the stale page while it refreshes; only the visit after that sees v2."
                filename="page.tsx"
              />
              <Quiz
                question="updateTag from a route handler: what happens?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="updateTag is only allowed inside Server Actions. It throws before anything is invalidated, so the handler fails with a 500 and visitors keep getting the cached v1, even though db.v++ already ran."
                filename="route.ts"
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
