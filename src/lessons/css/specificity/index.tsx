import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function SpecificityLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="specificity.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'this step’s rule · deciding column' },
          { swatch: 'bg-macro', label: 'one point of score' },
          { swatch: 'bg-micro', label: 'applies' },
          { swatch: 'bg-webapi', label: 'knocked out' },
          { swatch: 'bg-neutral', label: 'not compared' },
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
              <Term>Specificity</Term> is a score with three separate columns, not one number. Column a counts id
              selectors, column b counts classes, attribute selectors and pseudo-classes, column c counts type
              selectors and pseudo-elements. Two scores are compared column by column from the left, and the first
              column that differs decides. Nothing carries over between columns, so <Code>(1, 0, 0)</Code> beats{' '}
              <Code>(0, 11, 0)</Code>: a score is not a number in base 10, or in any base.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Counts">
                each <Code>#id</Code> in a; each <Code>.class</Code>, <Code>[attr]</Code> and{' '}
                <Code>:hover</Code>-style pseudo-class in b; each type like <Code>nav</Code> and each{' '}
                <Code>::before</Code> in c. Combinators and <Code>*</Code> count nothing.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Functional pseudo-classes">
                <Code>:is()</Code>, <Code>:not()</Code> and <Code>:has()</Code> score as their most specific
                argument, whichever argument matched. <Code>:where()</Code> always scores zero.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Not compared">
                specificity is only asked when origin, importance and layer have tied. An{' '}
                <Code>!important</Code> declaration never meets a normal one at this stage.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Score every selector as (a, b, c); compare a, then b, then c; the first difference decides.',
                'A tie in all three columns goes to the declaration that comes later in the source.',
                'For a selector list like h1, .title, each selector is scored separately: the one that matches the element counts.',
                'Inline style attributes are not part of the score; they are checked before specificity, as their own step.',
                'Use :where() for defaults you want any later rule to override, and :is() to group selectors without repeating them.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title=":is() scores its strongest argument, matched or not">
                <Code>:is(.btn, #nope)</Code> puts a point in column a even when only <Code>.btn</Code> matches. Mixing
                an id into an <Code>:is()</Code> list quietly makes every branch id-strength.
              </Trap>
              <Trap title=":not() is not free">
                <Code>:not(.x)</Code> adds a class to the score, although it excludes one. <Code>:not(#a)</Code> adds
                an id.
              </Trap>
              <Trap title="Escalating with ids and !important">
                Winning a fight by adding an id or <Code>!important</Code> makes the next override harder. Lower the
                default instead: wrap it in <Code>:where()</Code> or put it in an earlier <Code>@layer</Code>.
              </Trap>
              <Trap title="What the console shows">
                The sample changes the third rule’s selector through <Code>selectorText</Code>, so the same{' '}
                <Code>color: red</Code> competes with four different scores. Colours come back as{' '}
                <Code>rgb()</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="One id against eleven classes. Which colour?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="#x scores (1, 0, 0), the class chain (0, 11, 0). Column a decides first and eleven never overflows into it: red."
              />
              <Quiz
                filename="predict.html"
                question="An id and a class inside :where() against a bare h1. Which colour?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation=":where(#app .title) scores (0, 0, 0) and h1 scores (0, 0, 1). The h1 rule wins by one type selector: blue."
              />
              <Quiz
                filename="predict.html"
                question="Two important declarations and two normal ones with ids. Which colour?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The important declarations beat the normal ones before any score is read, ids or not. Between the two important ones specificity applies again: p.note (0, 1, 1) beats p (0, 0, 1): green."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
