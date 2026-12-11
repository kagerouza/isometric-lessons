import { LessonPlayer } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function EsModulesLesson() {
  return (
    <>
      <LessonPlayer
        code={code}
        filename="main.mjs · counter.mjs · logger.mjs"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'running / reading' },
          { swatch: 'bg-micro', label: 'evaluated' },
          { swatch: 'bg-macro', label: 'export slot' },
          { swatch: 'bg-webapi', label: 'TDZ / error' },
          { swatch: 'bg-[#334155]', label: 'import binding' },
        ]}
        renderScene={(step) => <Scene step={step} />}
      />

      <Article>
        <Section title="The mental model">
          <p>
            An ES module graph is loaded in three separate passes. <Term>Construction</Term> fetches and parses every file
            reachable from the entry, without running any of them. <Term>Instantiation</Term> (linking) creates each
            module's top-level variables and points every import at the exporting module's variable.{' '}
            <Term>Evaluation</Term> finally runs each module body once, dependencies before dependents.
          </p>
          <p className="mt-4">
            The key fact is what an import is: not a copy of a value, but a read-only view of a variable that lives in
            another module. That is why it is called a <Term>live binding</Term>.
          </p>
          <KeyList>
            <KeyItem swatch="bg-macro" name="Export slot">
              the exporting module's own variable. Only code in that module can assign to it.
            </KeyItem>
            <KeyItem swatch="bg-[#334155]" name="Import binding">
              a name in the importing module that reads straight through to the export slot, every time it is used.
            </KeyItem>
            <KeyItem swatch="bg-webapi" name="TDZ">
              a <Code>let</Code>, <Code>const</Code> or <Code>class</Code> export exists after linking but cannot be read
              until its declaration has run. Function declarations are ready at link time.
            </KeyItem>
            <KeyItem swatch="bg-micro" name="Module record">
              one per resolved URL. A module imported from ten places is parsed, linked and run exactly once.
            </KeyItem>
          </KeyList>
        </Section>

        <Section title="The rules">
          <Rules
            items={[
              'import and export are static: they sit at the top level, so the whole graph is known before any code runs.',
              "Evaluation is depth-first, post-order: a module's imports run first, in the order they are written, then its own body.",
              'Each module body runs at most once, however many modules import it.',
              "Imports are live: they always show the exporter's current value. They are also read-only: assigning to one throws a TypeError.",
              'A module with top-level await pauses its dependents (and only them) until the awaited promise settles.',
            ]}
          />
        </Section>

        <Section title="Traps worth knowing">
          <Traps>
            <Trap title="Circular imports meet the TDZ">
              If <Code>a.mjs</Code> imports <Code>b.mjs</Code> and <Code>b.mjs</Code> imports <Code>a.mjs</Code>, the
              graph can't put both first. Running <Code>a.mjs</Code> evaluates <Code>b</Code> first, while
              a's <Code>const</Code> exports are still uninitialised. Reading one at b's top level throws a
              ReferenceError; calling a hoisted function declaration from a works.
            </Trap>
            <Trap title="export default of a variable is a snapshot">
              <Code>export default count</Code> exports the value of an expression, evaluated once. Later changes to{' '}
              <Code>count</Code> don't show through the default import. <Code>{'export { count as default }'}</Code> keeps
              the live binding.
            </Trap>
            <Trap title="Side-effect order is import order">
              <Code>import './logger.mjs'</Code> imports nothing but still decides when logger's top-level code runs. If
              two modules both patch a global, the order of your import lines decides which wins.
            </Trap>
            <Trap title="Top-level await blocks dependents, not siblings">
              While a module awaits, modules that import it wait too. Its sibling imports that don't depend on it carry
              on running.
            </Trap>
          </Traps>
        </Section>

        <Section title="Check yourself">
          <div className="space-y-8">
            <Quiz
              question="A circular import: what is printed when you run node a.mjs?"
              code={`// a.mjs
import { b } from './b.mjs';
export function hi() { return 'hi from a'; }
export const a = 'A';
console.log('a sees', b);

// b.mjs
import { hi, a } from './a.mjs';
export const b = 'B';
console.log(hi());
console.log(a);`}
              answer="hi from a, then ReferenceError: Cannot access 'a' before initialization"
              explanation="a imports b, so b's body runs first. hi is a function declaration, initialised at link time, so the call works. a is a const whose line has not run yet: still in the TDZ. 'a sees' is never printed."
            />
            <Quiz
              question="Top-level await: in what order do the lines appear? (run node main.mjs)"
              code={`// main.mjs
import './slow.mjs';
import './fast.mjs';
console.log('main');

// slow.mjs
console.log('slow start');
await new Promise((r) => setTimeout(r, 100));
console.log('slow end');

// fast.mjs
console.log('fast');`}
              answer="slow start · fast · slow end · main"
              explanation="slow starts first because it is imported first. Its await pauses it, but fast does not depend on slow, so fast runs in the meantime. main depends on both, so it waits until slow finishes."
            />
            <Quiz
              question="Named versus default: what is printed?"
              code={`// counter.mjs
export let count = 0;
export default count;
export function inc() { count++; }

// main.mjs
import c, { count, inc } from './counter.mjs';
inc();
console.log(count, c);`}
              answer="1 0"
              explanation="The named import is a live view of the variable, so it shows 1. export default count evaluated the expression once, when count was 0, and stored that value in a separate hidden slot."
            />
          </div>
        </Section>
      </Article>
    </>
  )
}
