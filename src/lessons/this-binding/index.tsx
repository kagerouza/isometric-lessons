import { LessonPlayer } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ThisBindingLesson() {
  return (
    <>
      <LessonPlayer
        code={code}
        filename="this-binding.js"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'call site / rule / this' },
          { swatch: 'bg-macro', label: 'object' },
          { swatch: 'bg-webapi', label: 'undefined' },
        ]}
        renderScene={(step, i) => <Scene step={step} stepIndex={i} />}
      />

      <Article>
        <Section title="The mental model">
          <p>
            <Code>this</Code> is not a variable you can see in the source. It is a hidden argument that every ordinary
            function call passes in, and the <Term>call site</Term> decides its value. The same function can see a
            different <Code>this</Code> on every call. The sample assumes strict mode, which is what you get in ES modules,
            classes and any file starting with <Code>'use strict'</Code>.
          </p>
          <KeyList>
            <KeyItem swatch="bg-webapi" name="Default">
              a plain call like <Code>f()</Code>. <Code>this</Code> is <Code>undefined</Code> in strict code, and{' '}
              <Code>globalThis</Code> in a sloppy classic script.
            </KeyItem>
            <KeyItem swatch="bg-stack" name="Implicit">
              <Code>obj.f()</Code> or <Code>obj['f']()</Code>. <Code>this</Code> is the object before the dot, at the
              moment of the call.
            </KeyItem>
            <KeyItem swatch="bg-stack" name="Explicit">
              <Code>f.call(x)</Code> and <Code>f.apply(x)</Code> pass <Code>x</Code> for one call.{' '}
              <Code>f.bind(x)</Code> returns a new function that always uses <Code>x</Code>.
            </KeyItem>
            <KeyItem swatch="bg-stack" name="new">
              <Code>new F()</Code> makes a fresh object linked to <Code>F.prototype</Code>, runs <Code>F</Code> with{' '}
              <Code>this</Code> set to it, and returns it unless <Code>F</Code> returns another object.
            </KeyItem>
          </KeyList>
          <p className="mt-6">
            <Term>Arrow functions</Term> are outside all four rules. They have no <Code>this</Code> of their own, so{' '}
            <Code>this</Code> inside an arrow is looked up in the enclosing scope, like any other variable. call, apply and
            bind cannot change it.
          </p>
        </Section>

        <Section title="The rules">
          <Rules
            items={[
              'Find the call site, not the definition. Where a function is written says nothing about its this (unless it is an arrow).',
              'Check in order: called with new? Then the new object. Bound, or called with call/apply? Then that value. Called as obj.f()? Then obj. Otherwise undefined (or globalThis in sloppy scripts).',
              'new beats bind: new on a bound function still gets a fresh object.',
              'An arrow takes this from where it was created, and keeps it no matter how it is called.',
            ]}
          />
        </Section>

        <Section title="Traps worth knowing">
          <Traps>
            <Trap title="Passing a method as a callback">
              <Code>setTimeout(obj.method, 0)</Code>, <Code>arr.map(obj.method)</Code> and{' '}
              <Code>button.addEventListener('click', obj.method)</Code> all pass the bare function. Whoever calls it later
              decides <Code>this</Code>. Fix it with <Code>obj.method.bind(obj)</Code> or a wrapper arrow{' '}
              <Code>{'() => obj.method()'}</Code>.
            </Trap>
            <Trap title="Arrow functions as object methods">
              <Code>{"{ name: 'a', say: () => this.name }"}</Code> does not see the object. The arrow takes{' '}
              <Code>this</Code> from the code around the object literal, which in an ES module is{' '}
              <Code>undefined</Code>.
            </Trap>
            <Trap title="Nested plain functions lose this">
              Inside a method, a <Code>function () {'{}'}</Code> callback is called plainly, so its <Code>this</Code> is{' '}
              <Code>undefined</Code> even though the method's <Code>this</Code> is fine. Use an arrow for inner callbacks.
            </Trap>
          </Traps>
        </Section>

        <Section title="Check yourself">
          <div className="space-y-8">
            <Quiz
              question="Inner callbacks (strict mode): what is printed?"
              code={`'use strict';
const timer = {
  label: 'timer',
  plain() { return [1].map(function () { return this; }); },
  arrow() { return [1].map(() => this.label); },
};
console.log(timer.plain(), timer.arrow());`}
              answer="[ undefined ] [ 'timer' ]"
              explanation="map calls the plain function with no this, so it gets undefined. The arrow has no this of its own and uses arrow()'s this, which is timer."
            />
            <Quiz
              question="Run as a classic script (not a module): what is printed?"
              code={`function sloppy() { return this === globalThis; }
function strict() { 'use strict'; return this; }
console.log(sloppy(), strict());`}
              answer="true undefined"
              explanation="Both are plain calls, so the default rule applies. Sloppy code replaces an undefined this with globalThis; strict code leaves it undefined. In an ES module both are strict, and the line prints false undefined."
            />
            <Quiz
              question="new vs bind: what is printed?"
              code={`'use strict';
function Tag(name) { this.name = name; }
const Bound = Tag.bind({ name: 'bound' });
const t = new Bound('fresh');
console.log(t.name, t instanceof Tag);`}
              answer="fresh true"
              explanation="new outranks bind. The bound this is ignored, a fresh object linked to Tag.prototype is created, and Tag writes name onto it."
            />
          </div>
        </Section>
      </Article>
    </>
  )
}
