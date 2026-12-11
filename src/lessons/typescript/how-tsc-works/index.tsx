import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function HowTscWorksLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="app.ts"
        steps={steps}
        outputTitle="tsc"
        legend={[
          { swatch: 'bg-stack', label: 'this line / this phase' },
          { swatch: 'bg-macro', label: 'held by the compiler' },
          { swatch: 'bg-micro', label: 'kept in the JS' },
          { swatch: 'bg-webapi', label: 'error' },
          { swatch: 'bg-muted', label: 'erased' },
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
              tsc is two programs sharing a front end. One answers "is this code consistent?" and the other writes
              JavaScript. Both start from the same tree, but only the first one needs types. The second throws them
              away: that is <Term>type erasure</Term>, and it is why nothing about your types exists when the code runs.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Scanner and parser">
                turn text into tokens and tokens into an <Term>AST</Term>. Only syntax errors come from here.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Binder">
                creates a <Term>symbol</Term> for each declaration, records scopes, merges same-named declarations,
                and builds the control-flow graph that narrowing later walks.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Checker">
                computes the type of every expression on demand and reports every type error. By far the biggest
                part of the compiler.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Emitter">
                transforms the tree into JavaScript for your <Code>target</Code>, plus <Code>.d.ts</Code> files and
                source maps if you ask for them.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                <>Interfaces, type aliases, annotations, <Code>declare</Code> and <Code>import type</Code> produce no JavaScript.</>,
                <>Some TypeScript syntax does generate code: <Code>enum</Code>, namespaces with values, constructor parameter properties, <Code>import =</Code> and <Code>export =</Code>.</>,
                <>Type errors don't stop emit. tsc writes the files anyway unless <Code>noEmitOnError</Code> is set.</>,
                <>Emit doesn't need the checker. That is why esbuild, swc and <Code>ts.transpileModule</Code> can compile one file at a time, very fast, and check nothing.</>,
                <><Code>erasableSyntaxOnly</Code> (TypeScript 5.8) reports every construct from rule 2, so the file can be run by stripping types alone.</>,
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Types don't check data at runtime">
                <Code>const n: number = JSON.parse(text)</Code> compiles, because <Code>JSON.parse</Code> returns{' '}
                <Code>any</Code>. At runtime <Code>n</Code> is whatever the text held. Data from outside needs a real
                check, like a schema validator.
              </Trap>
              <Trap title="Node runs TypeScript, but doesn't check it">
                Node 23.6+ (and 22.18+) runs <Code>.ts</Code> files by replacing type syntax with spaces. It never
                type-checks and ignores <Code>tsconfig.json</Code>, and it rejects an enum unless you add{' '}
                <Code>--experimental-transform-types</Code>. Run <Code>tsc --noEmit</Code> separately to get the
                errors.
              </Trap>
              <Trap title="A numeric enum maps both ways">
                The emitted object has a key for every name and every number, so <Code>Object.keys(Role)</Code> gives{' '}
                <Code>['0', '1', 'Admin', 'Guest']</Code>. Under erasableSyntaxOnly, an <Code>as const</Code> object
                plus a union type replaces most enums.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="What does tsc emit for this file?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="declare const and type Id are type-only and vanish. The enum becomes a real object. The parameter property public size is shorthand for a field plus an assignment, so the emitter writes both. Only the : Id annotation is dropped from the last line."
              />
              <Quiz
                question="With erasableSyntaxOnly on, which lines are reported?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The two constructs that generate code: the enum and the parameter property. Everything else disappears cleanly when the types are stripped, so a type-stripping runtime can execute it as is."
              />
              <Quiz
                question="Any errors? And what does it print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="JSON.parse returns any, which fits number without complaint. The annotation is erased, so nothing checks the value: n is the string 'seven', and strings have no toFixed."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
