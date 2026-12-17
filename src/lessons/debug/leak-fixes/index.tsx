import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function LeakFixesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="leak-fixes.mjs"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'created or changed this step' },
          { swatch: 'bg-macro', label: 'in memory' },
          { swatch: 'bg-webapi', label: 'leak: kept alive after gc' },
          { swatch: 'bg-micro', label: 'collected' },
          { swatch: 'bg-neutral', label: 'root or long-lived holder' },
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
              The garbage collector keeps everything it can reach from a <Term>root</Term>: the module scope, the
              current stack, active timers and handles, and long-lived objects hanging off them. A{' '}
              <Term>leak</Term> in JavaScript is never “forgot to free”: it is a path from a root to something the
              program is done with. The <Term>retainer path</Term> in a heap snapshot is that path. A fix removes one
              link of it, and a proof measures again with the same check that showed the leak.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Strong holders">
                <Code>Map</Code> and <Code>Set</Code> entries, listeners on an emitter or element that outlives you,
                active <Code>setInterval</Code> callbacks, closures stored anywhere long-lived.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Ways to let go">
                <Code>WeakMap</Code> / <Code>WeakSet</Code> for data attached to objects you don’t own;{' '}
                <Code>off</Code> / <Code>removeEventListener</Code> with the same function you added, usually from a
                cleanup registered at mount; <Code>clearInterval</Code>; a size limit on caches keyed by strings.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Ways to prove it">
                a <Code>WeakRef</Code> to the object, then a forced gc; the listener count; a heap snapshot comparison;
                in production, heap usage that stops climbing under the same load.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Find the retainer path first. The fix belongs on the first link your code owns.',
                'Every subscribe needs an unsubscribe registered at the same moment, with the very same function.',
                'WeakMap keys must be objects. For string keys, a cache needs a size limit or an expiry instead.',
                'An interval lives until clearInterval. A timeout lives until it fires.',
                'A fix is proved by the measurement that found the leak: a WeakRef plus gc, a listener count, or a snapshot diff.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="bind() makes a new function">
                <Code>off(&apos;x&apos;, this.fn.bind(this))</Code> removes nothing: each <Code>bind</Code> returns a
                new function. Bind once, store it, and pass the stored one to both calls.
              </Trap>
              <Trap title="WeakRef keeps its target until the job ends">
                Right after <Code>new WeakRef(obj)</Code> or <Code>deref()</Code>, the target stays alive until the
                current job finishes. That is why the sample awaits a turn before and after <Code>gc()</Code>.
              </Trap>
              <Trap title="Suspended async functions hold their temporaries">
                While an async function is waiting at <Code>await</Code>, its locals and temporaries stay alive. Run
                inline at the top level, the cleanup loop kept the listener reachable (<Code>view: alive 0</Code>);
                moved into <Code>unmount()</Code>, it was collected.
              </Trap>
              <Trap title="Forcing gc in a sample">
                The sample turns on <Code>gc()</Code> with <Code>v8.setFlagsFromString(&apos;--expose-gc&apos;)</Code>{' '}
                and <Code>vm.runInNewContext(&apos;gc&apos;)</Code>. Use this to test, never in production code. Run with
                Node 26.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.mjs"
                question="The WeakMap's value points back at its own key. After gc, is the document alive or collected?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="A WeakMap entry is an ephemeron: the value is kept only while the key is reachable from somewhere else. The value pointing back at the key doesn't count, so the key and the value are collected together."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this leak fix? What happens when getUser('u1') runs?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="WeakMap keys must be objects (or non-registered symbols), so set() throws on a string. Reject it: a cache keyed by ids needs a size limit or an expiry. has() did not throw, so the bug only shows when something is stored."
              />
              <Quiz
                filename="predict.js"
                question="Each chart is created and destroyed. How many listeners does the bus have at the end?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="destroy() passes a new bound function to off(), which matches nothing, so all three listeners stay, and each keeps its Chart alive. Store the bound function once in the constructor and pass that to both on() and off()."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
