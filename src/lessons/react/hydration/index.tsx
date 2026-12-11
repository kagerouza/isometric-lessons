import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function HydrationLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="App.jsx"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'rendering now' },
          { swatch: 'bg-macro', label: 'rendered / new DOM' },
          { swatch: 'bg-micro', label: 'server DOM reused' },
          { swatch: 'bg-webapi', label: 'mismatch' },
          { swatch: 'bg-[#334155]', label: 'plain HTML' },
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
              Server rendering sends <Term>HTML</Term> so the page can paint before your JavaScript loads. That HTML is
              only a picture of the first render: no state, no handlers. <Term>Hydration</Term> is the step that turns
              the picture back into a live React app, without rebuilding it.
            </p>
            <KeyList>
              <KeyItem swatch="bg-[#334155]" name="HTML only">
                the page is visible but inert. A click here hits a plain DOM node with nobody listening.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Adopt">
                <Code>hydrateRoot</Code> renders your components in the browser and walks the existing DOM alongside the
                output. Where they agree, React keeps the server's node and wires up its props and handlers.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Mismatch">
                where the text differs, React cannot trust that part of the page. It throws away the server HTML up to the
                nearest Suspense boundary (or the whole root), renders it on the client, and reports a recoverable error.
              </KeyItem>
            </KeyList>
            <p>
              The contract is simple: the first browser render must produce exactly what the server produced. Anything
              that differs between the two environments breaks it.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'hydrateRoot does not create DOM for matching parts. It adopts the existing nodes and attaches React to them.',
                'Until a part is hydrated, its event handlers do not exist. Clicks before hydrateRoot runs are lost.',
                'A text mismatch makes React discard the server HTML up to the nearest Suspense boundary and render that part on the client. Without a boundary, the whole root is regenerated.',
                'React reports recovered mismatches through onRecoverableError (in React 19, "Hydration failed because the server rendered text didn\'t match the client…").',
                'Attribute mismatches are not patched: React logs a dev-only warning and the server value stays in the DOM.',
                'Browser-only values belong in an effect: render the server value first, then update after hydration.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title={<>typeof window, Date.now(), Math.random()</>}>
                Any value that differs between server and browser produces a mismatch. Render a stable placeholder, then
                set the real value in <Code>useEffect</Code>, which only runs in the browser after hydration.
              </Trap>
              <Trap title="suppressHydrationWarning hides, it does not fix">
                It silences a text mismatch one level deep, and React keeps the server text. Fine for a timestamp that is
                allowed to be off; wrong if you expect the client value to show.
              </Trap>
              <Trap title="Invalid HTML nesting">
                A <Code>{'<div>'}</Code> inside a <Code>{'<p>'}</Code> is rewritten by the browser's HTML parser before
                React sees it, so the DOM no longer matches what React expects. The same goes for browser extensions that
                inject nodes.
              </Trap>
              <Trap title="Fast paint is not fast interaction">
                The page can look ready long before it is. Big bundles delay hydration; splitting the tree with Suspense
                lets React hydrate parts independently and prioritise the part the user interacts with.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Clicks before hydration: what does the button show?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The first two clicks happen before hydrateRoot is even called. No handler exists, so they are lost. Hydration adopts the button with n = 0, and only the last click runs setN(1)."
              />
              <Quiz
                question="suppressHydrationWarning: what text is on the page?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The flag tells React to accept a different text in this element. It does not report an error, and it does not patch the DOM either, so the server text stays until the next render changes it."
              />
              <Quiz
                question="An attribute mismatch: what is in the DOM?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Attributes are not checked as strictly as text. React 19 prints a dev-only console.error (“…attributes of the server rendered HTML didn't match the client properties. This won't be patched up…”) and leaves class=&quot;server&quot; in place. Nothing goes to onRecoverableError."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
