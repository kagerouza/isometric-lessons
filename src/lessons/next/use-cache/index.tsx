import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function UseCacheLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="route.ts"
        steps={steps}
        outputTitle="next"
        legend={[
          { swatch: 'bg-stack', label: 'body running / just stored' },
          { swatch: 'bg-macro', label: 'cached, fresh' },
          { swatch: 'bg-micro', label: 'hit: served from the shelf' },
          { swatch: 'bg-webapi', label: 'ƒ per request' },
          { swatch: 'bg-neutral', label: 'stale / idle' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'miss' },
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
              <Code>'use cache'</Code> turns an async function into a lookup on a shelf. Every call builds a{' '}
              <Term>key</Term> from the function’s identity (its place in the source), its serialized arguments and any
              variables it closes over. A plate with that key answers the call without running the body. No plate, or
              a plate too old, and the body runs and its return value goes on the shelf. <Code>cacheLife</Code> decides
              how old is too old.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Miss">
                the body runs, logs, and its serialized result is stored under the key. The caller waits for it.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Hit">
                the stored value comes back; the body, its logs and its side effects (like <Code>runs++</Code>) don’t
                happen.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Stale">
                older than the profile’s <Code>revalidate</Code>. The shelf refreshes it only when someone asks for that
                key again.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                <>
                  <Code>'use cache'</Code> needs <Code>cacheComponents: true</Code> in <Code>next.config.ts</Code>, and
                  the function must be async.
                </>,
                'The key is the function’s identity plus its serialized arguments plus its closed-over variables. Equal plain objects share a key; property order is part of it.',
                'Functions and class instances are not serialized. They arrive as opaque references, are left out of the key, and throw if the body reads or calls them: pass them through or pass plain data.',
                <>
                  <Code>cacheLife('name')</Code> picks a preset (<Code>seconds</Code>, <Code>minutes</Code>,{' '}
                  <Code>hours</Code>…) or a custom profile from <Code>next.config.ts</Code>. With no call, the{' '}
                  <Code>default</Code> profile applies: stale 5 min, revalidate 15 min, expire never.
                </>,
                <>
                  <Code>revalidate</Code> is how long the server treats an entry as fresh, <Code>expire</Code> the hard
                  limit past which nothing stale is served, <Code>stale</Code> how long the browser router reuses it
                  (sent as <Code>x-nextjs-stale-time</Code>, at least 30 s).
                </>,
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="next start drops old entries; next dev doesn’t">
                With the default in-memory handler, <Code>next start</Code> treats a function entry past{' '}
                <Code>revalidate</Code> as missing: the next call runs the body and waits (step 12). <Code>next dev</Code>{' '}
                keeps serving such entries while it refreshes them, so time-based behaviour measured in dev misleads.
                A prerendered page is different again: its route cache answers <Code>x-nextjs-cache: STALE</Code> with
                the old HTML and rebuilds in the background.
              </Trap>
              <Trap title="A short expire leaves the prerender">
                An <Code>expire</Code> under 5 minutes (the <Code>seconds</Code> preset has 1 minute) keeps the cached
                value out of prerendered pages. On a page with no <Code>{'<Suspense>'}</Code> around it, the build stops
                with "encountered uncached or runtime data during prerendering" (quiz 3).
              </Trap>
              <Trap title="Opaque arguments share one plate">
                Calling a cached function with <Code>new Money(1)</Code> and then <Code>new Money(2)</Code>, or with two
                different callbacks, runs the body once: neither value is in the key. Reading <Code>m.cents</Code>{' '}
                inside throws, and errors are not cached, so every call runs and fails again.
              </Trap>
              <Trap title="The cache lives in this server process">
                In-memory entries vanish on restart and aren’t shared between instances; on serverless they rarely
                survive between requests. Values filled during <Code>next build</Code> are baked into the output instead.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Four calls, three different-looking objects. How many times does the body run?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Keys come from serialized values, not object identity, so the two { id: 1 } literals share one entry. Property order is part of the serialization, so { id, tab } and { tab, id } are two keys. The GET reads nothing from the request, so the build prerenders it and the logs appear in next build."
                filename="route.ts"
              />
              <Quiz
                question="A class instance as the argument: what does GET /total?n=5 return?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="A class instance can’t be serialized into the key, so it arrives as a temporary reference that may only be passed through. The body runs (and logs), then m.cents throws. Pass plain data, total(n), instead."
                filename="route.ts"
              />
              <Quiz
                question="A page calls a function cached with cacheLife('seconds'). What does next build do?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The seconds preset expires after 1 minute, under the 5-minute threshold, so the value is left out of the prerender and must be fetched per request. Outside <Suspense> that would block the whole page, so the build refuses. A longer profile keeps the page ○ static."
                filename="page.tsx"
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
