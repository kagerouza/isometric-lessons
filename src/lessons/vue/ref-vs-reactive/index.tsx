import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RefVsReactiveLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="ref-vs-reactive.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'a ref, a proxy or a variable at rest' },
          { swatch: 'bg-micro', label: 'reran because it should' },
          { swatch: 'bg-webapi', label: 'disconnected, a change nobody saw' },
          { swatch: 'bg-neutral', label: 'not unwrapped, not tracked' },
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
              Vue tracks reads and writes through a proxy or through a <Term>ref</Term>, never through a variable. A{' '}
              <Code>ref()</Code> is a small object with one tracked property, <Code>.value</Code>, so it can hold
              anything, even a number. <Code>reactive()</Code> is the object itself behind a proxy: no{' '}
              <Code>.value</Code>, but also no way to swap it out, because whoever read it holds that exact proxy.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="A ref can be replaced">
                <Code>box.value = newObject</Code> is a tracked write; everyone who read <Code>box.value</Code> reruns.
                Objects you put in a ref are made deeply reactive too.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="A reactive variable can’t">
                <Code>user = reactive(…)</Code> changes a local variable. Effects and templates still hold the old
                proxy and never hear about the new one.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Unwrapping">
                a ref read as a property of a reactive object comes out as its value, and writes go into the ref. In a
                template, top-level refs unwrap too. Array items and Map values don’t.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="toRefs and toRef">
                turn keys of a reactive object into refs that read and write that key, so you can destructure or return
                them and stay connected.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Default to ref() for state you may replace: lists from an API, a selected item, anything you reset.',
                'Use reactive() for an object you only mutate, and never reassign the variable that holds it.',
                'To reset a reactive object, mutate it: Object.assign(state, initial()), or keep it in a ref and replace .value.',
                'Return refs from composables (or toRefs(state)), so callers can destructure without losing reactivity.',
                'Write .value in script code; templates unwrap top-level refs for you, but arrays and Maps don’t.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Refs in arrays and Maps">
                <Code>reactive({'{ n }'})</Code> unwraps <Code>n</Code>, but <Code>reactive([n])</Code> and a Map hold
                the ref object. <Code>list[0] + 1</Code> gives <Code>[object Object]1</Code>; you still need{' '}
                <Code>.value</Code>.
              </Trap>
              <Trap title="Reassigning inside a composable">
                A composable that does <Code>state = reactive(fresh)</Code> after a fetch leaves the component showing the
                old object forever, with no warning. Keep the data in a ref and set <Code>.value</Code>.
              </Trap>
              <Trap title="Destructuring a ref’s value">
                <Code>{'const { name } = box.value'}</Code> copies the string once, the same as destructuring a reactive
                object. Read <Code>box.value.name</Code> where you need it to stay live.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real Vue 3.5 in Node. <Code>log</Code> is <Code>watchEffect</Code> with{' '}
                <Code>flush: 'sync'</Code>, so each effect reruns the moment its data changes and every trigger shows in
                order; a component’s render is batched instead. Quizzes leave out the <Code>import</Code> line.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this reset()? The list on screen is the effect. What does it show after eggs are added?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. reset() points the variable at a new proxy, but the effect still holds the old one with milk in it, so it never reruns: it shows 1 while the new object also has 1 item, eggs. Use a ref and set todos.value, or mutate: todos.items.length = 0."
              />
              <Quiz
                filename="predict.js"
                question="The same ref sits in a property, an array and a Map. What prints?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Only the plain property unwraps, so state.n is 1 and the sum is 2. The array item and the Map value are the ref object itself; adding 1 turns it into a string."
              />
              <Quiz
                filename="predict.js"
                question="a is destructured, b is a toRef. What prints?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="a was copied once, as 1, so state.a = 2 never reaches it. b reads and writes state.b: it shows 2 after state.b = 2, and b.value = 3 writes 3 into state.b."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
