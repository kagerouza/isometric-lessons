import { LessonPlayer } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { useLang } from '../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function PromiseCombinatorsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="promise-combinators.js"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'settling now' },
          { swatch: 'bg-macro', label: 'pending' },
          { swatch: 'bg-micro', label: 'fulfilled' },
          { swatch: 'bg-webapi', label: 'rejected' },
          { swatch: 'bg-[#334155]', label: 'nobody listens' },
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
              Every combinator is the same small machine: create one promise, attach a <Code>.then</Code> to each input,
              and decide in those callbacks when to settle the outer promise. They differ only in what a fulfilment and a
              rejection do. The inputs here are timers with fixed delays (10, 20, 30 ms), so they always settle in the
              same order. How <Code>.then</Code> queues its callbacks is in{' '}
              <LessonLink course="js" slug="promises-internals">Promises from the inside</LessonLink>.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="all">
                a fulfilment writes <Code>out[i]</Code> and counts down; the last one resolves. Any rejection rejects.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="allSettled">
                <Code>all</Code> over inputs wrapped so they never reject. Always fulfils, with one{' '}
                <Code>{'{ status, value | reason }'}</Code> per input.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="race">
                the first input to settle, either way, settles the result.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="any">
                the first fulfilment resolves; rejections are collected, and only when all have failed does it reject
                with an <Term>AggregateError</Term> holding them in input order.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Keep the index from the loop and write out[i]. push() would store results in finishing order.',
                'Count settled inputs. out.length is no signal: writing out[2] first already makes the length 3.',
                'Handle the empty array yourself: no callback will ever run, so settle at once (all resolves [], any rejects).',
                'Wrap each input in Promise.resolve(p), so plain values and thenables work too.',
                'A promise settles once. Later resolve or reject calls are ignored, which is why "first wins" needs no flag.',
                'None of them cancel anything. The losers keep running; pass an AbortSignal if they should stop.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="forEach does not wait for async callbacks">
                <Code>items.forEach(async (x) =&gt; await save(x))</Code> starts every save and returns{' '}
                <Code>undefined</Code> at once; the promises are thrown away. Use{' '}
                <Code>await Promise.all(items.map(save))</Code> to run them together, or <Code>for…of</Code> with{' '}
                <Code>await</Code> to run them one by one.
              </Trap>
              <Trap title="all fails fast, the work does not stop">
                When <Code>all</Code> rejects, the other inputs are still running and their side effects still happen.
                If you need every outcome, use <Code>allSettled</Code>; if they should stop, cancel them with{' '}
                <LessonLink course="js" slug="abort-controller">AbortController</LessonLink>.
              </Trap>
              <Trap title="race([]) never settles">
                With no inputs there is nothing to race, so the promise stays pending forever, and an{' '}
                <Code>await</Code> on it hangs. A timeout built with <Code>race</Code> needs at least the timer in the
                list.
              </Trap>
              <Trap title="Rejections nobody handles">
                After <Code>all</Code> rejects, a second rejection from another input is still handled (by the{' '}
                <Code>.then</Code> that <Code>all</Code> attached), so it is not reported. Code that creates promises
                and then awaits them one at a time can leave one unhandled and crash Node.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="A plain value, an empty race and an empty any: what does this print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Promise.any([]) rejects at once with an AggregateError, so it prints first. all keeps input order and passes 'plain' through Promise.resolve. race([]) never settles, so 'race done' never prints."
              />
              <Quiz
                question="One job fails. How many have run when all rejects, and later?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="all rejects at 20 ms, when the second job fails: two jobs have run. The third is not cancelled; it runs at 30 ms anyway, so 50 ms later ran is 3."
              />
              <Quiz
                question="Would you approve this saveAll? It is meant to report after every item is saved."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. forEach ignores the promises the async callbacks return, so saveAll logs 'done' and resolves before any save finishes. Use await Promise.all(items.map(save)), or a for…of loop with await."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
