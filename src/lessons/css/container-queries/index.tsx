import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ContainerQueriesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="container-queries.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'this step’s change' },
          { swatch: 'bg-macro', label: 'query container' },
          { swatch: 'bg-micro', label: 'query matches' },
          { swatch: 'bg-webapi', label: 'ignored when sizing card' },
          { swatch: 'bg-neutral', label: 'plain box' },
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
              A media query asks about the viewport, which nothing on the page can resize. A{' '}
              <Term>container query</Term> asks about an element, and elements are normally sized by what is
              inside them. If a query could restyle the contents and the contents could resize the container, the
              answer would chase its own tail. So <Code>container-type: inline-size</Code> does two things: it
              makes the element a query container, and it applies <Term>inline-size containment</Term>, which
              tells layout to work out the element’s width as if it had no children. The width has to come from
              outside: a block parent that stretches it, a grid or flex track, or an explicit <Code>width</Code>.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Query container">
                any element with <Code>container-type: inline-size</Code> (or <Code>size</Code>). An{' '}
                <Code>@container</Code> rule matches against the nearest ancestor container of the element it
                styles, never against the element itself.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Ignored when sizing">
                the container’s children still lay out and can overflow, but they no longer contribute to its
                width. A shrink-to-fit container (inline-block, float, absolute, a <Code>width: fit-content</Code>{' '}
                box) therefore collapses to 0.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Query matches">
                once the container’s width meets the condition, the rule’s declarations join the cascade like any
                other rule. Resize the container and the answer changes, whatever the viewport does.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'container-type: inline-size contains only the inline axis: height still comes from the contents. container-type: size contains both, so the container needs a height from outside too.',
                'An unnamed @container picks the nearest ancestor container. @container name (…) picks the nearest ancestor whose container-name includes that name.',
                'container: page / inline-size is shorthand for container-name: page and container-type: inline-size.',
                'cqi, cqb, cqw, cqh, cqmin and cqmax are 1 % of the query container’s content box. With no container they fall back to the small viewport units.',
                'A container cannot query itself: put the container on a wrapper and style the children.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The vanishing sidebar">
                Put <Code>container-type</Code> on a floated or inline-block element, or on a flex item with{' '}
                <Code>flex: none</Code>, and it collapses to 0 wide. Give it a width, or move the container onto
                a parent whose width is set from outside.
              </Trap>
              <Trap title="A query never sees padding">
                Size conditions and cq units measure the container’s content box. A 440 px border-box card with
                20 px padding on each side answers as 400 px.
              </Trap>
              <Trap title="Containment has side effects">
                A container’s contents no longer feed its intrinsic width, so inside a fit-content parent, a
                grid <Code>auto</Code> track or a <Code>min-content</Code> calculation it stops growing with long
                words or wide images. Only add{' '}
                <Code>container-type</Code> where a query needs it.
              </Trap>
              <Trap title="What the console shows">
                <Code>getBoundingClientRect().width</Code> is the used width, so the 0 is real.{' '}
                <Code>getComputedStyle(row).display</Code> shows whether the <Code>@container</Code> rule applied.
                The sample runs in an 800 × 600 viewport with the default 8 px body margin.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="A floated sidebar becomes a container. How wide and how tall is it?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="A float is shrink-to-fit, and inline-size containment says its children don’t count toward its width, so it is 0 wide. Only the inline axis is contained: its height still comes from the 40 px logo."
              />
              <Quiz
                filename="predict.html"
                question="Two containers, 600 px and 200 px wide. What do .a and .b compute to?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The unnamed query asks the nearest container, inner, which is only 200 px: .a stays a block. The query named page skips inner and asks outer, which is 600 px: .b becomes flex."
              />
              <Quiz
                filename="predict.html"
                question="bar is 10cqi wide. What width does it log, before and after the card grows?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="cqi measures the container’s content box: 440 px minus 40 px of padding is 400, and 10 % of that is 40. At 640 px the content box is 600, so 60."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
