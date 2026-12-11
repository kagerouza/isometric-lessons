import { LessonPlayer } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function GeneratorsLesson() {
  return (
    <>
      <LessonPlayer
        code={code}
        filename="generators.js"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'running' },
          { swatch: 'bg-micro', label: 'paused frame' },
          { swatch: 'bg-macro', label: 'next() result' },
          { swatch: 'bg-webapi', label: 'value sent in' },
        ]}
        renderScene={(step, i) => <Scene step={step} stepIndex={i} />}
      />

      <Article>
        <Section title="The mental model">
          <p>
            An ordinary call runs to the end and its frame is thrown away. A <Term>generator</Term> keeps its frame:{' '}
            <Code>yield</Code> lifts it off the stack, and <Code>next()</Code> puts it back exactly where it stopped. Values
            travel both ways: out through <Code>yield</Code>, in through the argument to <Code>next()</Code>.
          </p>
          <KeyList>
            <KeyItem swatch="bg-micro" name="Generator object">
              both an iterator (it has <Code>next</Code>) and an iterable (it has <Code>[Symbol.iterator]</Code> returning
              itself), so for...of accepts it.
            </KeyItem>
            <KeyItem swatch="bg-macro" name="Iterator result">
              every <Code>next()</Code> returns <Code>{'{ value, done }'}</Code>. <Code>done: true</Code> means stop.
            </KeyItem>
            <KeyItem swatch="bg-webapi" name="Control methods">
              <Code>return(v)</Code> finishes it early (running <Code>finally</Code> blocks); <Code>throw(e)</Code> raises
              an error at the paused yield.
            </KeyItem>
          </KeyList>
        </Section>

        <Section title="The rules">
          <Rules
            items={[
              'Calling a generator function runs none of its body; it returns a paused generator object.',
              'next() runs until the next yield (done: false) or the end/return (done: true).',
              'The value passed to next(v) becomes the result of the yield it resumes. The first next() has no yield to receive it.',
              'for...of, spread and destructuring ignore the return value: they stop as soon as done is true.',
            ]}
          />
        </Section>

        <Section title="Traps worth knowing">
          <Traps>
            <Trap title="Generators are single-use">
              Once done, a generator stays done. Spreading the same generator object twice gives an empty array the
              second time; call the function again for a fresh one.
            </Trap>
            <Trap title="break calls return()">
              Leaving a for...of early (break, return, throw) calls the generator's <Code>return()</Code>, so its{' '}
              <Code>finally</Code> blocks run. That makes generators good at cleanup.
            </Trap>
            <Trap title="Laziness is the point">
              Nothing is computed until asked for. An infinite generator is fine as long as something stops pulling,
              like <Code>take</Code> below.
            </Trap>
          </Traps>
        </Section>

        <Section title="Check yourself">
          <div className="space-y-8">
            <Quiz
              question="Lazy and infinite: what is printed?"
              code={`function* naturals() { let n = 0; while (true) yield n++; }
function* take(it, k) {
  for (const v of it) { if (k-- <= 0) return; yield v; }
}
console.log([...take(naturals(), 3)]);`}
              answer="[ 0, 1, 2 ]"
              explanation="naturals never ends, but take stops pulling after three values. Each number is only produced when the spread asks for it."
            />
            <Quiz
              question="Cleanup: in what order do the lines appear?"
              code={`function* g() {
  try { yield 1; yield 2; }
  finally { console.log('cleanup'); }
}
for (const v of g()) { console.log(v); break; }
console.log([...g()]);`}
              answer="1 · cleanup · cleanup · [ 1, 2 ]"
              explanation="break calls return() on the first generator, running finally. The spread drains the second one fully, finally runs at the end, then the array is logged."
            />
            <Quiz
              question="Where does the return value go?"
              code={`function* g() { yield 'a'; return 'b'; }
const it = g();
it.next();
console.log([...g()], it.next());`}
              answer="[ 'a' ] { value: 'b', done: true }"
              explanation="Spread stops at done: true and drops the returned 'b'. Calling next() yourself is the only way to see it."
            />
          </div>
        </Section>
      </Article>
    </>
  )
}
