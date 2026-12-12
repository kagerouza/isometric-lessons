import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ComputedValuesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="computed-values.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in focus' },
          { swatch: 'bg-macro', label: 'value stage' },
          { swatch: 'bg-micro', label: 'value produced' },
          { swatch: 'bg-neutral', label: 'other' },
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
              Winning the cascade is only the start. The winning declaration gives the <Term>specified value</Term>.
              The browser then <Term>computes</Term> it: relative units like <Code>em</Code> become absolute lengths,
              keywords like <Code>inherit</Code> and <Code>initial</Code> are replaced, but anything that needs layout
              (a percentage width) is left alone. Layout finally turns that into the <Term>used value</Term>, the number
              the box is actually drawn with. Inheritance copies the <em>computed</em> value from parent to child, so
              every level of the tree is finished before the next one starts.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Specified">
                the cascade’s winner for this element and property, or, when nothing declares it, the parent’s computed
                value (inherited properties) or the initial value (the rest).
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Computed">
                absolute where it can be without layout: <Code>1.5em</Code> → <Code>30px</Code>,{' '}
                <Code>inherit</Code> → the parent’s computed value, <Code>initial</Code> → the spec’s initial value.{' '}
                <Code>50%</Code> width stays <Code>50%</Code>. This is what children inherit.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Used">
                after layout: every length in px, percentages resolved against the containing block. What{' '}
                <Code>getComputedStyle</Code> returns for <Code>width</Code> and <Code>height</Code> of a rendered box.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'In font-size, em and % refer to the parent’s computed font size. In every other property, em refers to the element’s own computed font size.',
                'inherit takes the parent’s computed value, for any property, inherited or not.',
                'initial takes the initial value from the property’s spec (font-size: medium = 16px, display: inline, color: canvastext), not what the browser stylesheet sets.',
                'unset is inherit for inherited properties (color, font-*, line-height, visibility) and initial for the rest (margin, padding, width, border).',
                'getComputedStyle returns the resolved value: the computed value for most properties, the used value for width, height, margin, padding, top/left and a few others when the element is rendered.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Nested em runs away">
                <Code>li {'{'} font-size: 0.8em {'}'}</Code> looks harmless until lists nest: every level multiplies the
                one above. Use <Code>rem</Code> (relative to the root element) when you don’t want compounding.
              </Trap>
              <Trap title="line-height: 1.5 vs 1.5em">
                A unitless line-height computes to the number itself, and each child multiplies it by its own font
                size. <Code>1.5em</Code> computes to a fixed length on the parent, and children inherit that length
                even when their text is much bigger.
              </Trap>
              <Trap title="initial is not the browser default">
                <Code>display: initial</Code> on a <Code>div</Code> gives <Code>inline</Code>, because the spec’s initial
                value of <Code>display</Code> is inline; <Code>block</Code> comes from the browser stylesheet. Use{' '}
                <Code>revert</Code> to go back to the browser’s own style.
              </Trap>
              <Trap title="What the console shows">
                The sample runs in an 800 × 600 viewport with the default 8 px body margin, so <Code>.c</Code>’s content
                box is 784 − 2 × 45 = 694 px wide and half of it is 347 px.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="Both paragraphs have 30px text. What line-height does each inherit?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="1.5em is computed on .em as a length, 1.5 × 10px = 15px, and children inherit 15px. The unitless 1.5 is inherited as the number, so the paragraph multiplies it by its own 30px: 45px."
              />
              <Quiz
                filename="predict.html"
                question="The parent has padding and colour. What does unset give the child?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="padding doesn’t inherit, so unset means initial: 0px. color inherits, so unset means inherit and the child takes the parent’s computed red."
              />
              <Quiz
                filename="predict.html"
                question="Three nested list items, each font-size: 0.8em. How big is the deepest one?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Each li multiplies its parent’s computed size: 16 × 0.8 = 12.8, × 0.8 = 10.24, × 0.8 = 8.192px. The ul elements in between have no font-size and simply pass the value on."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
