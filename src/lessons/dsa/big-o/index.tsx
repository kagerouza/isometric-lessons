import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function BigOLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="big-o.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'steps counted now' },
          { swatch: 'bg-macro', label: 'steps counted earlier' },
          { swatch: 'bg-micro', label: 'O(1)' },
          { swatch: 'bg-webapi', label: 'O(n²)' },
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
              <Term>Big-O</Term> answers one question: when the input gets bigger, how fast does the work grow? Put a
              counter where the work happens, run the code for n, 2n and 4n, and watch the counts. The exact numbers
              depend on details; the <em>shape</em> of the growth does not, and that shape is the Big-O.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="O(1)">
                the count does not move when n grows: reading <Code>arr[0]</Code>, <Code>map.get(key)</Code>,{' '}
                <Code>arr.push(x)</Code>.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="O(n)">
                one pass over the input. Double n, double the count: <Code>sum</Code>, <Code>indexOf</Code>,{' '}
                <Code>includes</Code>, <Code>map</Code>, <Code>filter</Code>.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="O(n²)">
                a pass inside a pass. Double n, four times the count: comparing every pair, or calling{' '}
                <Code>includes</Code> inside a loop.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Loops one after another add their counts: n + n is still O(n).',
                'Loops nested inside each other multiply: n × n is O(n²).',
                'Drop constants and smaller terms: n(n−1)/2 and 3n² + 5n are both O(n²).',
                'A loop that halves (or doubles) its counter each time runs about log₂ n times: O(log n).',
                'Big-O is usually the worst case. Say so when you mean the average, as for hash maps.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Built-ins have loops inside">
                <Code>includes</Code>, <Code>indexOf</Code>, <Code>find</Code>, <Code>splice</Code> and{' '}
                <Code>shift</Code> each walk the array. One of them inside a <Code>for</Code> loop is O(n²), even
                though you only wrote one loop.
              </Trap>
              <Trap title="Small n hides everything">
                At n = 4 the three functions here cost 1, 4 and 6. Test with realistic sizes; an O(n²) bug often only
                shows up in production data.
              </Trap>
              <Trap title="Constants still matter in practice">
                Big-O ignores constant factors, your CPU does not. An O(n) pass that allocates an object per element
                can lose to an O(n log n) sort on a typed array for every n you will ever see.
              </Trap>
              <Trap title="Why count instead of time">
                Timings change with the machine, the JIT warming up and garbage collection. A step counter gives the
                same numbers on every run, which is why every sample in this course counts.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="How many times does the loop run for each n?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="i doubles every round: 1, 2, 4… 512 are the 10 values below 1024. Doubling n adds just one more round, and a million needs only 20. That is O(log n)."
              />
              <Quiz
                question="What are a and b?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Two loops in a row add: 100 + 100 = 200, which is O(n). Two loops nested multiply: 100 × 100 = 10000, which is O(n²)."
              />
              <Quiz
                question="One visible loop. How many checks does some() make in total?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="some() is a loop too. For the k-th id it scans all k ids already seen and finds nothing, so the total is 0 + 1 + … + 999 = 499500. A Set would make it one lookup per id."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
