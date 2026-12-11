import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ServerComponentsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="ProductPage.jsx"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'rendered output' },
          { swatch: 'bg-micro', label: 'client reference' },
          { swatch: 'bg-webapi', label: 'waiting / loading' },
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
              With Server Components, one React tree is split across two machines. The scene above is a{' '}
              <Term>simplified model</Term> of the RSC protocol: the real payload is a compact streaming format, and
              frameworks such as Next.js also turn it into HTML for the first load and hydrate it. The split itself works
              exactly as shown.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Server Components">
                the default. They run only on the server, once per request (or at build time), can be{' '}
                <Code>async</Code> and read files or databases directly. Their code is never sent to the browser.
              </KeyItem>
              <KeyItem swatch="bg-micro" name={'"use client"'}>
                marks a module as the edge of the server world. On the server, its exports are references, not functions.
                Everything it imports becomes client code too.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="The payload">
                what the server sends: rendered output (elements, text), references to client modules, and the props to
                render them with. Those props have to survive serialization.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Components are Server Components unless their module, or a module that imports them, starts with "use client".',
                'Server Components cannot use state, effects or event handlers. They render once and their output is final for that request.',
                'Props passed from a server to a client component must be serializable: primitives, plain objects and arrays, Date, Map, Set, promises, JSX. Not plain functions or class instances.',
                'A client module cannot import a Server Component. Whatever it imports runs in the browser.',
                'A Server Component can still sit inside a client component: pass it as children or another JSX prop. It renders on the server and arrives as finished output.',
                'Client state changes re-render client components only. Fresh server output needs a new request, such as navigation or a refresh.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Putting &quot;use client&quot; too high">
                Mark the root layout with "use client" and every component below it becomes client code, along with its
                dependencies. Put the directive on the small interactive leaves, like AddToCart here.
              </Trap>
              <Trap title="Passing a callback down">
                <Code>{'onSelect={(x) => …}'}</Code> from a Server Component to a client one fails: a closure cannot be
                serialized. Either handle the event inside the client component or pass a Server Function marked with{' '}
                <Code>"use server"</Code>, which crosses as a reference.
              </Trap>
              <Trap title="Expecting the server to re-run on click">
                After the payload arrives, the server part is just output. A click that changes client state does not
                refetch Price or ProductPage; to get new server data you need a new request.
              </Trap>
              <Trap title="Leaking secrets through props">
                Everything in the payload is visible in the browser. Passing a whole user record to a client component
                sends every field, including the ones you did not render. Pass only what the client needs.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Which prop cannot cross the boundary?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Arrays of plain objects, strings and Date objects are all supported by the RSC serializer. A function created on the server is code plus a closure, and there is no way to send that to the browser. Only Server Functions ('use server') can be passed, as references."
              />
              <Quiz
                question="A client module imports a Server Component"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The 'use client' directive makes Tabs.jsx and everything it imports part of the client bundle. Stats is now a client component: async client components are not supported and the db is not reachable from the browser."
              />
              <Quiz
                question="Passing a Server Component as children"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Page is a Server Component, so it renders <Stats /> on the server and puts the result in the payload as Tabs' children. Tabs only places that finished output. Changing its tab state re-renders Tabs in the browser; Stats is not called again."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
