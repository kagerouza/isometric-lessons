import { LessonPlayer } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { useLang } from '../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ProxyReflectLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="proxy-reflect.js"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'operation' },
          { swatch: 'bg-micro', label: 'handler traps' },
          { swatch: 'bg-macro', label: 'target' },
          { swatch: 'bg-webapi', label: 'refused / false' },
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
            Every object operation in JavaScript is a call to an internal method: a read is <Code>[[Get]]</Code>, an
            assignment is <Code>[[Set]]</Code>, <Code>in</Code> is <Code>[[HasProperty]]</Code>, <Code>delete</Code> is{' '}
            <Code>[[Delete]]</Code>. A <Term>proxy</Term> is an object whose internal methods call your handler instead.
            The prototype lesson showed what <Code>[[Get]]</Code> does by default; a proxy lets you replace it.
          </p>
          <KeyList>
            <KeyItem swatch="bg-[#334155]" name="Caller">
              any code holding the proxy. It can't tell a proxy from a plain object without help.
            </KeyItem>
            <KeyItem swatch="bg-micro" name="Handler">
              a plain object of trap functions (<Code>get</Code>, <Code>set</Code>, <Code>has</Code>,{' '}
              <Code>deleteProperty</Code>, <Code>ownKeys</Code>, … 13 in all). A missing trap means "do the default on
              target".
            </KeyItem>
            <KeyItem swatch="bg-macro" name="Target">
              the object the proxy wraps. It holds the real data; the proxy holds none.
            </KeyItem>
            <KeyItem swatch="bg-stack" name="Reflect">
              one function per trap, same name, same arguments, doing exactly the default. It is the natural way to say
              "now carry on as normal".
            </KeyItem>
          </KeyList>
        </Section>

        <Section title="The rules">
          <Rules
            items={[
              <>
                Each operation maps to one trap: reads to <Code>get</Code>, assignment to <Code>set</Code>,{' '}
                <Code>in</Code> to <Code>has</Code>, <Code>delete</Code> to <Code>deleteProperty</Code>,{' '}
                <Code>Object.keys</Code> and <Code>for…in</Code> to <Code>ownKeys</Code>.
              </>,
              <>
                Forward with <Code>Reflect.trapName(...arguments)</Code>. Pass the <Code>receiver</Code> on to{' '}
                <Code>Reflect.get</Code> and <Code>Reflect.set</Code> so getters, setters and inherited lookups see the
                right <Code>this</Code>.
              </>,
              <>
                <Code>set</Code>, <Code>deleteProperty</Code> and <Code>defineProperty</Code> traps report success by
                returning <Code>true</Code>. A falsy return is ignored in sloppy mode and throws a <Code>TypeError</Code> in
                strict mode. The matching <Code>Reflect</Code> calls return that boolean for you.
              </>,
              <>
                The engine checks trap results against <Term>invariants</Term>. If target has a non-configurable property,{' '}
                <Code>has</Code> can't hide it and <Code>deleteProperty</Code> can't claim to remove it. If it is also
                non-writable, <Code>get</Code> must return its real value.
              </>,
              'Only operations on the proxy are trapped. Code that still holds target goes straight past the handler.',
            ]}
          />
        </Section>

        <Section title="Traps worth knowing">
          <Traps>
            <Trap title="Forgetting the return in a set trap">
              <Code>set(t, k, v) {'{ t[k] = v; }'}</Code> works in a sloppy script, then fails in an ES module with "trap
              returned falsish for property". Write <Code>return Reflect.set(t, k, v, receiver)</Code> and the problem goes
              away.
            </Trap>
            <Trap title="Built-ins with internal slots">
              A Map keeps its entries in an internal slot, not in properties. <Code>new Proxy(new Map(), {'{}'}).size</Code>{' '}
              throws "called on incompatible receiver", because the getter runs with <Code>this</Code> = the proxy. The same
              happens with Date, Set and classes using <Code>#private</Code> fields.
            </Trap>
            <Trap title="A proxy is a different object">
              <Code>proxy === target</Code> is false. A WeakMap keyed by target won't find the proxy, and handing target
              out anywhere undoes your validation.
            </Trap>
          </Traps>
        </Section>

        <Section title="Check yourself">
          <div className="space-y-8">
            <Quiz
              question="Receiver or not: what are p.n and q.n?"
              code={quizzes[0].code}
              answer={quizzes[0].answer}
              explanation="Without a receiver, Reflect.get runs the getter with this = base, so this._n reads base directly. With r, this is the proxy, and this._n goes through the trap again."
            />
            <Quiz
              question="Invariants: what is logged?"
              code={quizzes[1].code}
              answer={quizzes[1].answer}
              explanation="defineProperty made id non-writable and non-configurable. For such a property the get trap must return the real value, so returning 2 for id throws. other has no such rule."
            />
            <Quiz
              question="A proxy as a prototype: what does this print?"
              code={quizzes[2].code}
              answer={quizzes[2].answer}
              explanation="x is an own property of obj, so the lookup stops there. y is missing, so the lookup moves up the chain to the proxy, and its get trap answers with obj as the receiver."
            />
          </div>
        </Section>
      </Article>
      )}
    </>
  )
}
