import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function TemplateCompilerLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="template-compiler.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'template, compiled code, DOM at rest' },
          { swatch: 'bg-micro', label: 'patched as it should, cached' },
          { swatch: 'bg-webapi', label: 'the DOM out of step with the data' },
          { swatch: 'bg-neutral', label: 'skipped, a placeholder' },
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
              A Vue template is not HTML that Vue reads at runtime. A <Term>compiler</Term> turns it into a{' '}
              <Term>render function</Term>, plain JavaScript that returns virtual nodes (<Term>vnodes</Term>). The
              component’s render is an effect: it reruns when a ref it read changes, builds a new vnode tree, and Vue{' '}
              <Term>patches</Term> the DOM by comparing the new tree with the previous one. React does the same diff
              but learns what changed only by comparing everything; Vue’s compiler writes down in advance what can
              change.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Patch flags">
                a number on each dynamic element saying which parts can change: <Code>TEXT</Code>, <Code>CLASS</Code>,{' '}
                <Code>STYLE</Code>, <Code>PROPS</Code> (with the list of prop names). The patch compares only those.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Cached static nodes">
                an element with nothing dynamic is built once and kept in <Code>_cache</Code> (flag{' '}
                <Code>CACHED</Code>). Every later render hands back the same vnode, and the patch skips it.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Blocks">
                <Code>openBlock()</Code> collects the dynamic descendants of a block in a flat list, so an update walks
                that list instead of the whole tree. <Code>v-if</Code> and <Code>v-for</Code> start new blocks, each with
                a key.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="The DOM is output only">
                Vue compares vnodes with vnodes. It never reads the page back, so an edit made outside Vue stays until
                Vue has its own reason to write that exact spot.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Let the template own the DOM it renders. Change data and let Vue write; don’t set textContent or classes on its elements yourself.',
                'If you need a non-Vue library to manage part of the page, give it an element Vue renders empty and never touches again.',
                'Keep dynamic bindings where they are needed: a static class next to a dynamic one costs nothing extra, the compiler merges them.',
                'Use v-once and v-memo only for parts that truly never change (or change on a key you control); they freeze what they wrap.',
                'Compile templates at build time (SFCs with the Vite plugin) so the runtime-only build is enough and no compiler ships to the browser.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="v-once freezes everything inside">
                <Code>v-once</Code> renders once and then is cached like a static node, interpolations included. Put it
                on something that holds a value and that value is stuck at its first render.
              </Trap>
              <Trap title="A third-party script edited the DOM">
                jQuery plugins, browser extensions and translation tools can change text Vue rendered. Vue won’t repair it
                and may later write over it or fail to find the node it expects. Give such code its own element.
              </Trap>
              <Trap title="The template option needs the compiler">
                <Code>createApp({'{ template: … }'})</Code> only works with the build that includes the compiler (as
                here in Node). The default browser build is runtime-only and warns that the template can’t be compiled.
                SFCs avoid this because the plugin compiles them ahead of time.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real Vue 3.5 in Node, the DOM provided by jsdom. <Code>html()</Code> prints the
                app’s innerHTML; <Code>{'<!--v-if-->'}</Code> is the comment Vue leaves where a hidden branch goes. Vue
                3.5 caches static nodes and prints <Code>CACHED</Code>; older versions hoisted them and printed{' '}
                <Code>HOISTED</Code>. Quizzes leave out the <Code>import</Code> line.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this performance PR? The button is clicked twice. What does the paragraph say?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. v-once renders the paragraph once and caches it, interpolation included, so it says 0 forever while count is 2. v-once is for content with no reactive values in it; this label changes on every click."
              />
              <Quiz
                filename="predict.js"
                question="One element, one static class, one bound attribute and an interpolation. Which flags does the compiler write?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The text is dynamic (TEXT) and href is a bound prop (PROPS), with the list of prop names to compare: just href. The static class btn is never compared, so there is no CLASS flag."
              />
              <Quiz
                filename="predict.js"
                question="Both elements are edited by hand. n is set to 1, then 2. What does the app hold after each?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="n = 1 is the same value, so nothing reruns and both edits stay. n = 2 reruns the render; the p’s text changed from 1 to 2, so it is written and x is gone. The static b is cached and never patched, so y stays."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
