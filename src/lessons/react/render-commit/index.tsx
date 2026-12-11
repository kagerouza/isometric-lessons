import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RenderCommitLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="App.jsx"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'in focus / DOM write' },
          { swatch: 'bg-macro', label: 'rendered this pass' },
          { swatch: 'bg-micro', label: 'reused, nothing to write' },
          { swatch: 'bg-webapi', label: 'state update queued' },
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
              Getting from <Code>setState</Code> to pixels takes two phases with very different rules. React keeps
              three kinds of things apart while it does it:
            </p>
            <KeyList>
              <KeyItem swatch="bg-muted" name="Elements">
                the short-lived objects your components return. A new set every render, thrown away afterwards.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Fibers">
                React's own long-lived tree, one node per component or host tag. A fiber holds the type, the current
                props, the hook state, and a pointer to its DOM node. Elements are compared against fibers.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="DOM">
                the real nodes in the document. Only host fibers (<Code>div</Code>, <Code>h1</Code>…) own one.
              </KeyItem>
            </KeyList>
            <p>
              The <Term>render phase</Term> calls components and walks the fibers, comparing each new element with the
              fiber at the same position, and marks the fibers that need a DOM change. It writes nothing to the page, so
              React can pause it, restart it or throw it away. The <Term>commit phase</Term> then applies the marked
              changes in one synchronous pass and runs layout effects. It cannot be interrupted, so the user never sees a
              half-updated page.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Same type at the same position: React keeps the fiber and its DOM node and only compares props.',
                'Different type at the same position: the old fiber, its DOM and every child below it are destroyed and rebuilt.',
                'The render phase never writes to the DOM. Reading the DOM there shows the previous commit.',
                'Commit touches only fibers with changes. Unchanged nodes are not re-created, re-inserted or even re-set.',
                'useLayoutEffect runs right after commit, before paint; useEffect runs later. Both see the committed DOM.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Reading the DOM or refs during render">
                During render, <Code>ref.current</Code> and <Code>document.querySelector</Code> show the last commit, or
                nothing on mount. Measure in <Code>useLayoutEffect</Code> instead.
              </Trap>
              <Trap title="A wrapper swap destroys state">
                Toggling <Code>{'<div>'}</Code> to <Code>{'<section>'}</Code> around a child looks cosmetic, but the type
                changed, so React unmounts the whole subtree: inputs lose their text, effects clean up, DOM nodes are
                replaced. Keep the wrapper type stable and change a className instead.
              </Trap>
              <Trap title="Render work is not DOM work">
                A slow app that re-renders often is usually slow in the render phase (calling components), not in the
                commit. A component can re-render a hundred times and commit nothing. Profile before blaming the DOM.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Two phases, three components: in what order are the logs?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The whole render phase finishes first: App, then each Leaf. Then the commit runs, and layout effects fire child first, parent last, after all the DOM is in place."
              />
              <Quiz
                question="Is it the same <button> each time?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Same type at the same position, so React keeps the fiber and the DOM node it points to. Each click only rewrites the button's text; the DOM node itself is never replaced."
              />
              <Quiz
                question="Swapping the wrapper: what gets logged on the click?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Field sits at the same place in your code, but its parent fiber changed type from div to section. React destroys the div subtree, Field included, and builds a fresh one: cleanup, then a new mount."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
