import { LessonPlayer } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { useLang } from '../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function SymbolsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="symbols.js"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'operation' },
          { swatch: 'bg-macro', label: 'string key' },
          { swatch: 'bg-micro', label: 'symbol key' },
          { swatch: 'bg-webapi', label: 'well-known hook' },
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
            Property keys come in two kinds: strings and <Term>symbols</Term>. A symbol is a primitive whose only feature
            is identity: every <Code>Symbol()</Code> call returns a value equal to nothing else. That makes symbols keys
            that can't collide with anyone else's. The language also keeps a set of <Term>well-known symbols</Term> that
            it looks up on your objects itself, written <Code>@@iterator</Code>, <Code>@@toPrimitive</Code> and so on in
            the spec. Defining one is how you hook an object into built-in syntax.
          </p>
          <KeyList>
            <KeyItem swatch="bg-macro" name="String keys">
              everything you write as <Code>obj.name</Code>. Listed by <Code>Object.keys</Code>, <Code>for…in</Code> and{' '}
              <Code>JSON.stringify</Code>.
            </KeyItem>
            <KeyItem swatch="bg-micro" name="Symbol keys">
              written <Code>obj[sym]</Code>. Skipped by those APIs, listed by <Code>Object.getOwnPropertySymbols</Code> and{' '}
              <Code>Reflect.ownKeys</Code>, copied by spread and <Code>Object.assign</Code>.
            </KeyItem>
            <KeyItem swatch="bg-webapi" name="Well-known hooks">
              <Code>Symbol.iterator</Code> (for…of, spread), <Code>Symbol.toPrimitive</Code> (+, templates, comparisons),{' '}
              <Code>Symbol.hasInstance</Code> (instanceof), <Code>Symbol.toStringTag</Code> (
              <Code>Object.prototype.toString</Code>).
            </KeyItem>
          </KeyList>
        </Section>

        <Section title="The rules">
          <Rules
            items={[
              <>
                <Code>Symbol(desc)</Code> always makes a new symbol. The description is a label for debugging, not an
                identity. <Code>new Symbol()</Code> throws: symbols are primitives.
              </>,
              <>
                <Code>Symbol.for(key)</Code> returns the one symbol registered under that string, creating it on first use.{' '}
                <Code>Symbol.keyFor(sym)</Code> gives the string back, or <Code>undefined</Code> for unregistered symbols.
              </>,
              <>
                An object is iterable if <Code>obj[Symbol.iterator]()</Code> returns an iterator. A generator method is
                the shortest way to write one.
              </>,
              <>
                Converting an object to a primitive calls <Code>obj[Symbol.toPrimitive](hint)</Code> if it exists, with
                hint <Code>'number'</Code>, <Code>'string'</Code> or <Code>'default'</Code>. Without it, JavaScript falls
                back to <Code>valueOf</Code> and <Code>toString</Code>.
              </>,
              <>
                <Code>x instanceof C</Code> calls <Code>C[Symbol.hasInstance](x)</Code>. The default walks the
                prototype chain of <Code>x</Code> looking for <Code>C.prototype</Code>; a static method can replace that
                test entirely.
              </>,
            ]}
          />
        </Section>

        <Section title="Traps worth knowing">
          <Traps>
            <Trap title="Symbols are not private">
              They are skipped by the common listing APIs, but <Code>Reflect.ownKeys</Code> shows them and anyone can read
              them from there. For real privacy, use <Code>#private</Code> class fields or a closure.
            </Trap>
            <Trap title="Symbols refuse implicit string conversion">
              <Code>'' + sym</Code> and <Code>{'`${sym}`'}</Code> throw "Cannot convert a Symbol value to a string". Use{' '}
              <Code>String(sym)</Code> or <Code>sym.description</Code> when you want text.
            </Trap>
            <Trap title="'default' is not 'string'">
              Binary <Code>+</Code> and <Code>==</Code> pass hint <Code>'default'</Code>. A toPrimitive hook that only
              checks for <Code>'number'</Code> will treat <Code>obj + 1</Code> as text, as <Code>price + 1</Code> did
              above.
            </Trap>
          </Traps>
        </Section>

        <Section title="Check yourself">
          <div className="space-y-8">
            <Quiz
              question="Symbol.hasInstance: what does this print?"
              code={quizzes[0].code}
              answer={quizzes[0].answer}
              explanation="instanceof just calls Even[Symbol.hasInstance]. The prototype chain is never checked, so even a real Even instance fails: an object % 2 is NaN."
            />
            <Quiz
              question="Copying symbol keys: what are the three values?"
              code={quizzes[1].code}
              answer={quizzes[1].answer}
              explanation="Spread copies own enumerable properties, symbol keys included. JSON.stringify skips them, but the key is really there, as getOwnPropertySymbols shows."
            />
            <Quiz
              question="Which hint does each conversion pass?"
              code={quizzes[2].code}
              answer={quizzes[2].answer}
              explanation="Templates ask for a string. Binary + passes 'default'. * asks for a number, gets the text 'number', and turns it into NaN. Array join converts each element with hint 'string'."
            />
          </div>
        </Section>
      </Article>
      )}
    </>
  )
}
