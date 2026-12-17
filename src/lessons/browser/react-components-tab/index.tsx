import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ReactComponentsTabLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="react-components-tab.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a component or node at rest' },
          { swatch: 'bg-micro', label: 'changed, what the page shows now' },
          { swatch: 'bg-neutral', label: 'hidden by the Components filter' },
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
              The DOM is what React produced; the <Term>fiber tree</Term> is what React keeps to produce it: one entry
              per component with its props, its hooks and who created it. React DevTools reads that tree. It can,
              because React checks for <Code>window.__REACT_DEVTOOLS_GLOBAL_HOOK__</Code> when it loads and reports every
              commit to it. The <Term>Components</Term> tab is that tree on screen; the right pane is one component’s
              inside.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Tree">
                components only, nested by where they render. DOM nodes are filtered out by default (the cog lets you
                show them); keys appear next to list items.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="props">
                exactly what the component received on its last render. Functions show as <Code>ƒ name()</Code>,
                elements as <Code>&lt;Name /&gt;</Code>.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="hooks">
                in call order, with their current values. Double-click a value to edit it and React re-renders with it.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="rendered by">
                the owners: the component that wrote this element in its JSX, then its owner, up to the root. Not the
                same as the parent you see in the tree.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Reading the Components tab">
            <p>
              Start from the screen: the picker (top left) or right-click → Inspect, then the eye-shaped button jumps
              from the DOM node to its component. Read props first: if the value is already wrong there, the bug is
              upstream, and “rendered by” tells you which component passed it. If the props are right, read the hooks.
              Edit a state value to reach a screen you can’t click to quickly (an empty list, an error, a long name).
              The <Code>&lt;&gt;</Code> button opens the component’s source in Sources. Why a component rendered at
              all is the Profiler’s job, next lesson; the rules React follows are in{' '}
              <LessonLink course="react" slug="why-rerender">
                why components re-render
              </LessonLink>
              .
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Find a component from the page: inspect the DOM node, then jump to its component.',
                'Check props before hooks: a wrong prop means the bug is in an owner, not in this component.',
                'Follow “rendered by” (the owner) to find where data comes from; the tree’s parent only decides where it appears.',
                'Edit state in the hooks pane to test edge cases, then write the fix in code: the edit is gone on reload.',
                'Give components names: anonymous arrows inside memo() or export default show as Anonymous.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The parent didn’t pass that prop">
                A layout component that renders <Code>{'{children}'}</Code> sits above its children in the tree, but
                never sees their props. Quiz 2’s Avatar sits in Panel and was created by Header: look in Header.
              </Trap>
              <Trap title="Anonymous everywhere">
                <Code>memo(() =&gt; …)</Code> and <Code>export default () =&gt; …</Code> have no name to show, so the tree
                fills with Anonymous and search can’t find them. A named function costs nothing.
              </Trap>
              <Trap title="Hook names are simplified here">
                Real React DevTools labels hooks by their API (State, Memo, Callback, Ref, Effect, Context…) and can parse
                your source to show the variable name (<Code>qty</Code>). The stand-in only guesses the kind from what
                React stored, so treat its labels as approximate; the index and value are exact.
              </Trap>
              <Trap title="What the console shows">
                The sample runs in headless Edge on localhost:5300. <Code>open(…, {'{ react: true }'})</Code> installs a
                stand-in on <Code>__REACT_DEVTOOLS_GLOBAL_HOOK__</Code>, the global the extension uses, before the page
                loads; it is not the extension. <Code>page.react.tree()</Code> and <Code>inspect()</Code> walk the
                fiber tree React reported, and <Code>setState()</Code> calls the renderer’s{' '}
                <Code>overrideHookState</Code>, as the edit box does. The page text comes from the DOM, over the Chrome
                DevTools Protocol.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="What does the Components tab show for this list?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Only components: main, ul and li are DOM nodes and are filtered out. Each Row shows its key, so you can tell list items apart and spot a key that changes when it shouldn’t."
              />
              <Quiz
                filename="predict.js"
                question="Avatar renders inside Panel. Who does DevTools list as its owners, and who is its parent?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Header wrote <Avatar /> in its JSX, so Header owns it, and App owns Header. Panel only rendered children, so it is the parent in the tree but not an owner. Props come from owners."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? It wraps the rows in memo(() => …)."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Not as is. The arrow has no name, so DevTools and the Profiler show Anonymous for every row, and search can’t find them. Declare function Row(…) {…}, export memo(Row), and the tree reads Row again."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
