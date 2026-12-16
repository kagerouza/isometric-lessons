import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function PropsAndVModelLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="props-and-v-model.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'state or a prop at rest' },
          { swatch: 'bg-micro', label: 'updated as it should' },
          { swatch: 'bg-webapi', label: 'stale, refused, a warning' },
          { swatch: 'bg-neutral', label: 'not involved' },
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
              Data flows one way. A parent passes <Term>props</Term> down on every render; the child reads them and
              never writes them. When the child wants a value changed, it <Term>emits</Term> an event and the parent,
              who owns the value, decides. <Code>v-model</Code> is just this pair with agreed names: a{' '}
              <Code>modelValue</Code> prop down and an <Code>update:modelValue</Code> event up. React has the same rule
              (props plus a callback); Vue names it and gives you <Code>defineModel()</Code> to write both halves at
              once.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Props are read-only, shallowly">
                the child’s <Code>props</Code> object refuses writes and warns in development. Objects inside it are the
                parent’s own reactive objects, and writing into them is not refused.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Events go up">
                <Code>emit('update:modelValue', v)</Code> calls the parent’s listener. The new value arrives back as a
                prop on the next render.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="defineModel">
                declares the prop and the event and returns a ref: reading it reads the prop, writing it emits. With{' '}
                <Code>v-model:title</Code> the names become <Code>title</Code> and <Code>update:title</Code>.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Copies don’t follow">
                <Code>ref(props.x)</Code> or <Code>const {'{ x }'} = props</Code> read the prop once. Later values from
                the parent never reach the copy.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Never write to a prop, not even into an object it holds. Emit an event and let the owner change it.',
                'Use defineModel for two-way bindings; it keeps the prop and the event names in step for you.',
                'Need a value derived from a prop? Use computed(() => props.x * 2) so it follows the prop.',
                'Need an editable draft that starts from a prop? Copy it on purpose and watch the prop to reset the draft when it changes.',
                'Declare every event with defineEmits. Undeclared names are treated as attributes and fall through to the root element.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Deep writes slip past the guard">
                <Code>props.start = 2</Code> warns, but <Code>props.item.qty++</Code> doesn’t: the readonly wrapper is
                shallow, and the item is the parent’s reactive object. It works, which is why it gets merged, and then
                nobody can tell which component changed the cart.
              </Trap>
              <Trap title="A prop without its listener">
                Passing <Code>:model-value</Code> without <Code>@update:model-value</Code> leaves defineModel nothing to
                tell. Vue then keeps the value locally in the child, and the child and the parent quietly disagree.
              </Trap>
              <Trap title="Destructuring props">
                In Vue 3.5, <Code>const {'{ start }'} = defineProps(…)</Code> in <Code>{'<script setup>'}</Code> stays
                reactive because the compiler rewrites it to <Code>props.start</Code>. Destructuring anywhere else, or
                passing <Code>start</Code> to a function, still copies the value.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real Vue 3.5 in Node; <Code>Stepper.vue</Code> is compiled with Vue’s own SFC
                compiler, as the Vite plugin does. The warning is the development build’s (production refuses silently)
                and prints with the props object it refused to change, without the component trace. Quizzes leave out the <Code>import</Code> line.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this Row component? The button is clicked once. What prints?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="It works, and that’s the problem: no warning, because props is only shallowly readonly and item is the parent’s reactive object. The child now changes the parent’s cart directly. Emit an event (or use defineModel) and let the owner update qty."
              />
              <Quiz
                filename="predict.js"
                question="The parent passes the model value but no listener. What do the button and the parent show after a click?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="defineModel emits update:modelValue, but nobody listens, so open stays false. Because the parent didn’t pass the listener, Vue keeps the new value locally and the button shows true. Use v-model so both halves are wired."
              />
              <Quiz
                filename="predict.js"
                question="The parent uses v-model:title. The child emits update:modelValue. What is title, and what does the DOM hold?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="v-model:title passes a title prop and listens for update:title. The child declared neither, so title stays A, and the undeclared title prop falls through as an HTML attribute on the button. Use defineModel('title') in the child."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
