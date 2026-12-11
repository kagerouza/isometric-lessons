import { LessonPlayer } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function PrototypesLesson() {
  return (
    <>
      <LessonPlayer
        code={code}
        filename="prototypes.js"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'instance' },
          { swatch: 'bg-micro', label: 'Dog.prototype' },
          { swatch: 'bg-macro', label: 'Animal.prototype' },
          { swatch: 'bg-[#334155]', label: 'Object.prototype' },
        ]}
        renderScene={(step) => <Scene step={step} />}
      />

      <Article>
        <Section title="The mental model">
          <p>
            Every object has a hidden link, <Code>[[Prototype]]</Code>, to another object or to <Code>null</Code>. Reading a
            property walks that chain until it finds the key. JavaScript has no class blueprints at runtime; it has
            objects that delegate to other objects.
          </p>
          <KeyList>
            <KeyItem swatch="bg-stack" name="Own properties">
              data set on the instance, usually by the constructor (<Code>this.name = name</Code>).
            </KeyItem>
            <KeyItem swatch="bg-micro" name="Prototype objects">
              <Code>Dog.prototype</Code> holds the methods defined in the class body, shared by every instance.
            </KeyItem>
            <KeyItem swatch="bg-[#334155]" name="The end of the line">
              <Code>Object.prototype</Code> (toString, hasOwnProperty, …) and then <Code>null</Code>.
            </KeyItem>
          </KeyList>
        </Section>

        <Section title="The rules">
          <Rules
            items={[
              'A read checks the object, then each prototype in turn, and returns the first match, or undefined at null.',
              <>A method found anywhere on the chain is called with <Code>this</Code> set to the original object.</>,
              'A write (obj.x = 1) always creates or changes an own property. It never writes into the prototype, except through a setter.',
              <>
                <Code>class</Code> and <Code>extends</Code> are syntax over the same links:{' '}
                <Code>Object.getPrototypeOf(Dog.prototype) === Animal.prototype</Code>.
              </>,
            ]}
          />
        </Section>

        <Section title="Traps worth knowing">
          <Traps>
            <Trap title="Prototypes are live">
              Changing a prototype changes every object that inherits from it, immediately, including objects created
              before the change.
            </Trap>
            <Trap title="Writes shadow, they don't update">
              <Code>this.count++</Code> inside an inherited method reads count from the prototype, then writes a new own
              property on the instance. The prototype's value stays as it was.
            </Trap>
            <Trap title="Long chains cost lookups">
              Each miss is another hop. Engines cache this well for stable shapes, but changing prototypes at runtime (
              <Code>Object.setPrototypeOf</Code>) throws those caches away.
            </Trap>
          </Traps>
        </Section>

        <Section title="Check yourself">
          <div className="space-y-8">
            <Quiz
              question="Live prototypes: what does this print?"
              code={`const proto = { greet() { return 'hi ' + this.n; } };
const o = Object.create(proto);
o.n = 'o';
proto.greet = () => 'changed';
console.log(o.greet(), o.hasOwnProperty('greet'));`}
              answer="changed false"
              explanation="o has no greet of its own, so every call looks it up on proto, which now holds the new function."
            />
            <Quiz
              question="Shadowing: what are the three values?"
              code={`const base = { count: 0, inc() { this.count++; } };
const child = Object.create(base);
child.inc();
console.log(child.count, base.count, Object.hasOwn(child, 'count'));`}
              answer="1 0 true"
              explanation="this.count++ reads 0 through the chain, then writes count = 1 as an own property of child. base is untouched."
            />
            <Quiz
              question="What is a class, really?"
              code={`class Animal {}
class Dog extends Animal {}
const rex = new Dog();
console.log(typeof Dog, Object.getPrototypeOf(Dog) === Animal, rex instanceof Animal);`}
              answer="function true true"
              explanation="A class is a constructor function. extends links two chains: Dog.prototype → Animal.prototype for instances, and Dog → Animal for static members. instanceof walks rex's chain looking for Animal.prototype."
            />
          </div>
        </Section>
      </Article>
    </>
  )
}
