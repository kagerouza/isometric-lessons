import { LessonPlayer } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { useLang } from '../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function PropertyDescriptorsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="property-descriptors.js"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'operation' },
          { swatch: 'bg-macro', label: 'property' },
          { swatch: 'bg-micro', label: 'flag on' },
          { swatch: 'bg-[#334155]', label: 'flag off' },
          { swatch: 'bg-webapi', label: 'refused' },
        ]}
        az={{ steps: az.steps, legend: az.legend }}
        renderScene={(step, i) => <Scene step={step} stepIndex={i} />}
      />

      {lang === 'az' ? (
        <az.ArticleAz />
      ) : (
      <Article>
        <Section title="The mental model">
          <p>
            A property is not just a key and a value. Each own property has a <Term>descriptor</Term>: a small record of
            the value (or getter and setter) plus flags that say what may be done with it. The object itself has one more
            flag, <Code>[[Extensible]]</Code>, that says whether new keys can be added. The prototype lesson covered where
            reads look; descriptors decide what writes, listings and deletes are allowed to do once they arrive.
          </p>
          <KeyList>
            <KeyItem swatch="bg-micro" name="writable">
              can the value be changed by assignment? Data properties only.
            </KeyItem>
            <KeyItem swatch="bg-micro" name="enumerable">
              does the key show up in <Code>Object.keys</Code>, <Code>for…in</Code>, <Code>JSON.stringify</Code> and
              spread?
            </KeyItem>
            <KeyItem swatch="bg-micro" name="configurable">
              can the property be deleted, or its descriptor changed? Once false, it stays false.
            </KeyItem>
            <KeyItem swatch="bg-macro" name="Accessor">
              a descriptor with <Code>get</Code> and/or <Code>set</Code> instead of <Code>value</Code> and{' '}
              <Code>writable</Code>. Reading calls the getter with <Code>this</Code> set to the object.
            </KeyItem>
          </KeyList>
        </Section>

        <Section title="The rules">
          <Rules
            items={[
              <>
                Assignment and object literals create properties with all three flags <Code>true</Code>.{' '}
                <Code>Object.defineProperty</Code> defaults every flag you omit to <Code>false</Code>.
              </>,
              <>
                <Code>Object.preventExtensions</Code> blocks new keys. <Code>Object.seal</Code> adds{' '}
                <Code>configurable: false</Code> on every property, so nothing can be deleted.{' '}
                <Code>Object.freeze</Code> also sets <Code>writable: false</Code> on every data property.
              </>,
              <>
                A refused assignment, delete or new key is silently ignored in sloppy mode and throws a{' '}
                <Code>TypeError</Code> in strict mode. CommonJS <Code>.js</Code> files are sloppy unless they say{' '}
                <Code>'use strict'</Code>; ES modules and class bodies are always strict.
              </>,
              <>
                <Code>Object.defineProperty</Code> on a non-configurable property throws in both modes ("Cannot redefine
                property"). The one change still allowed is turning <Code>writable</Code> from true to false.
              </>,
              'All of these locks are shallow. They apply to the object you pass, not to objects its properties point to.',
            ]}
          />
        </Section>

        <Section title="Traps worth knowing">
          <Traps>
            <Trap title="Silent failure hides bugs">
              In a sloppy script, writing to a frozen object or a getter-only property does nothing and says nothing. Run
              the same code as an ES module and it throws. If a value "won't change", check the mode before the logic.
            </Trap>
            <Trap title="Read-only properties up the chain">
              A non-writable property on a prototype blocks assignment on every object that inherits it: the write does
              not create an own property. Use <Code>Object.defineProperty</Code> on the child if you really need one.
            </Trap>
            <Trap title="Getters run on every read">
              An accessor has no stored value. <Code>user.upper</Code> recomputes each time, and freezing the object doesn't
              freeze what the getter returns.
            </Trap>
          </Traps>
        </Section>

        <Section title="Check yourself">
          <div className="space-y-8">
            <Quiz
              question="Sloppy mode: what is left of each object?"
              code={quizzes[0].code}
              answer={quizzes[0].answer}
              explanation="a can't gain y but can change and delete x. b can change x but can't delete it or add y. c refuses all three. In sloppy mode every refusal is silent."
            />
            <Quiz
              question="Strict mode, frozen config: what happens?"
              code={quizzes[1].code}
              answer={quizzes[1].answer}
              explanation="No error, even in strict mode. freeze locked cfg's own tags property, but the array it points to is a separate object that was never frozen."
            />
            <Quiz
              question="An inherited read-only property: what does this print? (sloppy mode)"
              code={quizzes[2].code}
              answer={quizzes[2].answer}
              explanation="kind on proto is non-writable (defineProperty default). Assignment checks the chain, finds a read-only kind, and refuses to create an own one. In strict mode it would throw."
            />
          </div>
        </Section>
      </Article>
      )}
    </>
  )
}
