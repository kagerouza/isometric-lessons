import { LessonPlayer } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function GarbageCollectionLesson() {
  return (
    <>
      <LessonPlayer
        code={code}
        filename="garbage-collection.js"
        steps={steps}
        legend={[
          { swatch: 'bg-macro', label: 'root' },
          { swatch: 'bg-stack', label: 'stack frame' },
          { swatch: 'bg-micro', label: 'marked' },
          { swatch: 'bg-webapi', label: 'garbage' },
        ]}
        renderScene={(step) => <Scene step={step} />}
      />

      <Article>
        <Section title="The mental model">
          <p>
            JavaScript has no <Code>free()</Code>. The engine frees an object once no running code could ever reach it
            again. "Reach" has a precise meaning: there is a chain of references to the object starting from a{' '}
            <Term>root</Term>. Dashed arrows in the scene are weak references, which never count as a chain.
          </p>
          <KeyList>
            <KeyItem swatch="bg-macro" name="Roots">
              global variables, the variables of every frame on the call stack, and things the host holds on to, such as
              registered event listeners and pending timers.
            </KeyItem>
            <KeyItem swatch="bg-micro" name="Mark">
              starting from the roots, follow every strong reference and mark each object you reach. A WeakMap value is
              followed only if its key has been marked.
            </KeyItem>
            <KeyItem swatch="bg-webapi" name="Sweep">
              every object without a mark is unreachable, so its memory is reclaimed. Cycles between unreachable objects
              do not keep them alive.
            </KeyItem>
          </KeyList>
          <p className="mt-6">
            Real engines are smarter about when and how much they collect (V8 splits the heap into young and old
            generations and marks concurrently), but the rule they implement is the same: reachable stays, unreachable
            goes. When it runs is up to the engine, so the sample marks the spot with a comment. The objects the scene
            sweeps are the ones Node really collected when run with <Code>--expose-gc</Code> and a{' '}
            <Code>FinalizationRegistry</Code>.
          </p>
        </Section>

        <Section title="The rules">
          <Rules
            items={[
              'An object stays alive while any chain of strong references leads to it from a root.',
              'Setting a variable to null removes one reference. The object is freed only if that was the last path to it.',
              'A leak in JavaScript is memory that is still reachable but no longer needed: a growing Map, a listener never removed, a timer never cleared.',
              'WeakMap and WeakSet do not keep their keys alive, and a WeakMap value lives only as long as its key.',
              'WeakRef.deref() returns the object or undefined. Within one synchronous job, a deref() result stays alive, so you can safely use it until the job ends.',
            ]}
          />
        </Section>

        <Section title="Traps worth knowing">
          <Traps>
            <Trap title="Forgotten listeners and timers">
              <Code>addEventListener</Code> and <Code>setInterval</Code> make the host hold your callback, and the callback
              holds everything its closure can see. Keep the unsubscribe function (or an <Code>AbortController</Code>) and
              call it when the component goes away.
            </Trap>
            <Trap title="Closures keep their whole scope">
              A small callback that outlives its function can keep the function's large locals alive, because they share
              one environment record. Null out big locals you no longer need, or move the callback out.
            </Trap>
            <Trap title="Weak collections are not caches with a size">
              A WeakMap has no <Code>size</Code>, <Code>keys()</Code> or iteration, and keys must be objects (or
              non-registered symbols). If you need an LRU cache with a limit, you need a Map plus your own eviction.
            </Trap>
            <Trap title="Do not build logic on finalizers">
              <Code>FinalizationRegistry</Code> callbacks may run late or never. Use them for diagnostics or as a backup
              for cleanup, never as the only way to release something important.
            </Trap>
          </Traps>
        </Section>

        <Section title="Check yourself">
          <div className="space-y-8">
            <Quiz
              question="A lost unsubscribe: what is printed, and what leaks?"
              code={`const listeners = new Set();
function mount() {
  const big = new Array(1000).fill(0);
  const onPing = () => big.length;
  listeners.add(onPing);
  return () => listeners.delete(onPing);
}
const unmountA = mount();
mount();
unmountA();
console.log(listeners.size);`}
              answer="1"
              explanation="The second mount's unsubscribe function was thrown away, so its onPing can never be removed. The Set is a root-reachable chain to that closure, and through it to its big array."
            />
            <Quiz
              question="What can you ask a WeakMap?"
              code={`const wm = new WeakMap();
console.log(wm.size, typeof wm.keys);
try { wm.set('id', 1); } catch (e) { console.log(e.constructor.name); }`}
              answer="undefined undefined · TypeError"
              explanation="A WeakMap has no size and no iteration, because entries can vanish whenever the collector runs. Keys must be objects (or non-registered symbols); a string key throws a TypeError."
            />
            <Quiz
              question="A WeakRef in the same job: what is printed?"
              code={`let obj = { v: 42 };
const ref = new WeakRef(obj);
obj = null;
console.log(ref.deref()?.v);`}
              answer="42"
              explanation="Creating a WeakRef keeps its target alive until the current synchronous job ends, even if a collection runs (tested with --expose-gc and gc()). Only in a later job can deref() return undefined."
            />
          </div>
        </Section>
      </Article>
    </>
  )
}
