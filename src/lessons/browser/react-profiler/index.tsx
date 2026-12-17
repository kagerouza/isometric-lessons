import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ReactProfilerLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="react-profiler.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a component or row at rest' },
          { swatch: 'bg-micro', label: 'skipped by memo, reused' },
          { swatch: 'bg-webapi', label: 'rendered for nothing' },
          { swatch: 'bg-neutral', label: 'not part of this commit' },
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
              Every time React applies an update to the page it makes a <Term>commit</Term>, and it reports each commit
              to the DevTools hook. The <Term>Profiler</Term> records those reports while you click, then shows them
              one commit at a time: which components rendered, how long each took, and, with “Record why each component
              rendered” switched on in its settings, <Term>why</Term>. It doesn’t guess: it compares each component’s
              props and hooks with their values in the previous commit.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="hook N changed">
                this component’s own state changed. That is where an update starts.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="props changed: x">
                its parent passed a different value for x. Needed if x really changed; a waste if x is a new object or
                function with the same content.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="parent rendered">
                nothing about it changed: it ran because the component above it did. Fine when cheap; a candidate for
                memo when the row is slow.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="mounted / did not render">
                first render, or skipped: memo found the props equal, so the row is grey.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Reading a recording">
            <p>
              Record the smallest interaction that feels slow, one click, not a whole session. The commit bars at the
              top right are one per commit; their height is time. Pick the tallest, then read the flame chart (who
              rendered, nested) or the ranked chart (slowest first). Click a component to see why it rendered. Then
              decide: a needed render that’s slow is a rendering-cost problem; an unneeded one is a props or structure
              problem. The rules for when React re-renders are in{' '}
              <LessonLink course="react" slug="why-rerender">
                why components re-render
              </LessonLink>{' '}
              and the fixes in{' '}
              <LessonLink course="react" slug="memoization">
                memoization
              </LessonLink>
              ; this lesson is about reading the answer the Profiler already worked out.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Turn on “Record why each component rendered” in the Profiler settings before you record.',
                'Record one interaction, then start from the tallest commit bar.',
                'Read the reason before adding memo: “props changed” on a memoized component means a new object or function is passed every render.',
                'Fix “props changed: onX” with a stable function (useCallback or moving it out), not by removing memo.',
                'Don’t chase “parent rendered” rows that cost nothing; record again after a fix and compare.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="memo that never skips">
                memo compares each prop with <Code>Object.is</Code>. An inline <Code>{'() => …'}</Code>,{' '}
                <Code>{'{…}'}</Code> or <Code>[…]</Code> is new on every render, so the Profiler shows “props changed”
                every time and memo only adds a comparison. Quiz 3 is that PR.
              </Trap>
              <Trap title="Development builds are slower">
                Timings from a development build include React’s dev checks. Trust which components rendered and why;
                measure durations again in a production build (with the profiling build of react-dom) before you report
                numbers.
              </Trap>
              <Trap title="Two commits for one click">
                An effect that sets state after rendering causes a second commit right after the first. The Profiler
                shows two bars; the second one’s reason names the hook the effect set.
              </Trap>
              <Trap title="What the console shows">
                The sample runs in headless Edge on localhost:5300. <Code>open(…, {'{ react: true }'})</Code> installs a
                stand-in on <Code>__REACT_DEVTOOLS_GLOBAL_HOOK__</Code>, the global the extension uses; it is not the
                extension. React calls the stand-in’s <Code>onCommitFiberRoot</Code> on every commit;{' '}
                <Code>page.react.profile()</Code> keeps the commits made during the callback and compares each rendered
                fiber with its previous version. It prints no durations, only who rendered and why.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Two clicks are recorded. What does the Profiler say for each commit?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Two clicks, two commits. Badge appears on the first one, so its reason is mounted; on the second it already exists and renders only because App did."
              />
              <Quiz
                filename="predict.js"
                question="Footer is now memoized and onClose comes from useCallback. Which components render on a click?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Only the update itself and the component that shows the number. MemoFooter has no props, and close is the same function every render, so memo skips both Ad and Footer: their rows are grey."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? It wraps Footer in memo so it stops re-rendering."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. links is a new array literal on every render, so memo sees a changed prop and Footer renders anyway. Move the array out of App (a module constant) and the Footer row disappears."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
