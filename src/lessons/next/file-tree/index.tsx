import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function FileTreeLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="layout.tsx"
        steps={steps}
        outputTitle="next"
        legend={[
          { swatch: 'bg-stack', label: 'rendering now' },
          { swatch: 'bg-micro', label: 'sent / on screen' },
          { swatch: 'bg-webapi', label: 'dynamic, not ready' },
          { swatch: 'bg-macro', label: 'prerendered' },
          { swatch: 'bg-neutral', label: 'idle' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'error' },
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
              Each folder on the URL’s path is a <Term>segment</Term>, and each segment turns its special files into
              one fixed nesting: <Code>layout</Code> outside, then the <Code>error</Code> boundary, then a{' '}
              <Code>Suspense</Code> with <Code>loading</Code> as its fallback, then the <Code>not-found</Code> boundary,
              then the page or the next segment. Stack the segments and you get the whole tree. Everything a layout
              renders wraps everything below it, and a boundary only catches what is inside it.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Layouts and pages">
                Server Components. They leave no fiber in the browser, only their output; their{' '}
                <Code>{'{children}'}</Code> is the next level down.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Boundaries">
                built by Next from <Code>error.tsx</Code>, <Code>loading.tsx</Code> and <Code>not-found.tsx</Code>.
                They sit inside the same folder’s layout and around its page and subfolders.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Fallbacks">
                siblings of the content in the scene: the boundary shows one or the other. The not-found element is
                rendered ahead of time and passed down, so its log prints on every request.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Per segment, outside in: layout › (template) › error boundary › Suspense(loading) › not-found boundary › page or child segment.',
                'error.tsx does not catch errors from the layout in its own folder. Put it one folder up to cover that layout.',
                'A boundary catches only what is below it, so the nearest one up the tree wins; root boundaries cover everything under the root layout.',
                'error.tsx must be a client component. layout, page, loading and not-found are Server Components unless marked.',
                'Layouts and pages are rendered side by side, not called one inside the other: log order is not nesting order.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Status 200 with an error on screen">
                With loading.tsx, the shell and status go out before the page finishes. When the page throws later, the
                browser shows error.tsx but the response already said 200. Errors before the first flush still give 500.
              </Trap>
              <Trap title="A root not-found renders every time">
                <Code>render NotFound</Code> printed on a request for a page that exists. Next builds the fallback
                element up front for the boundary. Keep not-found.tsx cheap: no slow fetches.
              </Trap>
              <Trap title="template.tsx sits between layout and error">
                The fiber walk also shows a template slot right inside each layout (an empty default here). A{' '}
                <Code>template.tsx</Code> would render there and, unlike a layout, remount on every navigation.
              </Trap>
              <Trap title="Digests and chunk names vary">
                The error digest <Code>564994416</Code> is per build; in production the browser only sees the digest,
                never the message. The fiber chain was read under <Code>next dev</Code>, where names are not minified.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="page.tsx"
                question="notFound() in a shop page: what is on screen?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation={quizzes[0].explanation}
              />
              <Quiz
                filename="layout.tsx"
                question="The layout throws, error.tsx sits next to it. Who catches?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation={quizzes[1].explanation}
              />
              <Quiz
                filename="layout.tsx"
                question="Which render line prints first?"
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
