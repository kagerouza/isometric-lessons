import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function CustomElementsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="custom-elements.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'callback running / in focus' },
          { swatch: 'bg-macro', label: 'upgraded to XTag' },
          { swatch: 'bg-micro', label: 'registered name' },
          { swatch: 'bg-neutral', label: 'plain HTMLElement' },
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
              A <Term>custom element</Term> is an ordinary element whose prototype the browser swaps once its name is
              registered. Tags can appear before the class does: they wait as plain elements, and{' '}
              <Code>customElements.define</Code> <Term>upgrades</Term> every one already in the document, in place.
              From then on the browser calls four methods on your class at fixed moments, always synchronously.
            </p>
            <KeyList>
              <KeyItem swatch="bg-neutral" name="Undefined">
                a valid custom name with no class yet. It renders as an inline element and matches{' '}
                <Code>:not(:defined)</Code>.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="The four callbacks">
                <Code>constructor</Code> (upgrade or creation), <Code>attributeChangedCallback</Code> (observed
                attributes only), <Code>connectedCallback</Code> (inserted into a document),{' '}
                <Code>disconnectedCallback</Code> (removed).
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Upgraded">
                the same object, now with <Code>XTag.prototype</Code>. References taken before <Code>define()</Code> keep
                working.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'On upgrade the order is constructor, then attributeChangedCallback for each observed attribute already present, then connectedCallback.',
                'createElement runs the constructor immediately when the name is defined; connectedCallback waits until insertion.',
                'Only attributes listed in static observedAttributes trigger attributeChangedCallback, and the list is read once at define().',
                'Moving an element (append to another parent) runs disconnectedCallback, then connectedCallback.',
                'Names must contain a hyphen and can be defined only once per registry; define() throws on a second call.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Work in connectedCallback, not the constructor">
                A constructor called by <Code>createElement</Code> sees no attributes and no children, and is not allowed to
                add them. Read attributes and render in <Code>connectedCallback</Code>, and guard against it running more
                than once.
              </Trap>
              <Trap title="Flash of undefined content">
                Before <Code>define()</Code>, the tag shows its raw children with no styling. Hide it with{' '}
                <Code>{':not(:defined) { visibility: hidden }'}</Code> or wait on <Code>customElements.whenDefined</Code>.
              </Trap>
              <Trap title="Properties set before the upgrade">
                <Code>el.value = 1</Code> on an undefined element creates an own property that hides the class’s setter
                later. Check for own properties in <Code>connectedCallback</Code> and re-apply them.
              </Trap>
              <Trap title="What the console shows">
                The callbacks run synchronously inside <Code>define()</Code>, <Code>setAttribute</Code>,{' '}
                <Code>append</Code> and <Code>remove</Code>, so the log order is the call order. Run in headless Edge.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="What does each constructor log?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The first x-a is upgraded by define(), and its data-n attribute was parsed long before, so the constructor sees 1. createElement runs the constructor before setAttribute, so the second one sees null."
              />
              <Quiz
                filename="predict.html"
                question="The element moves from #a to #b. What is logged?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="define() upgrades the element inside #a and connects it. append to #b removes it first (out) and inserts it again (in b): a move is a disconnect plus a connect."
              />
              <Quiz
                filename="predict.html"
                question="When does the hidden element become visible?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation=":not(:defined) hides it at first. define() upgrades it synchronously, so by the next line it is :defined and inline. whenDefined resolves a promise, so its callback runs after the script, and logs last."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
