import { LessonPlayer } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { useLang } from '../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function EqualityCoercionLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="equality-coercion.js"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'converted this step' },
          { swatch: 'bg-macro', label: 'used as it is' },
          { swatch: 'bg-[#334155]', label: 'earlier form' },
          { swatch: 'bg-micro', label: 'true' },
          { swatch: 'bg-webapi', label: 'false' },
        ]}
        az={{ steps: az.steps, legend: az.legend }}
        renderScene={(step, i) => <Scene step={step} stepIndex={i} />}
      />

      {lang === 'az' ? (
        <az.ArticleAz />
      ) : (
        <Article>
          <Section title="The mental model">
            <p>
              <Code>===</Code> compares without converting anything: different types are simply not equal.{' '}
              <Code>==</Code> runs the <Term>abstract equality</Term> algorithm (IsLooselyEqual in the spec), which
              converts one side at a time and starts over until both sides have the same type. It is a short, fixed list
              of stations, not a guess about what you meant. What <Code>===</Code> means for objects (same reference)
              is covered in <LessonLink course="js" slug="values-references">Values and references</LessonLink>.
            </p>
            <KeyList>
              <KeyItem swatch="bg-[#334155]" name="null?">
                <Code>null</Code> and <Code>undefined</Code> equal each other and nothing else. They are never converted.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="bool→num">
                a boolean on either side becomes a number first: <Code>true</Code> is 1, <Code>false</Code> is 0.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="obj→prim">
                an object compared to a primitive is asked for one: <Code>valueOf()</Code>, then{' '}
                <Code>toString()</Code> (or <Code>Symbol.toPrimitive</Code> if it has one).
              </KeyItem>
              <KeyItem swatch="bg-stack" name="str→num">
                a string compared to a number becomes a number: <Code>''</Code> is 0, <Code>'abc'</Code> is NaN.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="compare">
                same types now, so it is a strict comparison. Two objects are equal only if they are the same object.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Use === by default. The one common exception is x == null, which means "null or undefined" and nothing else.',
                'With ==, booleans turn into numbers before anything else, so x == true is only true for things that become 1.',
                "typeof null is 'object'. Check for null with x === null.",
                'NaN is the only value not equal to itself. Use Number.isNaN(x), or Object.is when you need "same value".',
                "Truthiness is a separate conversion (ToBoolean): only false, 0, -0, 0n, '', NaN, null and undefined are falsy.",
                'Number arithmetic is binary floating point: never compare computed decimals with ===.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="if (!x) treats 0 and '' as missing">
                A guard like <Code>if (!count)</Code> or <Code>if (count == false)</Code> also catches <Code>0</Code>,{' '}
                <Code>''</Code> and <Code>NaN</Code>. When 0 is a real value (a price, a quantity, an index), test for
                what you mean: <Code>count == null</Code>, or <Code>??</Code> instead of <Code>||</Code> for defaults.
              </Trap>
              <Trap title="null == 0 is false, but null >= 0 is true">
                Relational operators (<Code>&lt; &gt; &lt;= &gt;=</Code>) do not use the equality rules: they convert{' '}
                <Code>null</Code> to 0. So <Code>null</Code> is neither equal to 0 nor greater than it, yet it is greater
                than or equal.
              </Trap>
              <Trap title="indexOf cannot find NaN">
                <Code>indexOf</Code> uses <Code>===</Code>, so it returns -1 for NaN. <Code>includes</Code>,{' '}
                <Code>Set</Code> and <Code>Map</Code> use SameValueZero: NaN matches NaN, and 0 matches -0.
              </Trap>
              <Trap title="An object can choose what it equals">
                <Code>==</Code> calls your <Code>valueOf</Code> or <Code>toString</Code>, so any object can be made to
                equal a string or number. That is one more reason to keep <Code>==</Code> out of code you review.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Arrays, null and >=: what does this print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="[1] becomes '1' and then 1; [1, 2] becomes '1,2'. null only equals undefined, and undefined == 0 converts nothing, so both are false. But >= converts null to 0, so null >= 0 is true while null > 0 is false."
              />
              <Quiz
                question="NaN in arrays and Sets: what does this print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="indexOf compares with ===, so it never finds NaN. includes and Set use SameValueZero: NaN matches NaN and -0 matches 0. The Set keeps one NaN and one zero."
              />
              <Quiz
                question="Would you approve this priceLabel? Some items in the shop are free."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. !price is true for 0, so a free item shows 'price on request', the same as an unset one. if (price == false) has the same bug. Test for what you mean: if (price == null)."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
