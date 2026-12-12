import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ParallelInterceptingLesson() {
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
          { swatch: 'bg-macro', label: 'prerendered' },
          { swatch: 'bg-micro', label: 'in the browser / kept' },
          { swatch: 'bg-webapi', label: 'per request' },
          { swatch: 'bg-neutral', label: 'idle / null' },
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
              A layout can have more than one hole. <Code>children</Code> is the implicit one; every{' '}
              <Code>@folder</Code> next to it is another, passed to the layout as a prop of the same name. For any URL,
              each slot independently picks a file: a matching <Code>page.tsx</Code>, or its{' '}
              <Code>default.tsx</Code> when nothing matches. An <Term>intercepting route</Term> such as{' '}
              <Code>(.)photo/[id]</Code> is a second page for an existing URL that is used only on a soft navigation
              from inside the layout. A hard load always gets the real page.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Slot">
                a folder starting with <Code>@</Code>. It never appears in the URL, and the layout decides where it
                renders.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="default.tsx">
                what a slot shows on a hard load when it has no page for the URL. For a modal slot it returns{' '}
                <Code>null</Code>.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Interception">
                the router sends <Code>Next-Url</Code> (the page you are on) with its RSC request; the server uses it to
                rewrite <Code>/photo/1</Code> to <Code>/(.)photo/1</Code>. The response says so in{' '}
                <Code>x-nextjs-rewritten-path</Code>.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Every @slot folder becomes a prop of the layout beside it. Slots are not URL segments.',
                'On a soft navigation, slots that have no match keep what they showed before. On a hard load they render default.tsx.',
                'Next 16.5 fails the build if a URL that one slot matches has neither a page nor default.tsx in a sibling slot.',
                '(.) intercepts a route on the same route level, (..) one level up, (...) from the app root. Levels count URL segments, not @slot folders.',
                'Interception happens only for client navigations (Link, router.push) within the layout. Reloads, new tabs and plain <a> links get the real page.',
                'An intercepting route needs its real route too: the build rejects one without a canonical page.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Old tutorials promise a 404, Next 16.5 stops the build">
                Without <Code>default.tsx</Code>, older versions built fine and returned 404 for <Code>/</Code> and{' '}
                <Code>/photo/1</Code> on a hard load, while clicking around still worked. 16.5 turns that into a build
                error. <Code>deprecated.looseRouteMatching: true</Code> brings back the old behaviour; treat it as a
                temporary escape hatch.
              </Trap>
              <Trap title="Closing the modal is a navigation">
                The modal is a history entry. <Code>router.back()</Code> closes it the same way the back button does; a
                Link to <Code>/</Code> also works but adds an entry. Hiding the dialog with state leaves the URL at{' '}
                <Code>/photo/1</Code>.
              </Trap>
              <Trap title="The intercepted payload is cached per Next-Url">
                The response carries <Code>Vary: …, next-url</Code>. The same URL gives a different RSC payload depending
                on where you navigated from, so caches between you and the server must respect that header.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="page.tsx"
                question="The feed uses a plain <a> instead of Link. What does the click show?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="A plain anchor makes the browser load a new document. There is no RSC request and no Next-Url header, so nothing intercepts it: the server renders the real photo/[id] page and @modal falls back to default.tsx."
              />
              <Quiz
                filename="page.tsx"
                question="From the full photo page, you click a Link to /photo/2. What is on screen?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Interception is not tied to the feed. Any soft navigation inside the root layout to /photo/[id] is intercepted: the router sent Next-Url: /photo/1, children keeps the full page it had, and @modal shows the modal for photo 2."
              />
              <Quiz
                filename="terminal"
                question="Delete default.tsx and build. What happens in Next 16.5?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Strict route matching is on by default: the root layout's slots must both be able to render every URL either matches. Older versions built this and returned 404 on a hard load instead."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
