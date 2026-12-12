import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function SlotsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="slots.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in focus this step' },
          { swatch: 'bg-macro', label: 'shadow tree' },
          { swatch: 'bg-micro', label: 'assigned to a slot' },
          { swatch: 'bg-neutral', label: 'light DOM' },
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
              A host’s children (its <Term>light DOM</Term>) never move into the shadow tree. A <Term>slot</Term> is a
              placeholder in the shadow tree, and the browser <Term>assigns</Term> light children to slots: each child
              renders where its slot is, while staying a child of the host. That is why page queries still find slotted
              content and page styles still apply to it. The component only chooses the place.
            </p>
            <KeyList>
              <KeyItem swatch="bg-neutral" name="Light DOM">
                the host’s own children, written by the page. They stay in the document tree.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Assignment">
                <Code>slot="x"</Code> goes to <Code>{'<slot name="x">'}</Code>; children without a slot attribute,
                text nodes included, go to the default <Code>{'<slot>'}</Code>. No matching slot: not rendered at all.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="The slot">
                <Code>assignedNodes()</Code> / <Code>assignedElements()</Code> list what it holds; its own children are
                fallback content, shown only when nothing is assigned.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Slotting changes rendering, not the tree: parentNode, querySelector and page selectors see slotted children where they are.',
                'Every child without a slot attribute goes to the first default slot, including whitespace text nodes.',
                'For a slotted element, page rules beat ::slotted() rules; ::slotted() only fills in what the page leaves unset.',
                '::slotted() matches only top-level assigned elements and takes one compound selector: no descendants inside.',
                'slotchange fires after the change, not inside append or remove, once the assigned nodes differ.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Fallback is not an assigned node">
                <Code>assignedNodes()</Code> is empty while fallback shows. Pass <Code>{'{ flatten: true }'}</Code> to get
                what is actually rendered, fallback included.
              </Trap>
              <Trap title="A typo in slot= hides content">
                A child whose <Code>slot</Code> names a slot that does not exist is not assigned anywhere and does not
                render. Nothing warns you.
              </Trap>
              <Trap title="Grandchildren are not slotted">
                <Code>::slotted(span)</Code> does not match a <Code>span</Code> inside a slotted <Code>p</Code>. Style
                deeper content from the page, or let it inherit from the slotted element.
              </Trap>
              <Trap title="What the console shows">
                The sample logs from one script; <Code>slotchange</Code> logs after it, because the event is queued, not
                fired inside <Code>append</Code>. Run in headless Edge.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="What does the slot report before and after the host gets text?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="With nothing assigned, assignedNodes() is empty, but flatten: true returns what renders: the fallback text. Setting textContent gives the host a text node child, which the default slot takes."
              />
              <Quiz
                filename="predict.html"
                question="One child names a slot that does not exist. What is logged?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="b asks for slot “nope”, which does not exist, so it is not assigned (assignedSlot is null) and does not render: its offsetHeight is 0. i has no slot attribute and goes to the default slot."
              />
              <Quiz
                filename="predict.html"
                question="::slotted(span) asks for blue. What colour are p and span?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Only the p is assigned to the slot, so only ::slotted(p) matches. The span is the p’s child, not a slotted element, so ::slotted(span) never applies and it inherits red from the p."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
