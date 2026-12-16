import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function SlotsAndProvideLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="slots-and-provide.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'passed or provided, at rest' },
          { swatch: 'bg-micro', label: 'updated as it should' },
          { swatch: 'bg-webapi', label: 'stale, refused, a warning' },
          { swatch: 'bg-neutral', label: 'a default, nothing provided' },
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
              Props go one level down. Two other channels cross the tree differently. A <Term>slot</Term> lets the
              parent write part of a child’s markup; a <Term>scoped slot</Term> lets the child hand data back up to
              that markup (React does this with render props or children as a function). <Term>provide</Term> puts a
              value on a component so any descendant, however deep, can <Term>inject</Term> it by name without every
              level in between passing it on.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Slot props go up">
                <Code>{'<slot :item="x" />'}</Code> passes x to the parent’s <Code>{'v-slot="{ item }"'}</Code>. The
                child owns the data and the loop; the parent owns how each row looks.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Provide a ref to stay live">
                inject returns exactly what was provided. Provide a ref, a reactive object or a computed and readers
                track it; provide <Code>ref.value</Code> and they get a copy.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="The nearest provider wins">
                inject looks up the parent chain of the component that renders it and takes the first match, so a
                component can override a value for its whole subtree.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="readonly keeps one owner">
                <Code>provide(key, readonly(state))</Code> lets everyone read and only the provider write. Pair it
                with a provided function for the changes children may ask for.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Provide refs, reactive objects or computeds, never a .value or a plain variable you plan to reassign.',
                'Provide state as readonly and provide functions that change it, so writes happen in one place.',
                'Give inject a default when the provider is optional, and use Symbol keys (InjectionKey in TypeScript) in libraries to avoid name clashes.',
                'Use a scoped slot when the child owns the data and the parent should decide the markup; use props when the child decides both.',
                'Reach for provide only for things many levels need (theme, locale, a form context). Shared app state belongs in a store.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Reassigning what you provided">
                <Code>provide('cart', cart)</Code> hands over that object. Assigning a new array to the variable later
                doesn’t change what was provided, and a plain array isn’t tracked anyway. Provide a ref and assign its{' '}
                <Code>.value</Code>.
              </Trap>
              <Trap title="Slot content injects from where it renders">
                Markup you put into a child’s slot is rendered inside that child, so its components inject from the
                child’s chain, not from where you wrote them. A wrapper that provides something changes what its slot
                content sees.
              </Trap>
              <Trap title="inject only works in setup">
                Call inject (and provide) synchronously during setup, not in an event handler or after an await. Outside
                setup there is no current component to look up from, and Vue warns.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real Vue 3.5 in Node; the components are compiled with Vue’s own SFC compiler. Vue’s
                warnings print their first line; the ref Vue attaches to the readonly warning and the component trace are
                left out. Quizzes leave out the{' '}
                <Code>import</Code> line.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this way of sharing the cart? An item is pushed, then the cart is replaced. What does the badge show?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. cart is a plain array, so push changes it without telling anyone, and reassigning the variable doesn’t change what was provided. The badge rendered 0 and never reran. Provide a ref (or reactive) and change that."
              />
              <Quiz
                filename="predict.js"
                question="Card has a named title slot and a default slot, each with fallback text. Only the title is filled. What renders?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="#title fills the named slot, so Hello replaces Untitled. Nothing was passed to the default slot, so its fallback, No body, renders."
              />
              <Quiz
                filename="predict.js"
                question="The root provides dark. Panel provides light and renders a slot. Which theme does each Leaf see?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The first Leaf’s nearest provider is the root: dark. The second Leaf is written in the root’s template but rendered inside Panel’s slot, so its parent chain goes through Panel, whose light wins."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
