import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function AccessibilityTreeLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="accessibility-tree.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in focus this step' },
          { swatch: 'bg-macro', label: 'node in the accessibility tree' },
          { swatch: 'bg-micro', label: 'focusable, a Tab stop' },
          { swatch: 'bg-webapi', label: 'no role, no name, no focus' },
          { swatch: 'bg-neutral', label: 'DOM element' },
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
              Next to the DOM the browser keeps an <Term>accessibility tree</Term>, and that is what assistive
              technology reads. Each node has a <Term>role</Term> (what it is: button, link, textbox, heading), an{' '}
              <Term>accessible name</Term> (what it is called) and states (focusable, checked, expanded). Native
              elements bring all of it, plus keyboard behaviour. A <Code>div</Code> with a click handler brings none of
              it: it looks like a button only to people who can see and use a mouse.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Role">
                comes from the element (<Code>button</Code>, <Code>a href</Code>, <Code>input</Code>, <Code>h2</Code>,{' '}
                <Code>ul</Code>) or from a <Code>role</Code> attribute, which overrides it. <Code>div</Code> and{' '}
                <Code>span</Code> are <Code>generic</Code>: no role worth announcing.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Name, first match wins">
                <Code>aria-labelledby</Code> (text of other elements), then <Code>aria-label</Code>, then the native
                source (<Code>label for</Code> or a wrapping label, <Code>alt</Code>), then the content, but only for
                roles named by their content (button, link, heading…), then <Code>title</Code> or{' '}
                <Code>placeholder</Code> as a last resort.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Focus and Tab order">
                links with href, buttons, inputs and anything with <Code>tabindex</Code> can take focus. Tab visits
                positive tabindex values first, then <Code>tabindex="0"</Code> and native controls in DOM order;{' '}
                <Code>tabindex="-1"</Code> is focusable from script only.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Use the native element first: <button> for actions, <a href> for navigation, <label> for inputs. ARIA changes what is announced, never what the element does.',
                'Every control needs a name a person could say: visible text, a label, or aria-label for icon-only buttons.',
                'Don’t use positive tabindex. Fix the DOM order instead, so Tab follows what the reader sees.',
                'aria-hidden="true" removes a node from the accessibility tree but not from the Tab order; never put it on something focusable.',
                'alt describes what an image says; alt="" marks it as decoration. Without alt, screen readers often read the file name instead.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="How the sample finds roles and names">
                Chromium has <Code>element.computedRole</Code> and <Code>computedName</Code>, but only behind an
                experimental flag; in this Edge both are undefined. So the sample derives them with a small function
                that follows the spec order for these elements. Its output was checked against Edge’s real
                accessibility tree through the DevTools protocol, and matched. For real pages, read the tree in DevTools
                (Elements → Accessibility) or run axe.
              </Trap>
              <Trap title="role=“button” is a promise">
                The role tells a screen reader “this is a button”, so its users will press Enter or Space. A div with
                that role still ignores both keys: checked with real key presses, Enter clicked the{' '}
                <Code>{'<button>'}</Code> and did nothing on the div. You must add the key handling and the tabindex
                yourself.
              </Trap>
              <Trap title="Tabbing can’t be simulated from the page">
                Scripts can’t press Tab: a synthetic keydown moves no focus. The sample uses <Code>focus()</Code> to test
                focusability, which is real, and sorts by <Code>tabIndex</Code> for the order. The same order came out
                when real Tab keys were sent to the page.
              </Trap>
              <Trap title="Placeholder is not a label">
                It disappears as soon as someone types, and it is only a fallback name that not every screen reader uses.
                Use a <Code>{'<label>'}</Code>: it names the input and makes its text a bigger click target.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="Three divs: plain, tabindex=-1, and role=button with tabindex=0. Which take focus from focus()?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="A plain div is not focusable, so focus() does nothing. tabindex=-1 makes it focusable from script but keeps it out of the Tab order. tabindex=0 puts it in the Tab order; the role only changes what is announced."
              />
              <Quiz
                filename="predict.html"
                question="A disabled button, an aria-hidden button and an <a> without href. What do tabIndex and focus() say?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="tabIndex reads 0 for all three, yet it doesn’t prove focusability: disabled controls and links without href can’t take focus. aria-hidden hides the button from the accessibility tree only, so it still takes focus: a keyboard user lands on something a screen reader says nothing about."
              />
              <Quiz
                filename="predict.html"
                question="A wrapping label, a label whose for= points at the wrong id, and a placeholder. What does input.labels hold?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="A wrapping <label> labels the input inside it. for=“name” points at no element, so input b has no label and an empty name. Input c has no label either; Edge’s accessibility tree names it “Phone” from the placeholder, as a fallback."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
