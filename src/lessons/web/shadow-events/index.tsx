import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ShadowEventsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="shadow-events.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'composed event / in focus' },
          { swatch: 'bg-macro', label: 'shadow tree / not composed' },
          { swatch: 'bg-micro', label: 'listener heard it' },
          { swatch: 'bg-neutral', label: 'document' },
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
              An event in a shadow tree travels the <Term>composed path</Term>: up through the shadow tree, then, if it is
              allowed out, on through the host and the document. Two things happen at the border. Events that are not{' '}
              <Term>composed</Term> stop at the shadow root. Events that do cross are <Term>retargeted</Term>: every
              listener outside sees <Code>event.target</Code> as the host, so the component looks like a single element.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="composed: true">
                may leave the shadow tree. Browser UI events (click, input, keydown, focus…) are composed.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="composed: false">
                the default for <Code>new Event</Code> and <Code>new CustomEvent</Code>. It stays inside the shadow root
                however it bubbles.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Retargeting">
                each listener sees the closest target in its own tree. Inside: the button. Outside: the host.{' '}
                <Code>composedPath()</Code> shows the real route.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'bubbles decides whether the event climbs past its target; composed decides whether it may cross a shadow boundary.',
                'A component event meant for the page needs both: new CustomEvent(name, { bubbles: true, composed: true }).',
                'Listeners outside a shadow root see event.target as the host; listeners inside see the original target.',
                'composedPath() includes nodes of open shadow trees; from outside, nodes inside a closed tree are left out.',
                'Even a non-bubbling composed event reaches the host itself, at the target phase, because the host is its target there.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Event delegation sees the host">
                A page-level <Code>{"e.target.matches('button')"}</Code> fails for buttons inside components: the target
                is the host. Use <Code>e.composedPath()</Code> to find the element, when the root is open.
              </Trap>
              <Trap title="Re-emitted events need both flags">
                A component that re-emits a click as its own event must pass <Code>composed: true</Code>, or the page’s
                listener never fires and nothing reports an error.
              </Trap>
              <Trap title="event.target changes while you hold it">
                Retargeting is computed per listener. Saving <Code>e.target</Code> in an inner listener and reading it later
                from outside code gives the inner element, which outside code cannot reach.
              </Trap>
              <Trap title="What the console shows">
                The shadow root prints as <Code>#document-fragment</Code> (its nodeName) and <Code>window</Code> has no
                nodeName, so the sample names it by hand. Run in headless Edge.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="The listener is on the host. What are event.target and the first entry of composedPath()?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The host is outside its own shadow tree, so its listener sees the retargeted target: x-a. The root is open, so composedPath() still starts at the real target, the <b>."
              />
              <Quiz
                filename="predict.html"
                question="One open root, one closed. What does the document listener see each time?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="For the open root the path is b, the shadow root, x-a, body, html, document, window: 7. For the closed one, nodes inside are hidden from outside listeners, so the path starts at the host: x-b, body, html, document, window."
              />
              <Quiz
                filename="predict.html"
                question="A composed event that does not bubble. Who hears it?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="composed lets it leave the shadow tree, and at the host it is retargeted, so the host is its target: the host listener runs in the target phase (2). It does not bubble, so it never reaches the document."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
