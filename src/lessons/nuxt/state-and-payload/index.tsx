import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function StateAndPayloadLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="state-and-payload.js"
        steps={steps}
        outputTitle="nuxt"
        legend={[
          { swatch: 'bg-stack', label: 'the state or request in play' },
          { swatch: 'bg-macro', label: 'state at rest, in the payload' },
          { swatch: 'bg-micro', label: 'arrived as meant' },
          { swatch: 'bg-webapi', label: 'leaked, added twice, a mismatch' },
          { swatch: 'bg-neutral', label: 'not involved' },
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
              A Nuxt page runs its setup twice: once on the server to make HTML, once in the browser to hydrate it. The
              two runs are in different processes, so state has to be <Term>carried across</Term>. That is the payload:
              Nuxt serializes every <Code>useState</Code> value (and every <Code>useFetch</Code> result) into the page,
              and the browser starts from it instead of starting empty. The server process, meanwhile, serves every
              user, so anything at module level is shared by all of them.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Module-level ref">
                one per server process: shared across requests and users, and never sent to the browser.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="useState(key)">
                one per request, keyed: every call with the same key gets the same ref, and the value travels in the
                payload.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="devalue">
                the payload format. Dates, Sets, Maps, BigInts, repeated and circular references survive; class
                instances and functions don’t.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Setup runs on both sides">
                the payload restores values, not effects: code in setup that changes state runs again in the browser.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Never keep per-user data in a variable at module level in anything that runs on the server: composables, utils, server code.',
                'Use useState with a unique, descriptive key for state shared between components, or a Pinia store (also per request in Nuxt).',
                'Put only plain data in useState: objects, arrays, Date, Map, Set. Store a class’s data and rebuild the instance where you need it.',
                'Don’t mutate state at the top of setup from a request (push, increment): do it on the server only, or derive the value instead.',
                'Keep the payload small: everything in useState is sent to every visitor inside the HTML.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="It works on your machine">
                With one person clicking around in dev, a module-level ref looks like per-user state. It only leaks when
                two users hit the same server process, which is exactly what happens in production.
              </Trap>
              <Trap title="The first initializer wins">
                <Code>useState(&apos;count&apos;, () =&gt; 5)</Code> does nothing if something already created{' '}
                <Code>count</Code> in this request: the second initializer never runs. Two components picking the same
                key by accident share one value.
              </Trap>
              <Trap title="Class instances break the render">
                Putting <Code>new Money(450)</Code> in <Code>useState</Code> fails the whole request with a 500 and{' '}
                <Code>DevalueError: Cannot stringify arbitrary non-POJOs</Code> on the server. Store{' '}
                <Code>{'{ cents: 450 }'}</Code> instead. Pinia has the same limit; the{' '}
                <LessonLink course="vue" slug="ssr-and-hydration">
                  Vue hydration lesson
                </LessonLink>{' '}
                covers mismatches in general.
              </Trap>
              <Trap title="What the console shows">
                The sample is built with real Nuxt 4.7 (production build); two requests read the HTML, then headless
                Edge opens a third. <Code>browser · </Code> lines ran in Edge. A production build prints only{' '}
                <Code>Hydration completed but contains mismatches.</Code>, not which text differed: a dev build would
                say more. The rest is printed by <Code>run.js</Code>, the driver.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this useUser? Ana requests the page, then Ben. What does each see?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. user is a ref at module level, so the server keeps it between requests. Ana’s request fills it and Ben’s request skips the cookie because user already has a value: Ben sees ana. Use useState('user', …) so each request has its own."
              />
              <Quiz
                filename="predict.js"
                question="A and B both call useState('count') with different initial values. What renders?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The key decides, not the call. A runs first and creates count as 0; B gets the same ref and its initializer never runs. Give unrelated state different keys."
              />
              <Quiz
                filename="predict.js"
                question="The server puts a Map in useState. What does the browser log after hydration?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The payload is serialized with devalue, which rebuilds a Map as a Map. JSON.stringify would have turned it into {} and get would fail."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
