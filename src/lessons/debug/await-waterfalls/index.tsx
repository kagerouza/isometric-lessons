import { LessonPlayer } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
  LessonLink,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function AwaitWaterfallsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="await-waterfalls.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'request in flight' },
          { swatch: 'bg-micro', label: 'resolved / the fast total' },
          { swatch: 'bg-webapi', label: 'time spent waiting for nothing' },
          { swatch: 'bg-macro', label: 'timeline' },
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
              <Code>await</Code> pauses the function it is in until one promise settles. Inside a loop, that means the
              next request is not even started until the previous one finishes. The requests form a{' '}
              <Term>waterfall</Term>: each bar starts where the last one ended, and the total is the sum. The fix is to
              start every request that doesn’t depend on another one first, and await them together.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Waterfall: await in a loop">
                total = the sum of every request. Correct only when each request needs the previous result (page 2 needs
                the cursor from page 1).
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Parallel: start all, then await">
                <Code>Promise.all(ids.map(get))</Code> or starting promises before awaiting them. Total = the slowest
                request.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Mixed: await only real dependencies">
                fetch the user first, then its posts and friends together. Draw the dependency graph and await along its
                edges, nowhere else.
              </KeyItem>
            </KeyList>
            <p>
              The same staircase shows up in the browser’s network panel, where it is easy to spot: see{' '}
              <LessonLink course="debug" slug="network-waterfall">
                Reading the network waterfall
              </LessonLink>
              .
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'A promise starts its work when it is created, not when it is awaited. await only decides when you wait.',
                'await in a for loop runs requests one after another. Use it only when each needs the previous result.',
                'Promise.all takes as long as its slowest promise and rejects as soon as any one rejects.',
                'forEach ignores the promises its callback returns: nothing waits for them.',
                'Many parallel requests can overload a server or hit rate limits: cap them in batches if the list is long.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="forEach with an async callback">
                <Code>ids.forEach(async (id) =&gt; await save(id))</Code> starts every save and returns at once. Code
                after it runs before any save finishes, and errors become unhandled rejections. Use <Code>for…of</Code>{' '}
                for one by one or <Code>Promise.all</Code> with <Code>map</Code> for together.
              </Trap>
              <Trap title="Promise.all fails fast">
                One rejection rejects the whole <Code>Promise.all</Code>, while the other requests keep running. Use{' '}
                <Code>Promise.allSettled</Code> when you want every result, including the failures.
              </Trap>
              <Trap title="Unbounded parallelism">
                <Code>Promise.all</Code> over 10 000 ids opens 10 000 requests at once. Process them in chunks or with a
                small pool so you are not the one causing the outage.
              </Trap>
              <Trap title="What the console shows">
                The sample rounds every time to the nearest 100 ms, so the output is the same on every run. Real timings
                have a few milliseconds of overhead on top. Run with Node 26.15.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Every get takes 100 ms. Posts need the user; friends don't. When is the profile ready?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The user is awaited first: 100 ms. Then posts and friends both start before anything is awaited, and Promise.all waits for both: another 100 ms. friends could have started at 0, which would still give 200 ms, because posts must wait for the user anyway."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve saveAll? It is meant to save both, then log 'all saved'. What does it print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. forEach calls the async callback twice and throws away the promises it returns, so saveAll logs 'all saved' immediately and resolves before anything is saved. Write await Promise.all(ids.map((id) => save(id))) instead."
              />
              <Quiz
                filename="predict.js"
                question="The same three waits (300, 100 and 200 ms), first with Promise.all, then in a loop. What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Promise.all takes as long as the slowest promise: 300 ms. The loop waits for each in turn, so it takes the sum: 300 + 100 + 200 = 600 ms."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
