import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function SharedSingletonsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="shared-singletons.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a file or setting at rest' },
          { swatch: 'bg-micro', label: 'loaded, ran, shared once' },
          { swatch: 'bg-webapi', label: 'crossing between apps, duplicated, failed' },
          { swatch: 'bg-neutral', label: 'built, not loaded' },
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
              Every build bundles what it imports. Without federation’s <Code>shared</Code> option, a host and a remote
              that both import React each carry a full copy, and the page runs two. For most libraries that only costs
              bytes. For React it breaks things: hooks work by reading state that the renderer puts on <em>its</em>{' '}
              React module while a component renders. A component calling hooks on another copy finds nothing there.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Two copies">
                the host’s react-dom renders with the host’s React; the remote’s <Code>useState</Code> reads the remote’s
                copy, whose hooks were never set up. React 19 throws{' '}
                <Code>Cannot read properties of null (reading 'useState')</Code>.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="shared">
                tells the build not to seal a library inside its own chunks but to look it up in a{' '}
                <Term>share scope</Term> at runtime, with its own copy kept as a fallback.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="singleton">
                allow exactly one copy on the page, even if the apps ask for different versions. React, react-dom, a
                router and anything else that keeps module-level state need it.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Both sides">
                the host offers, the remote asks. If either side leaves the library out of <Code>shared</Code>, that side
                uses its bundled copy and the page has two.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Why hooks care which copy">
            <p>
              <Code>useState</Code> doesn’t store state itself. It forwards to a dispatcher that react-dom sets on the
              React module it imported while it calls your component (the{' '}
              <LessonLink course="react" slug="hooks-list">
                hooks lesson
              </LessonLink>{' '}
              shows the list it keeps). With one React on the page, every component sees that dispatcher. With two,
              react-dom sets it on the copy it imported, and a component that imported the other copy sees{' '}
              <Code>null</Code>. The same goes for context: a provider from one copy is invisible to a consumer from the
              other.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Share React and react-dom as singletons in the host and in every remote that uses them.',
                'Share anything with module-level state as a singleton too: routers, state stores, styling runtimes.',
                'Plain utility libraries may be shared to save bytes, but they work duplicated.',
                'When a hook throws reading null, or context comes back empty only inside a remote, look for a second React first.',
                'Let the host own the singleton versions; remotes should accept a range, not pin an exact one.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="singleton is about versions, not sharing">
                With equal versions, plain sharing already gives one copy, as quiz 1 shows. <Code>singleton</Code>{' '}
                matters when the apps ask for different versions: without it, each could get its own. The{' '}
                <LessonLink course="mfe" slug="version-negotiation">
                  next lesson
                </LessonLink>{' '}
                shows how one version is chosen.
              </Trap>
              <Trap title="The remote’s config alone is not enough">
                A remote that shares React is safe on its own page, but a host that doesn’t share hands its renderer a
                different copy. Quiz 3 breaks exactly like the first half of the lesson.
              </Trap>
              <Trap title="The fallback still costs build time and disk">
                With <Code>shared</Code>, each app still builds its own copy as a fallback; it just isn’t fetched when
                the page already has one. Bytes the user downloads are covered in the{' '}
                <LessonLink course="mfe" slug="performance-cost">
                  cost lesson
                </LessonLink>
                .
              </Trap>
              <Trap title="What the console shows">
                The sample is built with real webpack 5, <Code>@module-federation/enhanced</Code> and React 19, served
                on :3000 (host) and :3001 (cart) and opened in headless Edge. <Code>write()</Code> replaces the cart’s
                config and <Code>build('cart')</Code> redeploys it; uncaught errors in the page print as{' '}
                <Code>browser · error · </Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Both apps share react as a plain list, shared: ['react'], with no singleton. Does the hook work?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Yes. Both builds have the same React version, so the runtime hands both apps the same copy. singleton only changes things when versions differ."
              />
              <Quiz
                filename="predict.js"
                question="Both apps share React as a singleton. Which app’s copy does the page use, and who uses it?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The host registers its React first, and the cart’s request is satisfied by it, so the cart’s fallback is never fetched. __FEDERATION__ is the runtime’s global record of what was shared."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? The cart already shares React, so the host drops its shared entry."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. The host now renders with a React sealed in its bundle, while the cart gets the copy from the share scope, its own. Two copies again, and the hook throws. Sharing needs both sides."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
