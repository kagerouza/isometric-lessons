import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ErrorsControlFlowLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="page.tsx"
        steps={steps}
        outputTitle="next"
        legend={[
          { swatch: 'bg-stack', label: 'rendering / control-flow throw' },
          { swatch: 'bg-micro', label: 'sent to the browser' },
          { swatch: 'bg-webapi', label: 'per request / real error' },
          { swatch: 'bg-neutral', label: 'idle / swallowed' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'error in flight' },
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
              Rendering a route is one big function call, and Next uses <Term>throw</Term> to leave it early.{' '}
              <Code>redirect()</Code> and <Code>notFound()</Code> throw special errors that carry a digest such as{' '}
              <Code>NEXT_REDIRECT;replace;/posts/1;307;</Code>. Next recognises them and turns them into a status code.
              Anything else you throw is a real error, and the nearest <Code>error.tsx</Code> above it catches it.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Control-flow throws">
                <Code>redirect()</Code> becomes 307 plus Location; <Code>notFound()</Code> becomes 404 and renders the
                nearest <Code>not-found.tsx</Code>. Their return type is <Code>never</Code>.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Real errors">
                status 500. The <Code>error.tsx</Code> closest above the failing segment replaces that segment; the
                layouts above it keep rendering.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="What the browser learns">
                in production, only a generic message and the <Code>digest</Code>. The server log has the real message
                with the same digest.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'redirect() and notFound() throw. Code after them never runs, so no return is needed.',
                'A try/catch around them catches the special error. Call unstable_rethrow(e) first in the catch, or keep them outside the try.',
                'notFound() renders the nearest not-found.tsx with a real 404 status; with none, Next’s default 404 page.',
                'error.tsx must be a client component. It wraps its segment’s page and children, not the layout of the same segment.',
                'An error in a server component reaches the browser as a generic message plus a digest; the server logs the real message with the same digest.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A catch-all try/catch eats redirects">
                Wrapping a whole data block in try/catch and logging “failed to load” also catches{' '}
                <Code>NEXT_REDIRECT</Code>. The page then answers 200 with whatever comes after the catch. Use{' '}
                <Code>unstable_rethrow(e)</Code> as the first line of the catch.
              </Trap>
              <Trap title="error.tsx does not cover its own layout">
                A throw in <Code>app/shop/layout.tsx</Code> skips <Code>app/shop/error.tsx</Code> and goes to the next
                boundary up. With none, users get Next’s built-in “This page couldn’t load” screen with the digest.
              </Trap>
              <Trap title="Don’t show error.message to users">
                In production it is React’s minified error #441, not your text, and in development it is your raw
                message, which may contain secrets. Show your own copy and the digest; search the server log for the
                digest. The digest values in this lesson are placeholders: they change with the error and the build.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="page.tsx"
                question="The catch now calls unstable_rethrow. What does curl get?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="unstable_rethrow rethrows Next's own control-flow errors and does nothing for others. The NEXT_REDIRECT error leaves the catch before the log line, and Next answers with the redirect."
              />
              <Quiz
                filename="layout.tsx"
                question="The layout throws and error.tsx sits right next to it. What does the user see?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="An error.tsx wraps the children of its segment's layout, not the layout itself. The throw escapes to the next boundary up; there is none, so Next shows its built-in error page with status 500."
              />
              <Quiz
                filename="terminal"
                question="Without posts/not-found.tsx, what does /posts/2 show?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="notFound() looks for the nearest not-found.tsx going up the tree. There is none in posts/ or app/, so Next renders its default not-found page. The status is still a real 404."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
