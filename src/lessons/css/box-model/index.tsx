import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function BoxModelLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="box-model.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'width / measured now' },
          { swatch: 'bg-micro', label: 'content' },
          { swatch: 'bg-macro', label: 'padding' },
          { swatch: 'bg-neutral', label: 'border, earlier logs' },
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
              Every box is four nested rectangles: <Term>content</Term>, then <Term>padding</Term> around it, then the{' '}
              <Term>border</Term>, then <Term>margin</Term> outside. <Code>width</Code> sets the size of one of those
              rectangles, and <Code>box-sizing</Code> says which: the content box (the default) or the border box. Every
              measuring API also reads one fixed rectangle. Once you know which edge each number stops at, the arithmetic
              is just adding up the layers in between.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="content-box">
                <Code>width</Code> is the content. Padding and border are added outside it: 200 + 2 × 20 + 2 × 5 = 250 px
                on screen.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="border-box">
                <Code>width</Code> is the border box. Padding and border are taken out of it: the content gets 200 − 50 =
                150 px, and the box is 200 px on screen.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Measuring">
                <Code>offsetWidth</Code> and <Code>getBoundingClientRect().width</Code>: the border box.{' '}
                <Code>clientWidth</Code>: the padding box minus any scrollbar. <Code>getComputedStyle().width</Code>:
                the box <Code>box-sizing</Code> names. None of them include margin.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'content-box: rendered width = width + padding-left + padding-right + border-left + border-right.',
                'border-box: rendered width = width, and content = width − padding − border, never below 0.',
                'offsetWidth is an integer (rounded); getBoundingClientRect() is fractional and includes transforms.',
                'clientWidth excludes borders and scrollbars and is 0 for inline boxes.',
                'Margins are outside every one of these numbers; they only move the box and its neighbours.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="border-box has a floor">
                If padding and border add up to more than <Code>width</Code>, the content can’t go below zero, so the box
                grows past the width you set.
              </Trap>
              <Trap title="transform changes the rect, not the layout">
                <Code>transform: scale(2)</Code> doubles <Code>getBoundingClientRect()</Code>, but{' '}
                <Code>offsetWidth</Code>, <Code>clientWidth</Code> and the space the box takes in the flow stay the same.
              </Trap>
              <Trap title="The usual reset">
                <Code>*, *::before, *::after {'{'} box-sizing: border-box {'}'}</Code> makes <Code>width: 50%</Code> plus
                padding fit in half its container, which is why most stylesheets start with it.
              </Trap>
              <Trap title="What the console shows">
                The sample runs in an 800 × 600 viewport at DPR 1, with the default 8 px body margin. The two-space indent
                in the output is part of the logged strings.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="A border-box tag is 30px wide with 20px padding each side and a 2px border. What is its offsetWidth?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Padding and border alone are 2 × 20 + 2 × 2 = 44px, more than the 30px width. The content can’t be negative, so it becomes 0 and the border box grows to 44."
              />
              <Quiz
                filename="predict.html"
                question="The box is scaled to twice its size. What do offsetWidth and the rect say?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="offsetWidth is the layout size: 100 + 2 × 10 = 120. getBoundingClientRect measures what is drawn, after the transform: 240."
              />
              <Quiz
                filename="predict.html"
                question="width is 100.6px with a 1px border. What do offsetWidth and the rect width print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The border box is about 102.6px. Layout stores sizes in 1/64 px steps, so the rect reports 102.59375, while offsetWidth rounds it to the integer 103."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
