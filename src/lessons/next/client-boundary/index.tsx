import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ClientBoundaryLesson() {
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
          { swatch: 'bg-macro', label: 'rendered at build' },
          { swatch: 'bg-micro', label: 'shipped / hydrated' },
          { swatch: 'bg-neutral', label: 'not shipped, idle' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'cannot cross' },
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
              <Code>'use client'</Code> marks an <Term>entry point</Term> into the browser bundle: that file and
              everything it imports become JS chunks. What the server sends to such a component is{' '}
              <Term>data in the RSC payload</Term>: a pointer to its chunk plus its props. So props must be values the
              payload can encode, and <Code>children</Code> made on the server arrive as finished output, not as
              components.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Server Components">
                run on the server (here at build time) and are absent from <Code>.next/static</Code>. Only their
                output travels.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Client components">
                run twice: once on the server for the HTML, then in the browser to hydrate and on every state change.
              </KeyItem>
              <KeyItem swatch="border-2 border-webapi bg-transparent" name="The boundary">
                every prop crosses as payload data: strings, numbers, Dates, plain objects, arrays, JSX. Functions do
                not, unless they are Server Actions.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                '\'use client\' goes at the top of a file and covers that module and everything it imports.',
                'A Server Component can import a client one; the import becomes a reference, and the client file ships.',
                'Props into a client component must be serializable. A function makes the render fail; for this prerendered page, the build.',
                'Pass server parts as children or other JSX props: the server renders them and the client component receives their output.',
                'Check what shipped by searching .next/static for a string from the file, not by reading imports.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="'use client' does not mean browser only">
                <Code>client: Toggle false</Code> printed during <Code>next build</Code>. Code in a client component
                body runs on the server too, where <Code>window</Code> does not exist. Put browser-only work in effects
                or event handlers.
              </Trap>
              <Trap title="Importing a server component into a client file">
                If toggle.tsx imported Stock itself, Stock would become client code. Tried: the build passes,{' '}
                <Code>server: Stock</Code> lands in <Code>.next/static</Code>, and the browser console prints it. Pass
                server parts in as children instead.
              </Trap>
              <Trap title="Helpers follow their importer">
                A utility file with no directive ships if any client module imports it, secrets and all. Put{' '}
                <Code>import 'server-only'</Code> at the top of files that must never ship: the build then stops with
                “'server-only' cannot be imported from a Client Component module”.
              </Trap>
              <Trap title="Names in this output vary">
                Chunk file names, the module id <Code>44270</Code> and error digests change between builds; they are
                trimmed or shown as they appeared in one run.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="page.tsx"
                question="A function prop that is not an event handler: does it build?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation={quizzes[0].explanation}
              />
              <Quiz
                filename="page.tsx"
                question="Which files ended up in the browser bundle?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation={quizzes[1].explanation}
              />
              <Quiz
                filename="page.tsx"
                question="What does Badge log in the browser?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation={quizzes[2].explanation}
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
