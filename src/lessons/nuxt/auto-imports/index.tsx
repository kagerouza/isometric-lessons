import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function AutoImportsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="auto-imports.js"
        steps={steps}
        outputTitle="nuxt"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'scanned, registered' },
          { swatch: 'bg-micro', label: 'resolved as meant' },
          { swatch: 'bg-webapi', label: 'the wrong file won, an error' },
          { swatch: 'bg-neutral', label: 'not loaded yet' },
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
              In a Nuxt app you rarely write an <Code>import</Code>. At build time Nuxt scans{' '}
              <Code>app/components</Code>, <Code>app/composables</Code> and <Code>app/utils</Code>, plus its own helpers
              (<Code>ref</Code>, <Code>useFetch</Code>, <Code>useState</Code>…), and keeps one <Term>flat list</Term> of
              names. When the compiler sees a name from that list in a script or template, it adds the import for you.
              Nothing is global at runtime: unused names are left out of the bundle like any unused import.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Components by path">
                <Code>components/base/Button.vue</Code> is <Code>{'<BaseButton>'}</Code>; a repeated segment is dropped,
                so <Code>base/BaseButton.vue</Code> is also <Code>{'<BaseButton>'}</Code>.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Top-level exports">
                every export of a file directly in <Code>composables/</Code> or <Code>utils/</Code> is in the list;
                files in their subfolders are not.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="One list, collisions">
                two files exporting one name collide. The build warns and picks one, and Nuxt’s built-ins can’t be
                replaced at all.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Lazy prefix">
                <Code>{'<LazyChart>'}</Code> splits the component into its own chunk, loaded the first time it renders.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Treat build warnings as errors: Duplicated imports and Two component files resolving to the same name are real bugs.',
                'Give composables and utils names that say what they are (useCartCount, formatMoney), and don’t reuse a name across folders.',
                'Never name your own function after a Nuxt built-in (useFetch, useState, navigateTo): wrap it under a new name.',
                'Import explicitly from #imports or the file when a name could be ambiguous; explicit imports always win.',
                'Use the Lazy prefix for heavy components that show only after an interaction.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The warning scrolls past">
                A collision doesn’t fail the build. In this sample the composable lost to a file in{' '}
                <Code>utils/</Code>, and the only sign before the click failed was one build line.
              </Trap>
              <Trap title="Subfolders of composables/ are not scanned">
                <Code>composables/auth/useUser.ts</Code> isn’t auto-imported: calling <Code>useUser()</Code> fails at
                request time with <Code>useUser is not defined</Code>. Re-export it from a top-level file or add the
                folder to <Code>imports.dirs</Code>.
              </Trap>
              <Trap title="It looks like a global, it isn’t">
                Tests and plain TypeScript files outside Nuxt’s build don’t get the imports. Run code that uses them
                through Nuxt’s test utils, or import them explicitly. The{' '}
                <LessonLink course="vue" slug="composables">
                  Vue composables lesson
                </LessonLink>{' '}
                covers what a composable shares.
              </Trap>
              <Trap title="What the console shows">
                The sample is built with real Nuxt 4.7 (production build) and opened in headless Edge. Build warnings
                print as <Code>build · </Code>, with paths made relative to the app; <Code>server · </Code> and{' '}
                <Code>browser · </Code> mark where a line ran. The rest is printed by <Code>run.js</Code>, the driver
                that clicks the button and the link.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this useFetch wrapper? What does the page show?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. useFetch is a Nuxt built-in, so the build warns and keeps its own: the page calls Nuxt’s useFetch, the header is never sent, and the API answers no header. Name the wrapper useApi (or use $fetch.create) instead."
              />
              <Quiz
                filename="predict.js"
                question="form/Input.vue and FormInput.vue both exist. Which one does <FormInput /> render?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Both files resolve to the name FormInput. The build warns and one wins, here FormInput.vue. Rename one of them; which file wins is not something to rely on."
              />
              <Quiz
                filename="predict.js"
                question="The file is components/base/BaseButton.vue. Which of the two tags renders the button?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Nuxt drops the repeated base segment, so the component is BaseButton. BaseBaseButton matches nothing and renders an empty comment, with no error in production."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
