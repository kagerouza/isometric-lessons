import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function LiveDomAndStylesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="live-dom-and-styles.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a file or node at rest' },
          { swatch: 'bg-micro', label: 'the winner, what the page uses' },
          { swatch: 'bg-webapi', label: 'invalid, dropped' },
          { swatch: 'bg-neutral', label: 'overridden, crossed out' },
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
              The HTML you send is a starting point. The browser parses it into the <Term>DOM</Term>, a tree of live
              objects, and from then on scripts, frameworks and extensions change that tree. <Term>View source</Term>{' '}
              shows the bytes that arrived; the <Term>Elements</Term> panel shows the tree as it is now. For styles,
              the <Term>Styles</Term> pane lists every declaration that matched the selected element, in cascade
              order, and marks which one won. <Term>Computed</Term> shows only the result.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Source">
                the response body. It never changes after it arrives, so it can’t explain anything a script did.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Elements">
                the live DOM. Right-click → Inspect lands here, and edits you make here change the page (until reload).
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Styles">
                every matching rule with its file and line. Losers are struck through; invalid declarations get a
                warning icon. Click the file name to jump to the rule in Sources.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Computed">
                one final value per property, resolved (colours as rgb, lengths in px). Expand a property to see
                which rule set it.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Reading the Styles pane">
            <p>
              Rules are listed most specific first, with <Code>element.style</Code> (inline styles and anything a
              script set through <Code>el.style</Code>) at the top. A struck-through declaration lost to another one
              higher up, or to an <Code>!important</Code> lower down; a declaration with a warning icon was never
              valid (a misspelt property, a value of the wrong type), so nothing had to beat it. The{' '}
              <Code>:hov</Code> button forces <Code>:hover</Code>, <Code>:focus</Code> and other states so you can
              see their rules without holding the mouse still. Specificity itself is covered in the{' '}
              <LessonLink course="css" slug="specificity">
                CSS course
              </LessonLink>
              ; this lesson is about reading the answer DevTools already worked out.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Debug what the user sees in Elements, not in View source: scripts and frameworks change the DOM after load.',
                'When a style doesn’t apply, find the declaration in Styles first: struck through means it lost, a warning icon means it was never valid.',
                'Read Computed when you only need the final value, Styles when you need to know why.',
                'Force :hover or :focus with the :hov button instead of chasing the mouse.',
                'Edits in Elements and Styles are lost on reload: copy the fix into your source once it works.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="“But the HTML is right”">
                The Network panel’s Response tab and View source show the HTML before any script ran. A React or Vue
                app often ships an almost empty <Code>&lt;div id="root"&gt;</Code>: everything you can click was built
                in the browser, and only Elements shows it.
              </Trap>
              <Trap title="Adding a rule at the end doesn’t make it win">
                Order only breaks ties between equally specific selectors. Quiz 3 adds <Code>.note {'{'} color: red {'}'}</Code>{' '}
                at the bottom of the file and it still loses to <Code>#cart + .note</Code>; the Styles pane says so
                before anyone ships it.
              </Trap>
              <Trap title="What the console shows">
                The sample is a small site served on localhost:5300 and opened in headless Edge. <Code>run.js</Code>{' '}
                asks the browser the same questions the DevTools window does, over the same Chrome DevTools Protocol:{' '}
                <Code>page.styles()</Code> is <Code>CSS.getMatchedStylesForNode</Code>, <Code>page.force()</Code> is
                what the <Code>:hov</Code> toggle calls. The lines it prints are the pane’s rows, with “overridden” and
                “invalid” where DevTools strikes through or shows a warning.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="A script sets note.style.color = 'red'. What does the Styles pane list for the note?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="el.style writes an inline style, which DevTools shows as element.style at the top. It beats the stylesheet’s .note rule, which is struck through. The HTML file still has no style attribute: only the live DOM does."
              />
              <Quiz
                filename="predict.js"
                question="The less specific rule uses !important. Which declaration wins?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="!important declarations beat normal ones whatever their specificity, so .note wins and the more specific #cart + .note is struck through, even though DevTools still lists it first."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? It adds .note { color: red } at the end of the file to make the note red."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. Being last only breaks ties, and #cart + .note is more specific, so the new rule is crossed out and the note stays teal. The Styles pane shows that in one click; fix the selector, don’t add another rule."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
