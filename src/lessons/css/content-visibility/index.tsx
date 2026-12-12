import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ContentVisibilityLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="content-visibility.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in focus' },
          { swatch: 'bg-macro', label: 'rendered · fence on' },
          { swatch: 'bg-micro', label: 'skipped · result' },
          { swatch: 'bg-webapi', label: 'forced layout' },
          { swatch: 'bg-neutral', label: 'undecided · off' },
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
              Normally a change anywhere can move anything: a taller paragraph pushes everything after it down,
              so the browser lays out and paints the whole document. <Code>contain</Code> is a promise that a
              subtree keeps to itself, and every promise lets the browser skip work. <Code>content-visibility:
              auto</Code> uses those promises to go one step further: while a subtree is far from the viewport,
              the browser doesn’t lay it out or paint it at all, and the box stands in at a{' '}
              <Term>placeholder size</Term> given by <Code>contain-intrinsic-size</Code>.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="The four fences">
                <Code>layout</Code>: what happens inside can’t move anything outside, and the box becomes a
                containing block for absolute and fixed children. <Code>paint</Code>: nothing draws or hit-tests
                outside the box. <Code>size</Code>: the box is sized as if it were empty.{' '}
                <Code>style</Code>: counters and quotes don’t leak out.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Skipped">
                an off-screen <Code>auto</Code> section has all four fences; its contents aren’t laid out, painted
                or hit-tested, and <Code>checkVisibility({'{'} contentVisibilityAuto: true {'}'})</Code> returns
                false for them.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Forced">
                asking for a size inside a skipped subtree, or switching it to <Code>visible</Code>, makes the
                browser lay that subtree out right then: the work comes back, just at a worse moment.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'content-visibility: auto always applies layout, style and paint containment, and adds size containment while the box is skipped.',
                'Which boxes are skipped is decided during a rendering update, from their distance to the viewport. Script that runs before that sees the placeholder sizes.',
                'contain-intrinsic-size: auto 300px uses 300 px until the box has rendered once, then its last rendered size.',
                'content-visibility: hidden always skips the contents, wherever the box is. The box itself stays in layout at its placeholder size, and its contents keep their state.',
                'contain: strict is size layout paint style; contain: content is layout paint style.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Paint containment clips">
                Dropdowns, tooltips and focus rings that overflow an <Code>auto</Code> section are cut off at its
                edge, even when it is on-screen. Keep overflowing UI outside the contained subtree.
              </Trap>
              <Trap title="A bad placeholder moves the scrollbar">
                When a section renders at a size other than its placeholder, everything below shifts and the
                scrollbar thumb jumps. Pick a placeholder close to the real size and keep the <Code>auto</Code>{' '}
                keyword.
              </Trap>
              <Trap title="Measuring defeats it">
                Code that reads <Code>offsetHeight</Code> or <Code>getBoundingClientRect()</Code> inside every
                section forces those layouts anyway. Find-in-page, anchor links and focus also render a skipped
                section, which is what you want.
              </Trap>
              <Trap title="What the console shows">
                The script waits for one frame and then reads sizes; that is the only timing in it, and it gave
                the same output on three runs. The sample runs in an 800 × 600 viewport with the default 8 px body
                margin. The “auto remembers” step is described, not logged: the headless run doesn’t scroll.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="box has contain: size and a 120 px child. What is its height, before and after contain-intrinsic-size?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Size containment sizes the box as if it had no children, so its height is 0 even though the paragraph is 120 px tall. contain-intrinsic-size gives the empty box a size to use instead: 50 px tall."
              />
              <Quiz
                filename="predict.html"
                question="tip is absolutely positioned 120 px down. Where is it, and can you click it, before and after card gets contain: paint?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="At first tip measures from the initial containing block: top 120, and (50, 140) hits it. Paint containment makes card its containing block, so it moves to 8 + 120 = 128, and it is clipped at card’s bottom edge (108): the point now misses it."
              />
              <Quiz
                filename="predict.html"
                question="An on-screen box gets content-visibility: auto. What is under (20, 100) before and after?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The box is 50 px tall and its paragraph overflows to 158 px, so (20, 100) first hits the paragraph. auto applies paint containment even on-screen, and the overflow is clipped and no longer hit-tested."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
