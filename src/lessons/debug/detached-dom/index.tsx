import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function DetachedDomLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="detached-dom.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in focus this step' },
          { swatch: 'bg-macro', label: 'in the page, in use' },
          { swatch: 'bg-neutral', label: 'detached, not collected yet' },
          { swatch: 'bg-webapi', label: 'detached and kept alive: a leak' },
          { swatch: 'bg-micro', label: 'a GC has run' },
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
              Removing an element takes it out of the document tree. It does not free it. A{' '}
              <Term>detached</Term> element is a normal object that the garbage collector frees only when nothing
              reaches it any more: no variable, no cache, no listener, no other node.
            </p>
            <p>
              DOM nodes are densely linked: every node has <Code>parentNode</Code>, <Code>children</Code> and sibling
              links. So one reference into a removed tree is a reference to the whole tree. A component that keeps
              the selected row, the focused input or a cached element keeps every node around it as well.
            </p>
            <KeyList>
              <KeyItem swatch="bg-neutral" name="Detached, then freed">
                the normal case: the element left the page and nothing in your code still points at it.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Detached and kept">
                something long-lived still reaches it: app state, a Map of elements by id, a listener on{' '}
                <Code>window</Code> or <Code>document</Code>, a closure in a timer.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'remove() and innerHTML = "" detach nodes; only dropping every reference frees them.',
                'Holding any node of a removed tree holds the whole tree through parentNode and children.',
                'Clear element references in app state and caches when the element goes away.',
                'Listeners on window or document that close over an element keep it alive: remove them on unmount.',
                'Find leaks in DevTools: Memory panel, Detached elements, or type Detached in a heap snapshot filter.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Frameworks clean up their own refs only">
                React, Vue and others drop the references they own when a component unmounts. A ref you copied into a
                store, a module variable or a third-party library is yours to clear.
              </Trap>
              <Trap title="Detached elements still work">
                You can read and change a removed element, and append it again (third quiz). That is useful for moving
                nodes, and it is why the browser cannot free them while you hold them.
              </Trap>
              <Trap title="Console logging keeps objects">
                Logging an element in DevTools keeps it alive while the console is open, so it shows up as detached.
                Clear the console before taking a snapshot.
              </Trap>
              <Trap title="What the console shows">
                A page cannot call <Code>gc()</Code>, so <Code>untilGC()</Code> allocates until a probe element with no
                references is collected, which means a full GC has run. The sample runs in headless Edge;{' '}
                <Code>done()</Code> tells the checker the page has finished.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="Would you approve showPanel? The panel is removed straight away. Is it kept after a GC?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The resize listener is never removed, window lives as long as the page, and the arrow function closes over panel. Without that line the same page prints freed. Remove the listener when the panel closes, or pass an AbortSignal to addEventListener."
              />
              <Quiz
                filename="predict.html"
                question="Rows are cached in a Map by id, then the list is cleared with innerHTML. What is logged?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="innerHTML = '' detaches the three <li>, but byId still holds all of them, so they survive the GC and isConnected is false. Delete the entries (or byId.clear()) when the rows go."
              />
              <Quiz
                filename="predict.html"
                question="A removed <p> is changed, looked up by id, then appended again. What is logged?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="A detached element is a live object: textContent can still change. getElementById searches the document, so it returns null. Appending the same element puts it back, with its new text."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
