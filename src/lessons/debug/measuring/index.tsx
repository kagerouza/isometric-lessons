import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function MeasuringLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="measuring.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'timing now' },
          { swatch: 'bg-macro', label: 'a timed run (height = time)' },
          { swatch: 'bg-micro', label: 'fastest run: the one that counts' },
          { swatch: 'bg-webapi', label: 'cold: first call or first run' },
          { swatch: 'bg-neutral', label: 'warm-up, thrown away' },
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
              A JavaScript engine changes while your code runs. V8 starts functions in an interpreter, watches which
              ones are hot, and compiles those with optimising compilers, using what it has seen so far. The heap
              grows, caches fill, and now and then a garbage collection pauses everything. So a timing is never just
              about your code: it is about your code <em>and</em> the state the engine was in. A{' '}
              <Term>benchmark</Term> is fair when both sides meet the engine in the same state.
            </p>
            <KeyList>
              <KeyItem swatch="bg-neutral" name="Warm-up">
                the first runs pay for parsing, compiling and growing the heap. Run the code first and throw that
                timing away, unless startup is what you want to measure.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Many runs, the fastest or the median">
                a single run can land on a garbage collection or a busy CPU. Noise only adds time, so the fastest of
                several runs is the closest to the real cost; the median also ignores outliers. The mean does not.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Dead code">
                if a result is never used, the optimiser may skip the work that made it, and the benchmark times an
                empty loop. Keep results (the <Code>sink</Code> in the sample).
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Compare versions measured the same way, in the same process, and report the ratio, not raw milliseconds.',
                'Warm up each version first, then time many runs, taking turns, and keep the fastest (or the median).',
                'Use realistic input: a benchmark on one cached key measures the cache, not the code.',
                'Build the input before timing and use the results, so neither the garbage collector nor dead-code elimination is in the number.',
                'Time with performance.now(), not Date.now(): it has sub-millisecond resolution and never jumps with the wall clock.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Micro-benchmarks lie about real code">
                A tight loop over one function lets V8 specialise it for exactly that input. In the app the same
                function sees mixed types and cold caches. Confirm a win with a profile of the real workload.
              </Trap>
              <Trap title="The machine is noisy">
                Other processes, CPU frequency scaling and thermal throttling all move the numbers. Compare on the
                same machine in one run, and distrust differences under about 10%.
              </Trap>
              <Trap title="Startup is a real cost too">
                For a CLI tool or a serverless function that runs once, the cold call is the number users feel.
                Measure what matches how the code is used.
              </Trap>
              <Trap title="What the console shows">
                The sample prints verdicts, not milliseconds, so it reads the same on every machine. Behind them, on
                one laptop: the first call 400–700 times a warm call, the first run about 3 times the fastest, and a/b
                between 0.95 and 1.07. Run with Node 26.15.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question={'The PR says "price() takes 0.02 µs" from this benchmark. Would you approve that claim? How many real lookups ran?'}
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Every call asks for id 42, so after the first one every call is a Map hit. The benchmark measured the cache, not price(). Ask for a run with realistic ids, including misses, before trusting the number."
              />
              <Quiz
                filename="predict.js"
                question="Seven runs, one hit by a GC pause. What are the mean and the median?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The mean adds the 50 ms outlier in and more than doubles. The median is the middle of the sorted runs, 5, and does not care how extreme the outlier is."
              />
              <Quiz
                filename="predict.js"
                question="Spin until each clock changes. How big is one step of Date.now, and of performance.now?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Date.now() counts whole milliseconds, so anything faster than 1 ms measures as 0 or 1. performance.now() returns fractions of a millisecond (Node reports microseconds and below), which is why benchmarks use it."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
