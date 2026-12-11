import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function TsconfigStrictLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="strictness.ts"
        steps={steps}
        outputTitle="tsc"
        legend={[
          { swatch: 'bg-stack', label: 'flipped / looked at now' },
          { swatch: 'bg-macro', label: 'flag on' },
          { swatch: 'bg-webapi', label: 'error reported' },
          { swatch: 'bg-muted', label: 'off / compiles silently' },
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
              The checker's rules are not fixed. Each <Term>flag</Term> in <Code>tsconfig.json</Code> decides whether
              one kind of doubtful code is allowed. With them off, TypeScript fills the gaps with optimistic guesses:{' '}
              <Code>any</Code> for a missing type, no <Code>undefined</Code> anywhere. <Code>strict</Code> is not a
              mode of its own. It is a shortcut that turns on a family of flags, and every new strict flag added in a
              later release joins it automatically.
            </p>
            <KeyList>
              <KeyItem swatch="bg-muted" name="Loose">
                the code compiles, and the bugs move to runtime: <Code>age.toFixed</Code> on a missing key.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="strict: true">
                noImplicitAny, strictNullChecks, strictFunctionTypes, strictBindCallApply,
                strictPropertyInitialization, noImplicitThis, useUnknownInCatchVariables, alwaysStrict,
                strictBuiltinIteratorReturn.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Beyond strict">
                opt-in flags with real costs and real catches: noUncheckedIndexedAccess, exactOptionalPropertyTypes,
                and the lint-like noImplicitReturns, noFallthroughCasesInSwitch, noImplicitOverride.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                <><Code>"strict": true</Code> turns on the whole family. Naming one of them explicitly overrides it, e.g. <Code>"noImplicitAny": false</Code>.</>,
                <><Term>strictNullChecks</Term> is the one that matters most: without it <Code>null</Code> and <Code>undefined</Code> fit every type and are never reported.</>,
                <><Term>strictPropertyInitialization</Term> only works together with strictNullChecks.</>,
                <><Term>noUncheckedIndexedAccess</Term> adds <Code>| undefined</Code> to <Code>arr[i]</Code> and <Code>record[key]</Code>, but not to <Code>for…of</Code> loops, which never go past the end.</>,
                <><Term>exactOptionalPropertyTypes</Term> separates "key absent" from "key present with value undefined", which matters for <Code>'debug' in opts</Code> and <Code>Object.keys</Code>.</>,
                <>Flags only change what is reported. The emitted JavaScript is the same either way.</>,
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Methods are checked more loosely than function properties">
                strictFunctionTypes compares parameters contravariantly only for function-typed properties. A
                method written as <Code>handle(x): void</Code> is still checked bivariantly, so a handler that only
                accepts strings slips into a slot that promises numbers too.
              </Trap>
              <Trap title="Turning strict on later is a migration">
                On an existing codebase, strictNullChecks alone can report thousands of errors. Turn flags on one at
                a time, or per folder with a second tsconfig, rather than flipping <Code>strict</Code> in one commit.
              </Trap>
              <Trap title="The ! escape hatch">
                <Code>owner!: string</Code> silences strictPropertyInitialization, and <Code>age!</Code> silences a
                possibly-undefined error. Both are promises the compiler can't check; each one is a place a runtime{' '}
                <Code>undefined</Code> can come back.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="strict is on, but noImplicitAny is turned back off. What is reported?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="A flag named after strict overrides it, so s is silently any again. strictNullChecks is still on, so null can't go into a number."
              />
              <Quiz
                question="With noUncheckedIndexedAccess, which lines are errors?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="for…of only visits elements that exist, so w is a string. words[0] and env.HOME are lookups by index or key, so both get | undefined, even when you know the array has two items."
              />
              <Quiz
                question="Same function, two slots. Which assignment fails under strict?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Prop.on is a function-typed property, checked contravariantly: a function that only takes strings can't stand in for one that must take numbers. Method.on is a method, which strictFunctionTypes deliberately leaves bivariant, so line 7 passes."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
