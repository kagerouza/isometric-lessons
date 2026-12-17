import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function CoverageAndRenderingLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="coverage-and-rendering.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'shipped code at rest' },
          { swatch: 'bg-micro', label: 'used, what the page applies' },
          { swatch: 'bg-webapi', label: 'shipped and unused' },
          { swatch: 'bg-neutral', label: 'not needed here, switched off' },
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
              Two tools behind the three-dot menu (More tools) answer questions the main panels can’t.{' '}
              <Term>Coverage</Term> records which bytes of each script ran and which CSS rules matched while you used
              the page, so you can see what you shipped for nothing. <Term>Rendering</Term> changes what the page is
              told about the user’s settings (dark mode, reduced motion, print, and more) so you can test the paths
              your own machine never takes.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Unused bytes">
                the Coverage table’s red share per file. It counts only what ran while recording, so it grows smaller
                the more of the page you use.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Used">
                the green share. In Sources, each line gets a green or red bar in the gutter once Coverage has data.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Rendering emulation">
                prefers-color-scheme, prefers-reduced-motion, prefers-contrast, forced-colors, print media and vision
                deficiencies. Only this tab is affected, and only while DevTools is open.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Paint tools">
                Paint flashing and Layout shift regions in the same tab highlight what repaints or moves while you use
                the page.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Reading the Coverage table">
            <p>
              Each row is a file with its type, total bytes and unused bytes. Sort by unused bytes and look at the
              biggest first. Then ask the question the tool can’t: is this code <em>not run yet</em> (a click handler,
              an error path, a route the user hasn’t visited) or <em>not needed by this user at all</em> (an admin
              screen, a library for a feature behind a flag)? The first is normal; the second is a candidate for a
              dynamic <Code>import()</Code> so it ships only when asked for. Coverage resets on every recording, so
              record a realistic session: load, then the two or three things a user does first. How a split chunk
              then loads is in the Web course’s{' '}
              <LessonLink course="web" slug="script-loading">
                script loading
              </LessonLink>{' '}
              lesson.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Record Coverage over a real session (load plus the first few actions), not a bare load.',
                'Split code no user of this page needs; leave code that just hasn’t run yet where it is.',
                'Never delete a CSS rule because Coverage says unused: states, breakpoints and later clicks use rules a load never matches.',
                'Check dark mode and reduced motion in Rendering before shipping a theme or an animation.',
                'Emulation lasts only while DevTools is open, for this tab; close DevTools and the real settings are back.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="“Unused” CSS is often just unmatched yet">
                Quiz 3 deletes <Code>.toast</Code> because a load-only recording marks it unused; one click later the
                toast needs it. Rules for hover, error states, other breakpoints and dark mode all look unused until
                that state happens.
              </Trap>
              <Trap title="A split chunk isn’t in the table at all">
                Code behind <Code>import()</Code> doesn’t show up until it’s downloaded (quiz 1 lists only app.js).
                That’s the goal: a file that never loads can’t be unused.
              </Trap>
              <Trap title="Emulated media fires change events">
                Flipping dark mode in Rendering fires <Code>change</Code> on any <Code>matchMedia</Code> listener, as
                quiz 2 shows. That’s handy for testing a theme switcher without touching the OS.
              </Trap>
              <Trap title="What the console shows">
                The sample is a small site served on localhost:5300 and opened in headless Edge.{' '}
                <Code>page.coverage()</Code> calls what the Coverage tab calls:{' '}
                <Code>Profiler.startPreciseCoverage</Code> and <Code>takePreciseCoverage</Code> for scripts,{' '}
                <Code>CSS.startRuleUsageTracking</Code> and <Code>stopRuleUsageTracking</Code> for styles. It prints
                unused bytes as a percentage and unused top-level rules as a count (an <Code>@media</Code> block
                counts as one). <Code>page.emulate()</Code> is <Code>Emulation.setEmulatedMedia</Code>, the same
                call as Rendering’s dropdowns.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="adminReport moved into admin.js, loaded with import() on click. What does Coverage list after a load?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="admin.js isn’t requested until someone clicks Report, so it isn’t in the table at all. app.js is still mostly unused (its handlers haven’t run), but that’s code waiting for a click, not code nobody needs."
              />
              <Quiz
                filename="predict.js"
                question="The page logs its theme and listens for changes. What does the console show when Rendering switches to dark?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Headless Edge starts light, so the first log says light. Emulating dark changes what matchMedia reports and fires its change event, exactly as if the user flipped the OS setting."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? Coverage showed .toast as unused after a load, so it’s removed."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. The recording only covered a load, before anyone clicked Buy. After the click, the message gets class toast and its animation is pop: the rule is used. Unused in one recording means unused in that recording."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
