import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RequestMemoizationLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="page.tsx"
        steps={steps}
        outputTitle="next"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'memoized result' },
          { swatch: 'bg-micro', label: 'rendered, in the response' },
          { swatch: 'bg-webapi', label: 'per request / network' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'miss' },
          { swatch: 'bg-neutral', label: 'idle / discarded' },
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
              One request renders one tree: the layout, the page and everything nested in them. For the length of that
              render, React keeps a <Term>memo</Term>. A function wrapped in <Code>cache()</Code> stores its result
              under its arguments, and Next stores every <Code>GET</Code> <Code>fetch</Code> under its URL and options.
              Any component that asks again in the same render gets the stored promise. When the response is done, the
              memo is dropped.
            </p>
            <p className="mt-4">
              That is why you can call <Code>getUser(id)</Code> wherever you need the user, in the layout, the page and
              a deep child, instead of fetching once at the top and drilling props down.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Miss">
                the first call with these arguments in this render. The body runs (or the fetch goes out) and the
                promise is stored.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Hit">
                a later call with the same arguments in the same render. It gets the stored promise; nothing runs.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Per request">
                a new request starts with an empty memo, so the first call misses again. Nothing is shared between
                visitors or between two loads of the same URL.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'cache(fn) returns a memoized function. Calls during one server render with the same arguments share one result.',
                'Arguments are compared one by one with Object.is: \'1\' and 1 are different keys, and two object literals are two keys even with equal contents.',
                'fetch with GET is memoized the same way, keyed by URL and options, even with cache: \'no-store\'. POST and other methods are never memoized.',
                'The memo lives for one render on the server. The next request, or a later navigation, starts empty.',
                'The promise is stored, not only the value, so components that render at the same time and ask at the same moment also share one call.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Memoization is not caching">
                The handler in this lesson counts one hit per request, not one hit ever. To keep a result across requests
                you need a real cache (<Code>&apos;use cache&apos;</Code>, a CDN, your database). <Code>cache()</Code>{' '}
                only removes duplicate work inside a single render.
              </Trap>
              <Trap title="Create the cached function once, at module level">
                <Code>cache()</Code> called inside a component makes a new function with its own empty store each time the
                component renders, so two instances of that component each run it. Export the wrapped function from a module, as <Code>lib/user.ts</Code> does.
              </Trap>
              <Trap title="Only inside a React render">
                The memo exists while Server Components render. A Route Handler or code outside React has no render to
                attach to: calling a <Code>cache()</Code> function or the same GET twice in a handler runs it twice.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="page.tsx"
                question="getUser has no cache() wrapper. One request: what does the server log?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Without cache() it is an ordinary async function, so every call runs its body: twice in the page and once in Badge."
              />
              <Quiz
                filename="page.tsx"
                question="Both functions are called from the page and from Child. The handler shares one counter for GET and POST. What does it log?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="POST requests are never memoized, so both saves reach the handler. The GET is memoized for the render even with cache: 'no-store', so the second load gets the first response and the handler sees only one GET."
              />
              <Quiz
                filename="page.tsx"
                question="Same function, different-looking arguments. What does one request log?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The memo compares each argument with Object.is. The string '1' and the number 1 are two keys (Child's getUser(1) is a hit on the second). Each { id: 1 } literal is a new object, so getOrg misses both times."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
