import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ModulesDeclarationsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="vendor.d.ts + main.ts"
        steps={steps}
        outputTitle="tsc"
        legend={[
          { swatch: 'bg-stack', label: 'this line' },
          { swatch: 'bg-macro', label: 'known to the checker' },
          { swatch: 'bg-micro', label: 'check passes' },
          { swatch: 'bg-webapi', label: 'error' },
          { swatch: 'bg-muted', label: 'never read by tsc' },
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
              tsc does not run or read a library's JavaScript to learn its types. It reads a{' '}
              <Term>declaration file</Term> (<Code>.d.ts</Code>): types only, no code, every value marked{' '}
              <Code>declare</Code>, meaning "this exists at runtime". The checker then keeps one <Term>symbol</Term> per
              name. When several declarations share a name, they all feed that one symbol: that is{' '}
              <Term>declaration merging</Term>, and <Term>module augmentation</Term> is the same thing aimed at someone
              else's module.
            </p>
            <KeyList>
              <KeyItem swatch="bg-muted" name="The JavaScript">
                what actually runs. tsc takes its shape on trust from the declaration.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="The declaration">
                a <Code>.d.ts</Code> next to the package's JS (its <Code>types</Code> field), an{' '}
                <Code>@types/…</Code> package from DefinitelyTyped, or your own <Code>declare module</Code>.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="The merged symbol">
                what the checker uses: every interface declaration with that name, stacked into one type.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                <>A package import gets its types from the package's own <Code>.d.ts</Code>, an <Code>@types</Code> package, or a <Code>declare module 'name'</Code> somewhere in the program. Without one, the import is an error.</>,
                <>Interfaces with the same name in the same scope merge. Their members are combined into one interface.</>,
                <>A property declared twice must have the same type both times, or it is an error.</>,
                <>Type aliases never merge: a second <Code>type</Code> with the same name is a duplicate identifier.</>,
                <><Code>declare module 'x'</Code> inside a file that imports or exports is an augmentation: it reopens module x and merges into its interfaces.</>,
                <><Code>declare global</Code> does the same for global types such as <Code>Window</Code>, and also only works inside a module file.</>,
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A .d.ts can lie">
                Nothing checks a declaration against the JavaScript it describes. If the <Code>.d.ts</Code> says{' '}
                <Code>slug</Code> returns a string and the code returns <Code>null</Code>, your program type-checks and
                crashes. Hand-written declarations deserve the same review as code.
              </Trap>
              <Trap title="Scripts versus modules">
                A file with no top-level <Code>import</Code> or <Code>export</Code> is a script: its declarations are
                global, and <Code>declare module</Code> or <Code>declare global</Code> mean something different there.
                An empty <Code>{'export {}'}</Code> turns it into a module.
              </Trap>
              <Trap title="Merging is global and silent">
                An augmentation anywhere in the program changes the type for every file. A stray{' '}
                <Code>interface Request</Code> in one file can add a required field that breaks code far away.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="This file has no import or export. What does tsc report?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Without an import or export the file is a script, and declare global is only allowed in a module. The augmentation is rejected, so Window never gains appVersion. Add export {} and both errors go away."
              />
              <Quiz
                question="Interfaces merge. Do type aliases?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The two Point interfaces merge into { x; y }. A type alias is a single name for a single type, so a second Size is a duplicate, reported at both declarations."
              />
              <Quiz
                question="Two declarations disagree on port. What happens?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Merging adds members; it can't change one. The second declaration of port must repeat the type number. host is a new member and merges without complaint."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
