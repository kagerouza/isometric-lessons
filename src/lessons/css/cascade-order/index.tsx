import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function CascadeOrderLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="cascade-order.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'filter asking now' },
          { swatch: 'bg-macro', label: 'filter already asked' },
          { swatch: 'bg-neutral', label: 'still in the running' },
          { swatch: 'bg-webapi', label: 'knocked out' },
          { swatch: 'bg-micro', label: 'applies' },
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
              For every property of every element, the browser collects all the declarations that match, from
              its own stylesheet and from yours. Then it runs them through a fixed series of{' '}
              <Term>filters</Term>. Each filter keeps only the strongest declarations by one measure and passes
              them on. The first filter that leaves a single declaration standing decides, and the filters after
              it are never asked. That is why a selector with an id can lose to a bare <Code>a</Code>: the
              contest was settled at the layer filter, before specificity got a turn.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Origin and importance">
                user-agent, user and author stylesheets, each split into normal and <Code>!important</Code>.
                Normal author beats normal user-agent; any important declaration beats any normal one.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Layer">
                inside the author origin, declarations outside any <Code>@layer</Code> beat those in layers,
                and later layers beat earlier ones. A <Code>style</Code> attribute is checked just before this.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Specificity, then order">
                only for declarations that tied so far: the higher (a, b, c) score wins, and if that ties too,
                the declaration that appears later in the source wins.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Knocked out">
                a declaration that loses at any filter is gone for this element and property. It does not come
                back at a later filter, however specific or late it is.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'The order is: origin and importance, then element-attached styles (the style attribute), then layer, then specificity, then order of appearance.',
                'Origin order for normal declarations: user-agent, then user, then author (author wins). For !important it reverses: important user-agent beats important user beats important author.',
                'The cascade runs per property. One rule can win color and lose margin on the same element.',
                'Order of appearance counts across every stylesheet: later <style> and <link> elements come later.',
                'If no declaration survives at all, the value comes from inheritance or the property’s initial value.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Origin and importance are one filter">
                The spec treats them as a single step with eight ranks, not two questions. It only matters for
                user-agent and user <Code>!important</Code> declarations, which beat the page’s own important
                ones. Forms and accessibility settings use this.
              </Trap>
              <Trap title="A style attribute is not unbeatable">
                Inline styles beat every selector in the page, but they are still normal declarations. One{' '}
                <Code>!important</Code> in a stylesheet beats them, because importance is asked first.
              </Trap>
              <Trap title="Specificity is not the first question">
                Raising specificity to win a fight only works when everything before it tied. Against a declaration
                that is unlayered or important, no selector is strong enough.
              </Trap>
              <Trap title="What the console shows">
                <Code>getComputedStyle</Code> reports the winning value as resolved by the browser, so named
                colours come back as <Code>rgb()</Code>. The sample runs in headless Edge, where an unvisited link
                is <Code>rgb(0, 0, 238)</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="The paragraph has a style attribute, and the stylesheet has a bare p selector. Which colour applies?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The style attribute is checked after origin and importance. The !important declaration wins at the importance filter, so the style attribute never gets its turn: red."
              />
              <Quiz
                filename="predict.html"
                question="An important declaration in a layer against a normal one with an id, unlayered. Which colour?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Importance comes before layer and specificity. The layered p is important and #msg.note is not, so #msg.note drops at filter 2: red."
              />
              <Quiz
                filename="predict.html"
                question="What colour is each paragraph?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="All three rules are unlayered author rules. For one, .box p and p.note both score (0, 1, 1), so order picks the later p.note: green. For two, only .box p (0, 1, 1) and p (0, 0, 1) match; specificity decides before order: red."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
