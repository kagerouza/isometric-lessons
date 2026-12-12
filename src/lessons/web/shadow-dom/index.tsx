import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ShadowDomLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="shadow-dom.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in focus this step' },
          { swatch: 'bg-macro', label: 'shadow tree' },
          { swatch: 'bg-micro', label: 'style resolved / inherited' },
          { swatch: 'bg-neutral', label: 'document' },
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
              A <Term>shadow root</Term> is a second DOM tree hanging off an element, its <Term>host</Term>. It is
              attached, not appended: the host’s children don’t change, and the document tree doesn’t contain it.
              Anything that walks the document tree (selectors in page stylesheets, <Code>querySelector</Code>)
              stops at the host. The browser still renders the shadow tree in the host’s place, and the cascade and
              inheritance still connect the two trees through the host.
            </p>
            <KeyList>
              <KeyItem swatch="bg-neutral" name="Stops at the border">
                page selectors, including <Code>*</Code> and plain tag selectors; DOM queries from{' '}
                <Code>document</Code>; ids, which only need to be unique within their own tree.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Crosses the border">
                inherited properties (<Code>color</Code>, <Code>font</Code>…) through the host; custom properties,
                which also inherit; <Code>::part()</Code> for elements the component marks with <Code>part</Code>.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="The host itself">
                matched from both sides. Page rules beat the component’s <Code>:host</Code> rules, so{' '}
                <Code>:host</Code> is a default the page can override. With <Code>!important</Code> the order flips
                and the component wins.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Styles in a shadow root apply only inside it, and page styles apply only outside it, except on the host element.',
                'Inheritance follows the flat tree: a shadow element inherits from its host as if it were the host’s child.',
                'Custom properties inherit too, so var(--accent) is the intended way to theme a component from outside.',
                '::part(name) styles an exported element from outside; it cannot chain further (::part(a) span is invalid).',
                'mode: "closed" only hides host.shadowRoot from scripts. Styles are encapsulated the same way in both modes.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A reset with * still leaks colour">
                <Code>{'* { color: red }'}</Code> never matches inside the shadow tree, but it matches the host, and
                colour inherits. Non-inherited properties like <Code>margin</Code> stay at the browser defaults.
              </Trap>
              <Trap title="Closed mode is not security">
                A closed root still lives in the page’s JavaScript world. Code that runs before the component can patch{' '}
                <Code>attachShadow</Code>. Use it to discourage reaching in, not to protect secrets.
              </Trap>
              <Trap title="Fonts and @font-face">
                <Code>@font-face</Code> rules inside a shadow root are not reliably applied across browsers. Declare
                fonts in the page and let <Code>font-family</Code> inherit in.
              </Trap>
              <Trap title="What the console shows">
                <Code>getComputedStyle</Code> returns resolved values: colours as <Code>rgb()</Code> and font weights as
                numbers. The sample runs in headless Edge, served over http://localhost.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="A closed shadow root, and a page rule p { color: red }. What is logged?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Closed mode makes host.shadowRoot null for outside scripts, but this code kept the root from attachShadow. The page p rule still stops at the boundary, and nothing sets a colour inside, so the shadow p is the default black."
              />
              <Quiz
                filename="predict.html"
                question="The page says * { color: red; margin: 0 }. What colour and top margin does the shadow <p> get?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="* does not match inside the shadow tree, so margin: 0 never reaches the <p>, which keeps the default 1em (16px). But * does match the host x-a, and colour inherits from the host into the shadow tree."
              />
              <Quiz
                filename="predict.html"
                question="Two hosts use the same shadow style, p { color: var(--accent, red) }. What colour is each <p>?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Custom properties inherit across the boundary like color. Host a inherits --accent: green from :root; host b sets its own --accent: blue. The red fallback is never used."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
