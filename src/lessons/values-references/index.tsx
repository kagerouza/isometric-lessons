import { LessonPlayer } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ValuesReferencesLesson() {
  return (
    <>
      <LessonPlayer
        code={code}
        filename="values-references.js"
        steps={steps}
        legend={[
          { swatch: 'bg-macro', label: 'holds a value' },
          { swatch: 'bg-[#334155]', label: 'holds a reference' },
          { swatch: 'bg-micro', label: 'shared object' },
          { swatch: 'bg-webapi', label: 'unkept object' },
          { swatch: 'bg-stack', label: 'parameter' },
        ]}
        renderScene={(step) => <Scene step={step} />}
      />

      <Article>
        <Section title="The mental model">
          <p>
            Picture two places. <Term>Variables</Term> are named slots. The <Term>heap</Term> is where objects (including
            arrays and functions) live. A slot holds either a primitive value directly, or a reference: an arrow to one
            object on the heap. Every <Code>=</Code> copies whatever is in the slot, and nothing more.
          </p>
          <KeyList>
            <KeyItem swatch="bg-macro" name="Primitive">
              numbers, strings, booleans, <Code>null</Code>, <Code>undefined</Code>, bigint and symbol. Copying one gives
              you an independent value. They are also immutable: string methods return new strings.
            </KeyItem>
            <KeyItem swatch="bg-[#334155]" name="Reference">
              what a variable holds when its value is an object. Copying it makes a second arrow to the same object, not a
              second object.
            </KeyItem>
            <KeyItem swatch="bg-micro" name="Shared object">
              one object, reachable through every arrow that points at it. A change made through any of them is seen
              through all of them.
            </KeyItem>
            <KeyItem swatch="bg-stack" name="Parameter">
              a fresh local binding that gets a copy of the argument. For an object argument, that copy is a reference.
            </KeyItem>
          </KeyList>
        </Section>

        <Section title="The rules">
          <Rules
            items={[
              'Assignment and argument passing always copy the slot. For objects, the slot holds a reference, so the object itself is shared.',
              <>
                <Code>===</Code> compares primitives by value and objects by identity: true only if both sides are the same
                object.
              </>,
              <>
                <Code>const</Code> stops the binding from being reassigned. It does nothing to stop the object it points at
                from changing; use <Code>Object.freeze</Code> for that (shallowly).
              </>,
              'Inside a function, mutating a parameter object changes the caller’s object. Reassigning the parameter only changes the local binding.',
            ]}
          />
        </Section>

        <Section title="Traps worth knowing">
          <Traps>
            <Trap title="Copies that aren't">
              <Code>{'{ ...obj }'}</Code>, <Code>[...arr]</Code> and <Code>Object.assign</Code> copy one level. Nested
              objects and arrays are still shared between the original and the copy. Use{' '}
              <Code>structuredClone</Code> when you need a deep copy.
            </Trap>
            <Trap title="Equal contents are not equal objects">
              <Code>{'{ a: 1 } === { a: 1 }'}</Code> is false, and so is <Code>[] === []</Code>. This is why{' '}
              <Code>includes</Code>, <Code>indexOf</Code>, <Code>Set</Code> and <Code>Map</Code> keys can't find an object
              by its contents, only by the same reference.
            </Trap>
            <Trap title="Shared default state">
              A module-level object or array handed to many callers is one object. If any caller mutates it, everyone
              sees the change. Return a fresh object from a function instead of exporting a shared one.
            </Trap>
          </Traps>
        </Section>

        <Section title="Check yourself">
          <div className="space-y-8">
            <Quiz
              question="const and mutation: what does this print?"
              code={`const list = [1, 2];
list.push(3);
try { list = [9]; } catch (e) { console.log(e.name); }
console.log(list);`}
              answer="TypeError · [ 1, 2, 3 ]"
              explanation="push changes the array that list points at, which const allows. list = [9] tries to repoint the binding itself, which throws a TypeError at runtime."
            />
            <Quiz
              question="Identity: which comparisons are true?"
              code={`const x = { n: 1 };
const y = x;
const z = { n: 1 };
console.log(x === y, x === z, 'ab' === 'a' + 'b');`}
              answer="true false true"
              explanation="x and y hold references to one object. z is a second object with the same contents, so it is not ===. Strings are primitives and compare by value."
            />
            <Quiz
              question="Reassign or mutate: what ends up in a and b?"
              code={`function reset(arr) { arr = []; }
function clear(arr) { arr.length = 0; }
const a = [1, 2];
const b = [1, 2];
reset(a);
clear(b);
console.log(a, b);`}
              answer="[ 1, 2 ] []"
              explanation="reset points its own parameter at a new array; the caller's a is untouched. clear follows the reference and empties the caller's array in place."
            />
          </div>
        </Section>
      </Article>
    </>
  )
}
