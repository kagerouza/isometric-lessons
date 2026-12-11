import { LessonPlayer } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ClosuresLesson() {
  return (
    <>
      <LessonPlayer
        code={code}
        filename="closures.js"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'running frame' },
          { swatch: 'bg-micro', label: 'env #1' },
          { swatch: 'bg-macro', label: 'env #2' },
          { swatch: 'bg-[#334155]', label: 'binding / function' },
        ]}
        renderScene={(step) => <Scene step={step} />}
      />

      <Article>
        <Section title="The mental model">
          <p>
            Variables don't live in stack frames. They live in <Term>environment records</Term>, small objects on the
            heap that map names to values. Every record has a link to its <Term>outer</Term> record, and that chain is the
            scope chain a name lookup walks.
          </p>
          <KeyList>
            <KeyItem swatch="bg-[#334155]" name="Function object">
              created when the <Code>function</Code> expression runs. It stores the current record in{' '}
              <Code>[[Environment]]</Code>.
            </KeyItem>
            <KeyItem swatch="bg-stack" name="Call">
              makes a new record for the parameters and locals, whose outer link is the function's{' '}
              <Code>[[Environment]]</Code>, not the caller's.
            </KeyItem>
            <KeyItem swatch="bg-micro" name="Lifetime">
              a record lives as long as anything can reach it. A returned function keeps its whole record alive.
            </KeyItem>
          </KeyList>
        </Section>

        <Section title="The rules">
          <Rules
            items={[
              'Scope is decided where a function is written (lexical), never where it is called.',
              'A lookup checks the current record, then its outer, then its outer, up to global. First match wins.',
              'Each call creates a new record, so two calls never share their locals.',
              'Closures capture bindings, not values: they see later writes to the same variable.',
            ]}
          />
        </Section>

        <Section title="Traps worth knowing">
          <Traps>
            <Trap title="var in a loop is one binding">
              <Code>var</Code> is function-scoped, so every callback created in the loop closes over the same{' '}
              <Code>i</Code>. <Code>let</Code> creates a fresh binding per iteration, which is why switching to it fixes
              the classic bug.
            </Trap>
            <Trap title="Closures can hold more than you think">
              Engines may keep a record alive as long as any closure from that scope is reachable. A large array next to
              a tiny callback in the same function can leak with it.
            </Trap>
            <Trap title="Stale closures in UI code">
              A callback created during one render reads the variables of that render. If it runs later, it sees old
              values. That is the source of most "stale state" bugs in React hooks.
            </Trap>
          </Traps>
        </Section>

        <Section title="Check yourself">
          <div className="space-y-8">
            <Quiz
              question="var vs let: what does this print?"
              code={`var fns = [];
for (var i = 0; i < 3; i++) fns.push(() => i);

let gns = [];
for (let j = 0; j < 3; j++) gns.push(() => j);

console.log(fns.map(f => f()), gns.map(g => g()));`}
              answer="[ 3, 3, 3 ] [ 0, 1, 2 ]"
              explanation="All three fns share the single var i, which is 3 when they run. let gives each iteration its own j, so each closure keeps its own value."
            />
            <Quiz
              question="Lexical, not dynamic: what does run() return?"
              code={`let x = 'global';
function show() { return x; }
function run() {
  let x = 'local';
  return show();
}
console.log(run());`}
              answer="global"
              explanation="show was written at the top level, so its outer record is the global one. Calling it from inside run doesn't change where it looks."
            />
            <Quiz
              question="A closure that remembers: how many times does init log?"
              code={`function once(fn) {
  let done = false, result;
  return (...args) => done ? result : (done = true, result = fn(...args));
}
const init = once(() => { console.log('init'); return 42; });
console.log(init(), init());`}
              answer="init · 42 42"
              explanation="done and result live in the record created by the single once() call. The first call flips done; the second reads the stored result without calling fn."
            />
          </div>
        </Section>
      </Article>
    </>
  )
}
