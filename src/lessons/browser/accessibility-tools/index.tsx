import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function AccessibilityToolsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="accessibility-tools.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'markup at rest' },
          { swatch: 'bg-micro', label: 'has a role and a name, passes' },
          { swatch: 'bg-webapi', label: 'no role, no name, fails' },
          { swatch: 'bg-neutral', label: 'skipped' },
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
              A screen reader doesn’t see your pixels or your event listeners. It reads the{' '}
              <Term>accessibility tree</Term> the browser builds from your HTML: for each element a role, a name and a
              few states. If an element has no role, it can’t be operated; with no name, it can’t be told apart; if
              it isn’t focusable, a keyboard can’t reach it. DevTools shows that tree and checks colour contrast, so
              you can catch all four problems without installing a screen reader. How the tree is built is in the Web
              course’s{' '}
              <LessonLink course="web" slug="accessibility-tree">
                accessibility tree
              </LessonLink>{' '}
              lesson; this one is about the tools that show it.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Role">
                what the element is: button, link, textbox, heading. generic means “a box”: nothing to press.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Name">
                what it’s called, computed from text, a label, alt, aria-labelledby or aria-label. The pane shows
                which source won.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="States">
                focusable, disabled, checked, expanded, required. Focusable is what puts it in the Tab order.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Contrast">
                the ratio between text and its background. AA needs 4.5:1 for normal text and 3:1 for large text.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Reading the Accessibility pane">
            <p>
              In Elements, select a node and open the <Term>Accessibility</Term> tab next to Styles. The top shows
              the node’s place in the accessibility tree; below it, <Term>Computed Properties</Term> lists the name
              with every source the browser tried (aria-labelledby, aria-label, label, contents, title) and which
              one it used, then the role and states. Turn on the full-page tree (the person icon at the top of the
              Elements panel) to browse the whole page as a screen reader would. For contrast, click a colour swatch
              in Styles: the picker shows the ratio with a check or a cross for AA and AAA, and two lines on the
              colour area mark where the passing colours start. Lighthouse and the Issues panel run the same checks
              over the whole page.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Anything clickable should be a <button> or an <a href>: you get the role, the name, focus and Enter/Space for free.',
                'Every input needs a name: a <label>, or aria-label when there’s no visible text. A placeholder isn’t a label.',
                'Icon-only buttons need aria-label (or visually hidden text).',
                'Check contrast in the colour picker before you ship a grey: 4.5:1 for body text, 3:1 for large text.',
                'Press Tab through every new screen: if you can’t reach it or see where focus is, neither can a keyboard user.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="role=button is only half a button">
                Quiz 1 adds <Code>role="button"</Code> and <Code>tabindex="0"</Code>, and the pane now reads like a
                real button. But a div still doesn’t fire click on Enter or Space; you’d have to add a key handler. A{' '}
                <Code>&lt;button&gt;</Code> does all of it.
              </Trap>
              <Trap title="A placeholder name disappears">
                The tree uses a placeholder as the name when nothing else exists (quiz 2), so the pane looks fine. The
                text vanishes as soon as the user types, and many screen readers treat it as a hint, not a label.
              </Trap>
              <Trap title="alt=&quot;&quot; is a decision, not an omission">
                An image with no alt is in the tree with no name; screen readers may read out the file name.{' '}
                <Code>alt=""</Code> marks it decorative and removes it from the tree. Choose one on purpose.
              </Trap>
              <Trap title="What the console shows">
                The sample is a small site served on localhost:5300 and opened in headless Edge.{' '}
                <Code>page.ax()</Code> reads <Code>Accessibility.getFullAXTree</Code>, the tree the pane shows, and
                prints role, name and focusable; the driver keeps the element’s own line. <Code>page.contrast()</Code>{' '}
                takes the background from <Code>CSS.getBackgroundColors</Code> and the text colour from the computed
                style, the same inputs as the colour picker’s ratio.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The div gets role=button and tabindex=0. What does the Accessibility pane show now?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="role gives it the button role, its text gives the name, and tabindex=0 puts it in the Tab order. What the pane can’t show: Enter and Space still do nothing, because only a real <button> turns them into clicks."
              />
              <Quiz
                filename="predict.js"
                question="An input with only a placeholder, an image without alt, and one with alt=&quot;&quot;. What does the tree hold for each?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The placeholder becomes the textbox’s name as a last resort. The image without alt is an image with no name. alt=&quot;&quot; marks the image decorative, so it’s left out of the tree: the pane shows it as ignored."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? It changes the help text to #999 and says it’s still readable."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. #999 on white is 2.84:1, and 14 px text needs 4.5:1 for AA. The colour picker shows the failure in one click; #767676 is the lightest grey that passes on white."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
