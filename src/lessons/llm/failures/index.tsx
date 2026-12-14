import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function FailuresLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="failures.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the attempt or check in flight' },
          { swatch: 'bg-macro', label: 'request, attempts and tokens at rest' },
          { swatch: 'bg-micro', label: 'answered in full / the fix' },
          { swatch: 'bg-webapi', label: 'a failure or a cut-off answer' },
          { swatch: 'bg-neutral', label: 'no policy yet' },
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
              A model call is a network call to a busy shared service, so it fails like one: rate limits, overload,
              timeouts. And it can “succeed” without giving you what you need: a 200 whose <Code>stop_reason</Code> is{' '}
              <Code>max_tokens</Code> carries an answer cut off mid-sentence. Handling failure means two separate
              questions on every call: <Term>should I try again</Term>, and if it came back, <Term>is it finished</Term>?
              The general patterns are in the Concurrency course’s{' '}
              <LessonLink course="conc" slug="retries-backoff">retries and backoff</LessonLink> and{' '}
              <LessonLink course="conc" slug="timeouts">timeouts</LessonLink> lessons; this one is about what is
              specific to model APIs.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Retryable failures">
                429 (rate limit, with a <Code>retry-after</Code> header), 529 (overloaded), 500s and timeouts are worth
                another try. 400 (bad request) and 401 (bad key) will fail the same way every time.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Wait, then try">
                Honour <Code>retry-after</Code> when it’s there; otherwise back off exponentially with random jitter, and
                cap the number of attempts. One retry layer only: the SDK already has one.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Check the stop_reason">
                <Code>end_turn</Code> is a finished answer. <Code>max_tokens</Code> is cut off: raise the limit or ask
                for less, don’t show it as complete. <Code>refusal</Code> and <Code>tool_use</Code> need their own
                handling.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Retry calls, not effects">
                A model call changes nothing, so it is safe to repeat. A tool that sent an email or charged a card is
                not: keep the history and retry only the call that failed.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Retry 429, 529, 5xx and timeouts; fail fast on 400 and 401.',
                'Use retry-after when the response has it; otherwise exponential backoff with jitter, and a maximum number of attempts.',
                'Let the SDK do the retrying (maxRetries, timeout on the client), or turn its retries off and do your own: never both.',
                'Read stop_reason before the text. Treat max_tokens as an incomplete answer, never as the answer.',
                'Keep the conversation and tool results when a call fails; retry the failed model call, not the whole agent run.',
                'Give tools with side effects an idempotency key so a repeat is a no-op.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Retries multiply">
                The official SDK retries twice by default. Wrap it in your own three-attempt loop and an overloaded API
                gets nine requests per user action (quiz 1), all from your app at the worst moment. That is how a retry
                storm starts.
              </Trap>
              <Trap title="The email sent twice">
                If the second model call of an agent run times out and you retry the whole run, every tool before it runs
                again (quiz 2). Retry the single call with the history you already have, and make side effects
                idempotent: see <LessonLink course="conc" slug="idempotency-keys">idempotency keys</LessonLink>.
              </Trap>
              <Trap title="Cut-off JSON">
                With structured output, <Code>max_tokens</Code> cuts the JSON too, and <Code>JSON.parse</Code> throws a
                confusing syntax error far from the real cause. Check <Code>stop_reason</Code> first and the error says
                what happened.
              </Trap>
              <Trap title="What the console shows">
                The API is simulated: it fails in a fixed order, then answers, cut off when max_tokens is too small (one
                word counts as one token here). Time is a fake clock, so the 12 seconds never really pass, and the
                jitter comes from a seeded generator. With <Code>@anthropic-ai/sdk</Code> the retry layer is built in:{' '}
                <Code>new Anthropic(&#123; maxRetries: 2, timeout: 60_000 &#125;)</Code>, then{' '}
                <Code>client.messages.create(&#123; model: 'claude-opus-5-5', max_tokens, messages &#125;)</Code> throws
                only after its retries; check <Code>stop_reason</Code> on what it returns.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The fake SDK retries twice by default, like the real one. Someone wrapped it in a loop of three. The API is overloaded. How many requests does it get?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Each outer attempt is three SDK attempts, and there are three outer attempts: 9 requests to a service that is already overloaded. Keep one layer: the SDK’s retries, tuned with maxRetries, or your own with maxRetries: 0."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? It retries the whole agent run if anything fails. The model’s second call times out once. What does the user see, and how many emails went out?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. The first run sent the email, then the model call timed out. withRetry started the whole run again from the user’s question, so the model asked for send_email again and Ana got the invoice twice. The answer looks fine. Retry only the failed model call with the history kept, and give send_email an idempotency key."
              />
              <Quiz
                filename="predict.js"
                question="A hundred clients get a 529 at the same moment and each retries once. What is the most retries landing in one 100 ms slot, with a fixed 1 s wait and with full jitter?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="With a fixed wait, all 100 come back in the same instant and overload the API again. With jitter they spread over two seconds, and the busiest 100 ms slot has 9. The exact number depends on the seed; the spread is the point."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
