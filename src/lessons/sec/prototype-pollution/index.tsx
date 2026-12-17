import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function PrototypePollutionLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="prototype-pollution.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the request body, as it arrived' },
          { swatch: 'bg-macro', label: 'Object.prototype, untouched' },
          { swatch: 'bg-micro', label: 'a key copied as data / saved as intended' },
          { swatch: 'bg-webapi', label: 'a key that reached the prototype / inherits it' },
          { swatch: 'bg-neutral', label: 'skipped / at rest' },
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
              Reading a property that an object doesn’t have falls through to its prototype, and almost every object
              shares one: <Code>Object.prototype</Code>. Code that copies keys from a request onto objects can be steered
              there, because <Code>obj['__proto__']</Code> on a plain object returns that shared prototype rather than
              an own key. Write through it once and every object in the process inherits the new property. That is{' '}
              <Term>prototype pollution</Term>: one request changes what every later <Code>if</Code> sees. See the{' '}
              <LessonLink course="js" slug="prototypes">prototype chain</LessonLink> for how the lookup works.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="The path in">
                a recursive merge, a deep set (<Code>{"set(obj, 'a.b.c', v)"}</Code>), a query-string parser that builds
                nested objects. Each turns attacker-chosen key names into property writes.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Close the path">
                skip <Code>__proto__</Code>, <Code>constructor</Code> and <Code>prototype</Code>, walk{' '}
                <Code>Object.keys</Code> (own keys only) and check <Code>Object.hasOwn</Code> before descending.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Remove the prototype">
                <Code>Object.create(null)</Code> and <Code>Map</Code> have no prototype to reach or inherit from; a
                schema validator that rejects unknown keys never lets the name through at all.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Validate request bodies against a schema that lists the allowed keys; reject or strip everything else.',
                'Never deep-merge or deep-set a request body into an object you keep. Copy the fields you expect by name.',
                'In any recursive merge, skip __proto__, constructor and prototype, and descend only into own properties.',
                'Use a Map or Object.create(null) for lookups keyed by user input (permissions, caches, counters).',
                'Check authority with Object.hasOwn(user, "isAdmin") or a real field from the database, not a property that could be inherited.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="It outlives the request">
                The polluted property stays until the process restarts. Every user’s later requests see it, which makes
                it look like a random bug rather than an attack.
              </Trap>
              <Trap title="Libraries had this too">
                Old versions of lodash (<Code>merge</Code>, <Code>set</Code>), jQuery <Code>extend</Code> and several
                query-string parsers were vulnerable. Keep them updated; check an AI-written “deep merge” helper line by
                line.
              </Trap>
              <Trap title="From pollution to code">
                Templating engines and child_process options read properties that may be inherited. A polluted option
                can turn into running a command; that is why this is treated as serious, not just a wrong boolean.
              </Trap>
              <Trap title="What the console shows">
                The sample runs on Node 26.15 in one process. It deletes <Code>Object.prototype.isAdmin</Code> after part 1
                only so part 2 starts clean.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this? The merge refuses the __proto__ key."
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. target.constructor is Object, a function that exists, so the merge descends into it; Object.prototype is then its prototype key, and isAdmin is written there. Block constructor and prototype too, or better, validate the body against a schema."
              />
              <Quiz
                filename="predict.js"
                question="Three permission tables, asked about an action called constructor. What is printed?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="plain['constructor'] finds Object through the prototype, which is truthy, so the plain object grants a permission nobody wrote. The null-prototype object and the Map only see their own entries."
              />
              <Quiz
                filename="predict.js"
                question="The same parsed body, copied two ways. What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Spread defines own properties, so spread gets a plain own key named __proto__. Object.assign sets properties, and setting __proto__ changes that one object's prototype: assigned inherits isAdmin. Object.prototype itself is untouched, so a new {} is still clean."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
