import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function CpuProfilesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="cpu-profiles.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'top of a sample / read now' },
          { swatch: 'bg-macro', label: 'on the stack / in the graph' },
          { swatch: 'bg-webapi', label: 'hot spot: most self time' },
          { swatch: 'bg-neutral', label: 'not part of this step' },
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
              A <Term>sampling profiler</Term> does not time functions. It interrupts the program at a fixed interval
              and records the whole call stack. A function that runs longer is on the stack in more samples, so
              counting samples gives time without slowing every call down. A <Term>flame graph</Term> merges those
              stacks: callers at the bottom, callees on top, each block as wide as the share of samples it appears
              in. The x axis is not time; the order of blocks side by side means nothing.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Total time">
                a block’s width: the function and everything it called. Useful to see which part of a request a
                subsystem accounts for.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Self time">
                the part of a block’s top edge with nothing on it: samples where that function was the one running.
                Wide plateaus are where the CPU actually goes, and where an optimisation pays.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Built-ins">
                V8 built-ins such as <Code>JSON.parse</Code> or <Code>replaceAll</Code> usually show no block of their
                own; their time is the caller’s self time. Some, like garbage collection or regular expressions, appear
                as separate nodes.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Profile the real workload, with realistic data, before changing anything.',
                'Read self time to find the hot spot, total time to see what it belongs to.',
                'The best fix is often in the caller: call the hot function less, or with less work, rather than make it faster.',
                'Name your functions and callbacks: an inline arrow shows up as "(anonymous)".',
                'Profile again after the fix: a share that moved is proof, a guess is not.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Wide is not the same as slow">
                handle is under nearly every sample, but its own share is close to zero. Optimising a wide function
                with no plateau changes nothing.
              </Trap>
              <Trap title="Samples are statistics">
                A short run gives few samples and noisy shares. Run long enough for thousands of samples, and treat
                differences of a few percent as noise.
              </Trap>
              <Trap title="Getting a profile">
                <Code>node --cpu-prof app.js</Code> writes a <Code>.cpuprofile</Code> file that Chrome DevTools opens
                in its Performance panel; <Code>node --inspect</Code> lets DevTools record live. In the browser, use
                the Performance panel and read the bottom-up tab for self time.
              </Trap>
              <Trap title="What the console shows">
                Shares are rounded to the nearest 10% so they read the same on every run. Raw values over 15 runs
                on one laptop: sortRows 9–12% self / 69–73% total, byName 57–62%, render 1–2% / 18–21%, escape
                17–20%, parse 6–8%. Run with Node 26.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Five samples, each a stack. What are the self and total counts of main, load and parse?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Self counts samples where the function is the last frame; total counts samples where it appears at all. main is in all five but never on top. parse is on top in all three of its samples, including the one under draw, so a flame graph shows it in two places that add up to 3."
              />
              <Quiz
                filename="predict.js"
                question="The comparator is an inline arrow. What name does the hottest node in the profile have?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="An arrow function passed straight to sort has no name, so the profiler reports an empty functionName, which DevTools shows as (anonymous). Only the line number tells you which one. Name it (const byName = …) and the profile reads itself."
              />
              <Quiz
                filename="predict.js"
                question="A PR makes escape twice as fast to speed up handle(). Would you approve it as the fix? How much faster does the whole request get?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Speeding up a part only saves that part’s share. escape is 20% of the time, so doubling its speed saves 10% and the request gets 11% faster. The same work on byName, at 60%, gives 43%. Approve it if it is cheap, but point at the bigger plateau."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
