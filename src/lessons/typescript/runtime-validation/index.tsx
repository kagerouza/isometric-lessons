import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RuntimeValidationLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="runtime-validation.ts"
        steps={steps}
        outputTitle="tsc"
        legend={[
          { swatch: 'bg-stack', label: 'runtime value, unchecked' },
          { swatch: 'bg-macro', label: 'a type, or code that checks' },
          { swatch: 'bg-micro', label: 'value matches its type' },
          { swatch: 'bg-webapi', label: 'value contradicts its type' },
          { swatch: 'bg-neutral', label: 'erased: no runtime code' },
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
              Types are erased: tsc checks them and then deletes them, so the JavaScript that runs has no idea what{' '}
              <Code>User</Code> was (see <LessonLink course="typescript" slug="how-tsc-works">How tsc works</LessonLink>).
              Inside your program that is fine, because every value was built by code tsc checked. At the{' '}
              <Term>trust boundary</Term> it is not: a request body, <Code>JSON.parse</Code>,{' '}
              <Code>response.json()</Code>, <Code>localStorage</Code>, environment variables and messages from another
              window all hand you values that no compiler ever saw. Whatever type you give them there is a claim, and
              only runtime code can check it.
            </p>
            <KeyList>
              <KeyItem swatch="bg-neutral" name="any">
                what <Code>JSON.parse</Code> returns. It turns checking off and spreads: anything read from it is{' '}
                <Code>any</Code> too.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="as User">
                a type assertion. It emits no code and converts nothing; tsc simply stops asking. If the data is wrong,
                you find out later, somewhere else, or never.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="unknown">
                the honest type for outside data: it holds anything, but you may not use it until a check narrows it.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="A validator">
                a function from <Code>unknown</Code> to your type that really tests each field, and returns either the
                value or an error. Run it once, at the edge, and the rest of the code can trust the type.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'A type annotation or cast on outside data is a guess. Only code that runs can check it.',
                'Give outside data the type unknown, not any, and let a validator turn it into your type.',
                'Validate once, at the boundary, and pass the typed result inward. Don’t re-check on every use.',
                'Return a result the caller has to look at ({ ok: true, … } | { ok: false, … }), or throw one clear error at the edge.',
                'A wrong value that does not crash is worse than one that does: "41" + 1 is "411", and it travels.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Generic fetch helpers are casts in disguise">
                <Code>{'async function get<T>(url): Promise<T> { return (await fetch(url)).json() }'}</Code> type-checks
                because <Code>json()</Code> returns <Code>any</Code>. Calling <Code>{'get<User>(…)'}</Code> is{' '}
                <Code>as User</Code> with better manners. The second quiz shows it.
              </Trap>
              <Trap title="A type predicate is only as good as its body">
                <Code>v is User</Code> makes tsc believe whatever the function returns (see{' '}
                <LessonLink course="typescript" slug="type-predicates">Type predicates</LessonLink>). Check every field
                you rely on, or the predicate is just another cast.
              </Trap>
              <Trap title="Don’t write it by hand twice: zod and friends">
                A hand-written validator and the <Code>User</Code> interface can drift apart. Schema libraries build both
                from one definition. With zod:{' '}
                <Code>{'const User = z.object({ name: z.string(), age: z.number() })'}</Code>, then{' '}
                <Code>{'type User = z.infer<typeof User>'}</Code>, and <Code>User.safeParse(data)</Code> returns{' '}
                <Code>{'{ success: true, data }'}</Code> or <Code>{'{ success: false, error }'}</Code>: the same idea
                as <Code>parseUser</Code> here. Valibot and ArkType do the same. The lesson writes it by hand so you see
                what such a library does for you.
              </Trap>
              <Trap title="as unknown as T">
                When tsc refuses a cast because the types don’t overlap, a double cast through <Code>unknown</Code>{' '}
                silences it. In a review, treat it as a sign that a check is missing.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="any versus unknown: which lines does tsc reject?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Both values are the same object at runtime, and both lines would print 42. But v is unknown, so tsc refuses v.age until you check it. w is any, so w.age is allowed, and so would be w.agee or w.age.toUpperCase()."
              />
              <Quiz
                question="A typed loader: what does tsc say, and what does it print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="JSON.parse returns any, and any fits the return type T, so load compiles without a cast in sight. ids is number[] to tsc, but at runtime it is the string 'oops': length 4, typeof string."
              />
              <Quiz
                question="A predicate that checks too little: what happens?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="isUser only tests that name exists. tsc trusts v is User, so u.age is a number as far as it knows. At runtime age is missing, u.age is undefined, and toFixed throws."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
