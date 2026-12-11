import { LessonPlayer } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function HiddenClassesLesson() {
  return (
    <>
      <LessonPlayer
        code={code}
        filename="shapes.js"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'in focus / new' },
          { swatch: 'bg-macro', label: 'shape (map)' },
          { swatch: 'bg-micro', label: 'object / cache hit' },
          { swatch: 'bg-[#334155]', label: 'inline cache' },
        ]}
        renderScene={(step) => <Scene step={step} />}
      />

      <Article>
        <Section title="The mental model">
          <p>
            Everything in this lesson is an <Term>engine detail</Term> of V8 (Chrome, Node, Deno), checked on Node 20. The
            language spec only says objects are collections of properties; it says nothing about shapes or caches. Other
            engines use similar ideas under other names (SpiderMonkey and JavaScriptCore call them shapes and structures).
          </p>
          <p className="mt-4">
            V8 does not store each object's keys next to its values. It gives the object a pointer to a shared{' '}
            <Term>map</Term> (a hidden class, or shape) that says which property lives in which slot. Objects built by
            adding the same keys in the same order end up on the same map, so the layout is described once and shared.
          </p>
          <p className="mt-4">
            In the code, <Code>sameShape(a, b)</Code> stands for V8's internal <Code>%HaveSameMap(a, b)</Code>. To run it
            yourself, define <Code>{'const sameShape = (a, b) => %HaveSameMap(a, b);'}</Code> and start Node with{' '}
            <Code>--allow-natives-syntax</Code>.
          </p>
          <KeyList>
            <KeyItem swatch="bg-macro" name="Map and transitions">
              adding a property moves the object from one map to the next. Each map remembers the transitions out of it,
              so the maps form a tree rooted at the empty object.
            </KeyItem>
            <KeyItem swatch="bg-[#334155]" name="Inline cache">
              each property access in your code (like <Code>o.x</Code>) remembers the maps it has seen and the slot to
              read for each. One map: monomorphic. Two to four: polymorphic. More: megamorphic.
            </KeyItem>
            <KeyItem swatch="bg-micro" name="Why it matters">
              the optimising compiler turns a monomorphic access into a map check plus a direct load. Megamorphic sites
              can't be specialised that way.
            </KeyItem>
          </KeyList>
        </Section>

        <Section title="The rules">
          <Rules
            items={[
              'Same keys, added in the same order, from the same starting point: same map.',
              'Different order, an extra key, or a key added later moves the object onto a different map.',
              'Initialise every property in the constructor (or class fields), in one fixed order, even if the value is null at first.',
              'An access site stays fast when it sees few maps. In V8 a site goes polymorphic at the second map and megamorphic at the fifth.',
              'These are engine heuristics, not guarantees. Measure before reshaping code for them.',
            ]}
          />
        </Section>

        <Section title="Traps worth knowing">
          <Traps>
            <Trap title="delete is expensive">
              Deleting a property that is not the last one added usually switches the object to dictionary mode: a slow
              hash table with no shared map. Set the property to <Code>undefined</Code> instead, or build a new object.
            </Trap>
            <Trap title="Conditional properties split the shape">
              <Code>if (flag) this.tag = t</Code> in a constructor makes two families of instances. Every site that
              handles both becomes polymorphic.
            </Trap>
            <Trap title="Lazy caches">
              V8 only allocates feedback for a function after it has run a few times, so a cold function has no inline
              caches at all. The IC states in the scene were confirmed with <Code>--log-ic</Code> and{' '}
              <Code>--no-lazy-feedback-allocation</Code>.
            </Trap>
          </Traps>
        </Section>

        <Section title="Check yourself">
          <div className="space-y-8">
            <Quiz
              question="Delete, then add back. What is printed? (sameShape = %HaveSameMap)"
              code={`const a = { x: 1, y: 2 };
const b = { x: 1, y: 2 };
delete b.x;
b.x = 1;
console.log(sameShape(a, b), Object.keys(b));`}
              answer="false [ 'y', 'x' ]"
              explanation="Deleting x (not the last key) leaves b on a different map, and adding x back puts it at the end: the language-level key order changes too, so b can't match a."
            />
            <Quiz
              question="A conditional property in the constructor. What is printed?"
              code={`class P {
  constructor(x, tagged) {
    if (tagged) this.tag = 't';
    this.x = x;
  }
}
console.log(
  sameShape(new P(1, false), new P(2, false)),
  sameShape(new P(1, true), new P(2, false)),
);`}
              answer="true false"
              explanation="Untagged instances add only x and share a map. A tagged instance adds tag first, so it follows a different transition and ends on a different map."
            />
            <Quiz
              question="Two classes with identical fields. What is printed?"
              code={`class A { x = 1; y = 2; }
class B { x = 1; y = 2; }
console.log(sameShape(new A(), new A()), sameShape(new A(), new B()));`}
              answer="true false"
              explanation="Each constructor has its own initial map (it also records the prototype), so A and B instances start from different roots even though they add the same fields in the same order."
            />
          </div>
        </Section>
      </Article>
    </>
  )
}
