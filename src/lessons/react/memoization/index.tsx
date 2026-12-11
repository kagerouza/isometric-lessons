import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function MemoizationLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="App.jsx"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'running / new value' },
          { swatch: 'bg-macro', label: 'rendered this pass' },
          { swatch: 'bg-micro', label: 'reused from cache' },
          { swatch: 'bg-webapi', label: 'update queued' },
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
              Every render runs your whole component again and creates new objects and functions. Memoization is a{' '}
              <Term>one-entry cache</Term> that lets a render hand back what the previous render made, as long as the
              inputs it is keyed by are <Code>Object.is</Code>-equal.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="useMemo(fn, deps)">
                caches the value <Code>fn</Code> returns. On a render with equal deps it returns the stored value without
                calling <Code>fn</Code>.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="useCallback(fn, deps)">
                caches the function itself. It is <Code>useMemo(() =&gt; fn, deps)</Code>. It saves no work by itself; it
                keeps a reference stable for someone who compares it.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="memo(Component)">
                caches the last render of a component, keyed by its props. If every prop is <Code>Object.is</Code>-equal,
                React skips the component and its subtree.
              </KeyItem>
            </KeyList>
            <p>
              They work as a chain. <Code>memo</Code> only helps if the props are stable, and <Code>useCallback</Code> /{' '}
              <Code>useMemo</Code> on props only help if the child is wrapped in <Code>memo</Code> or uses them as effect
              dependencies.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Each cache holds one entry: the last value and the deps it was made with. Changing any dep replaces the entry.',
                'Deps and props are compared with Object.is: primitives by value, objects and functions by reference.',
                'useCallback does not stop the inner arrow from being created each render. It returns the old one instead of the new one.',
                'memo skips a render only when the parent rendered; a component’s own state change or a context it reads still renders it.',
                'The cache is a performance hint. React may throw it away (for example during development edits), so code must still be correct without it.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="An object created in render as a dependency">
                <Code>{'const options = { size: 10 }'}</Code> is a new object every render, so a <Code>useMemo</Code> keyed
                by it recomputes every time. Depend on <Code>options.size</Code>, or create the object inside the memo.
              </Trap>
              <Trap title="children are props too">
                <Code>{'<Card><b>title</b></Card>'}</Code> passes a new element object as <Code>children</Code> on every
                render, so <Code>memo(Card)</Code> never skips.
              </Trap>
              <Trap title="Memoizing cheap work">
                Comparing deps and storing values costs something. Measure with the React DevTools Profiler; most
                calculations under a millisecond are not worth caching.
              </Trap>
              <Trap title="The React Compiler is a build step">
                The React Compiler (v1.0, a Babel plugin) rewrites your components at build time and inserts this
                caching for you, at the level of individual values and JSX, including inline callbacks like{' '}
                <Code>bumpInline</Code>. It does not run in the browser, and the sample above was not compiled. It only
                handles code that follows the Rules of React; when it cannot, it leaves that component as written.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="useMemo keyed by an object: how many times does it compute?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="options is a new object on every render, so Object.is never matches the stored dep. The memo recomputes on mount and on both clicks."
              />
              <Quiz
                question="memo with children: how many times does Card render?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="JSX creates a new element object each time App renders. children is a prop, so memo sees a changed prop on every click."
              />
              <Quiz
                question="useCallback with a dependency: what is logged?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Clicking n leaves text unchanged, so onSave is the same function and Save is skipped. Editing changes text, so useCallback returns a new function and Save renders. That function closes over 'ab'."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
