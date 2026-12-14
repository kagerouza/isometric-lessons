import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function CostAndCachingLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="cost-and-caching.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the part of the request in focus' },
          { swatch: 'bg-macro', label: 'the request at rest' },
          { swatch: 'bg-micro', label: 'a cache read / the fix' },
          { swatch: 'bg-webapi', label: 'a cache write or miss / the cost' },
          { swatch: 'bg-neutral', label: 'an earlier bill / idle' },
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
              The API is stateless and bills per token, so every request pays for everything it sends: the tool
              definitions, the system prompt, the whole conversation so far, and then the answer. A long system prompt is
              not a one-off cost; it is a cost per request. <Term>Prompt caching</Term> lets the provider keep the
              processed start of a request for a few minutes. Mark the end of a stable prefix with{' '}
              <Code>cache_control</Code>, and the next request that starts with exactly the same bytes reads it back at a
              fraction of the input price. The match is on the <Term>exact prefix</Term>, in the order the request is
              built: tools, then system, then messages.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="A write costs a little more">
                The first request with a new prefix stores it and pays for it as{' '}
                <Code>cache_creation_input_tokens</Code>, about 1.25× the input price for the 5-minute cache.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="A read costs much less">
                Every request that finds the same prefix pays <Code>cache_read_input_tokens</Code>, about a tenth of the
                input price. In the sample, $102.37 per thousand requests becomes $12.65.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="One changed byte is a new prefix">
                A timestamp, a user name, a reordered tool list or an object with its keys in another order changes the
                serialized prefix. Everything from that byte on is a miss, and a miss is a write.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Usage tells you what happened">
                <Code>usage</Code> on each response reports <Code>input_tokens</Code>,{' '}
                <Code>cache_creation_input_tokens</Code>, <Code>cache_read_input_tokens</Code> and{' '}
                <Code>output_tokens</Code>. If reads stay at zero, the cache isn’t working.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Idle">
                An entry nobody reads for five minutes expires; the next request writes it again (quiz 1).
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Price features per request: tokens in × input price + tokens out × output price, times requests per day. Output usually costs several times more per token than input.',
                'Put what never changes first (tools, then the system prompt and long documents) and mark the end of it with cache_control. Put what changes (the date, the user, the question) after it.',
                'Build the prefix deterministically: a fixed tool order, stable key order in tool schemas, no timestamps, ids or random values in it.',
                'Watch cache_read_input_tokens in your logs. A cache that silently stopped hitting looks like a bill that went up, weeks later.',
                'Check the provider’s pricing page and caching docs for real prices, the cache lifetime and the minimum cacheable length; the numbers in this lesson are illustrative.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A broken cache costs more than no cache">
                With the timestamp at the top every request was a write at 1.25×, so the bill ($127.44) was higher than
                with caching switched off ($102.37). Caching that never hits is not neutral.
              </Trap>
              <Trap title="Helpful reordering">
                Sorting tools by popularity, merging config objects in a different order, or a serializer that doesn’t keep
                key order all change the bytes without changing the meaning. The cache only sees the bytes (quiz 2).
              </Trap>
              <Trap title="Too short to cache">
                Prefixes below a model-dependent minimum length aren’t cached at all, with no error; usage just shows no
                writes and no reads (quiz 3).
              </Trap>
              <Trap title="Retries pay twice">
                Every retry of a request is billed again, cached or not. See{' '}
                <LessonLink course="conc" slug="retries-backoff">retries and backoff</LessonLink> for retrying without
                multiplying the bill.
              </Trap>
              <Trap title="What the console shows">
                The API in the sample is simulated: it counts a token as four characters of JSON, uses made-up prices
                declared at the top, and caches the exact serialized prefix; the model always answers in 100 tokens.
                The usage fields have the real names. With <Code>@anthropic-ai/sdk</Code> the real call is{' '}
                <Code>
                  client.messages.create(&#123; model: 'claude-opus-5-5', max_tokens: 1024, tools, system: [&#123; type:
                  'text', text: manual, cache_control: &#123; type: 'ephemeral' &#125; &#125;], messages &#125;)
                </Code>
                , and <Code>response.usage</Code> tells you what was written and read.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="A 5-minute cache that each write or read keeps alive for five more minutes. One user sends requests at these minutes. Which are writes and which are reads?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Minute 0 writes. 2 and 4 read, and each read pushes expiry to 9. Minute 11 is past it: write. 13 reads. 30 is long after: write. Traffic that comes in bursts caches well; one request every ten minutes never reads."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? It lists the most-used tools first so the model notices them. What does the cache do over six requests?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. The tools come first in the prefix, and their order changes whenever the counts change, so three of six requests are writes of the whole 20,000-token manual behind them. The model doesn’t need popular tools first; keep the tool list in a fixed order."
              />
              <Quiz
                filename="predict.js"
                question="Two marked prefixes, one of 800 tokens and one of 3,000, each sent twice. What does usage show as [input, write, read]?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The 800-token prefix is below the minimum, so it is never cached: both calls pay full input price, with no error. The 3,000-token one writes, then reads. If you see no cache writes at all, check the length before anything else."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
