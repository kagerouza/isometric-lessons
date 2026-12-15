import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function DomEventsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="dom-events.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'where the event is now' },
          { swatch: 'bg-macro', label: 'listener waiting' },
          { swatch: 'bg-micro', label: 'listener ran / default action ran' },
          { swatch: 'bg-webapi', label: 'not reached / action cancelled' },
          { swatch: 'bg-neutral', label: 'no listener' },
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
              Dispatching an event first computes its <Term>path</Term>: the target and every ancestor up to{' '}
              <Code>window</Code>. The path is fixed before any listener runs. Then the event walks it three times
              over: down from <Code>window</Code> (<Term>capture</Term>), at the target, and back up (
              <Term>bubble</Term>). <Code>event.eventPhase</Code> says which: 1, 2 or 3. When the walk ends, the
              browser runs the event’s <Term>default action</Term> (follow the link, submit the form, toggle the
              checkbox) unless someone called <Code>preventDefault()</Code>.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Propagation">
                who gets to hear the event. <Code>stopPropagation()</Code> ends the walk after the current node;{' '}
                <Code>stopImmediatePropagation()</Code> also skips the remaining listeners on that node.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Default action">
                what the browser does after the walk. <Code>preventDefault()</Code> cancels it and sets{' '}
                <Code>defaultPrevented</Code>; the event still reaches every listener on its path.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Delegation">
                one listener on a container instead of one per item. It handles items added later, because the
                listener sits on a node that every click inside bubbles through. <Code>e.target.closest()</Code>{' '}
                finds the item; <Code>e.currentTarget</Code> is the container.
              </KeyItem>
            </KeyList>
            <p>
              Events coming out of a shadow tree are retargeted on the way: see{' '}
              <LessonLink course="web" slug="shadow-events">
                Events across the shadow boundary
              </LessonLink>
              .
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'addEventListener(type, fn, true) or { capture: true } listens on the way down; the default listens on the way up.',
                'On the target itself both kinds run, in the order they were added (eventPhase 2).',
                'Not every event bubbles: focus, blur, mouseenter and load do not. Use focusin / focusout to delegate focus.',
                '{ once: true } removes the listener after its first call. { passive: true } promises not to call preventDefault, so scrolling never waits for the listener.',
                'el.click() and dispatchEvent() run listeners synchronously and travel the same path, but e.isTrusted is false.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="stopPropagation in a capture listener">
                A capture listener on an ancestor that stops propagation silences the target and everything after it.
                Analytics and modal libraries that do this break delegation for the whole page.
              </Trap>
              <Trap title="e.target is the innermost element">
                Clicking the icon inside a button makes the icon the target. Checking <Code>e.target.tagName</Code> in
                a delegated listener misses those clicks; <Code>closest()</Code> does not.
              </Trap>
              <Trap title="Passive listeners can’t cancel">
                Chrome and Edge make <Code>touchstart</Code>, <Code>touchmove</Code> and <Code>wheel</Code> listeners on
                window, document and body passive by default. <Code>preventDefault()</Code> there is ignored with a
                console warning, so a custom scroll lock silently fails.
              </Trap>
              <Trap title="What the sample simulates">
                The clicks come from <Code>el.click()</Code>, not a mouse. Synthetic events follow the same capture,
                target, bubble path, and a synthetic click on a link still follows it, which is why the hash changes.
                The page runs in headless Edge, served over http://localhost.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="The box stops propagation in its capture listener. What is logged when the button is clicked?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Capture runs first, from the top down, so the box’s capture listener runs before the event reaches the button. stopPropagation there ends the walk: neither the button’s listener nor the box’s bubble listener runs."
              />
              <Quiz
                filename="predict.html"
                question="The link’s listener is passive and calls preventDefault. What is logged?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="A passive listener has promised not to cancel, so preventDefault() is ignored: defaultPrevented stays false and the browser follows the link, setting the hash to #next."
              />
              <Quiz
                filename="predict.html"
                question="The first of two button listeners calls stopPropagation. What is logged?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="stopPropagation stops the event moving to the next node, but every listener on the current node still runs. The second button listener runs; the box never hears it. stopImmediatePropagation would also skip the second one."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
