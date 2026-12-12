import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function CustomPropertiesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="custom-properties.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in focus' },
          { swatch: 'bg-macro', label: 'value stage' },
          { swatch: 'bg-micro', label: 'winner, result' },
          { swatch: 'bg-webapi', label: 'knocked out' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'invalid' },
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
              A <Term>custom property</Term> is an ordinary property whose value the browser does not understand. It
              cascades, it inherits, and its computed value is the text you wrote, with only nested{' '}
              <Code>var()</Code>s replaced. <Code>var()</Code> in a real property is a hole that is filled{' '}
              <Term>at computed-value time</Term>, on the element being computed, with that element’s own value of the
              custom property. Only after the hole is filled does the browser find out whether the result makes sense
              for the property. By then the cascade is over, so a bad fit can’t fall back to an earlier declaration.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Declared">
                any value containing <Code>var()</Code> is accepted at parse time, unchecked. It enters the cascade and
                can beat other declarations on specificity and order like any other.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Substituted">
                when the property is computed, each <Code>var(--x)</Code> becomes the element’s computed{' '}
                <Code>--x</Code>, or the fallback after the comma if <Code>--x</Code> is not set at all.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Computed">
                the substituted text is parsed as the property’s value and computed normally (<Code>2em</Code> →{' '}
                <Code>40px</Code>). If it doesn’t parse, the property behaves as <Code>unset</Code>.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Custom properties always inherit (unless registered with @property and inherits: false).',
                'An unregistered custom property’s computed value is its tokens: 2em stays 2em, and is resolved later by each property that uses it, against that element’s font size.',
                'var() inside a custom property is substituted on the element that declares it; children inherit the result, not the formula.',
                'The fallback in var(--x, fallback) is used only when --x is missing (the guaranteed-invalid value), not when its value is the wrong type.',
                'A declaration that is invalid at computed-value time becomes unset: inherit for inherited properties, initial for the rest. The losing declarations stay lost.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The fallback doesn’t fix a wrong type">
                <Code>color: var(--size, blue)</Code> with <Code>--size: 12px</Code> substitutes 12px, which is invalid,
                and the element inherits its parent’s colour. blue is never tried.
              </Trap>
              <Trap title="Two declarations aren’t a safety net">
                The old trick of writing a plain value first and a fancier one second works for values the parser can
                reject. A value with <Code>var()</Code> is never rejected at parse time, so it always replaces the plain
                one, even when it later turns out to be nonsense. Use <Code>@supports</Code> or a fallback inside{' '}
                <Code>var()</Code> instead.
              </Trap>
              <Trap title="@property gives it a type">
                <Code>@property --gap {'{'} syntax: '&lt;length&gt;'; inherits: true; initial-value: 0px {'}'}</Code> makes{' '}
                <Code>--gap</Code> compute to px on the element that declares it: in this sample card’s 2em becomes 20px, item
                inherits 20px and its padding is 20px, not 40px. A typed property can also animate.
              </Trap>
              <Trap title="What the console shows">
                <Code>getPropertyValue('--gap')</Code> returns the custom property’s computed value as text. Colours come
                back as <Code>rgb()</Code>: green is <Code>rgb(0, 128, 0)</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="Both paragraphs have a fallback of blue. What colour is each?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="--missing is not defined anywhere, so a uses the fallback: blue. --c is defined, so b substitutes 12px and never looks at the fallback. color: 12px is invalid at computed-value time, so it acts as unset and inherits the default black."
              />
              <Quiz
                filename="predict.html"
                question="The second margin-left uses a custom property set to red. What margin does p get?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="margin-left: var(--w) wins the cascade over 30px because it comes later and var() is accepted unchecked. It substitutes red, which is not a length, so the declaration acts as unset. margin-left doesn’t inherit, so unset is initial: 0px. The 30px is gone."
              />
              <Quiz
                filename="predict.html"
                question="kid sets --n to 5. How wide is it?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="--w is computed on :root, where var(--n) is 1, so its computed value is calc(1 * 10px). kid inherits that finished text; its own --n: 5 doesn’t reach back into --w. To make --w follow --n, declare --w on the element that sets --n (or on every element with *)."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
