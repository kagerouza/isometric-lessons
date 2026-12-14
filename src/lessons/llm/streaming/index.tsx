import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function StreamingLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="streaming.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the chunk or stream in focus' },
          { swatch: 'bg-macro', label: 'requests and chunks at rest' },
          { swatch: 'bg-micro', label: 'rendered, parsed or decoded' },
          { swatch: 'bg-webapi', label: 'thrown or garbled' },
          { swatch: 'bg-neutral', label: 'an earlier result' },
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
              A model writes its answer one token at a time, and a streaming request hands you the pieces as they are
              written instead of all at once at the end. The total time doesn't change; what changes is when the user
              first sees something. The price is that your handler now works on <Term>partial</Term> data: half a
              sentence, half a JSON object, and on the raw wire even half a letter. Every chunk is a fragment of
              something that isn't finished yet.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Time to first chunk">
                Streaming puts text on the screen after the first chunk (400 ms in the sample) instead of after the whole
                answer (1000 ms). For chat, that is the difference between “working” and “frozen”.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Text: append and render">
                Text is safe to show as it arrives: append each delta to one string and re-render it. A chunk can end in
                the middle of a word, so anything that looks for words waits for the full text.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="JSON: never parse a fragment">
                Half an object either throws or, worse, parses into something smaller than what the model meant (quiz 2).
                Buffer, and parse when the block is complete.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Bytes: decode with state">
                A multi-byte letter can be cut between two chunks. A decoder that keeps the unfinished bytes (<Code>TextDecoder</Code> with <Code>stream: true</Code>) puts it back together.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Stream anything a person waits for. Measure time to first chunk as well as total time.',
                'Append text deltas to one buffer and render that; don\'t run word-level logic (filters, highlights, counts) per chunk.',
                'Never JSON.parse a fragment or act on a tool input before its block is complete. Use the final message for decisions.',
                'If you read the raw bytes yourself, decode with one TextDecoder and stream: true, and call decode() once at the end.',
                'Check stop_reason on the final message: a stream can end at max_tokens with the JSON unfinished.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Chunk boundaries are not word boundaries">
                “Your ref” and “und is on its way” are two chunks and one word. A per-chunk search misses it (quiz 1). Run
                such checks on the accumulated text, or on the final message.
              </Trap>
              <Trap title="Partial tool input">
                Tool calls stream too: the input arrives as <Code>input_json_delta</Code> events carrying{' '}
                <Code>partial_json</Code> fragments. “Repairing” a fragment so it parses early can turn an amount of 100
                into 1 (quiz 2). The SDK gathers the fragments for you; run the tool from the final{' '}
                <Code>tool_use</Code> block.
              </Trap>
              <Trap title="Streams fail halfway">
                A stream can stop mid-answer: a dropped connection, a timeout, an error event. Show what arrived, mark it as
                incomplete, and retry the request rather than gluing two partial answers together. See{' '}
                <LessonLink course="conc" slug="timeouts">timeouts</LessonLink>.
              </Trap>
              <Trap title="What the console shows">
                The model in the sample is simulated: an async generator over canned chunks with a fake clock, so the
                timings are illustrative and identical on every run. The real stream with <Code>@anthropic-ai/sdk</Code>:{' '}
                <Code>
                  const stream = client.messages.stream(&#123; model: 'claude-opus-5-5', max_tokens: 1024, messages
                  &#125;)
                </Code>
                , then <Code>stream.on('text', (delta) =&gt; render(delta))</Code>, and{' '}
                <Code>const msg = await stream.finalMessage()</Code> for the whole message, its <Code>stop_reason</Code>{' '}
                and complete tool inputs.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="A filter counts how often the reply mentions “refund”, once per chunk and once on the whole text. What does it print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The first “refund” is split across two chunks, “Your ref” and “und is on its way.”, so the per-chunk count only finds the second one. The joined text has both. Anything that looks for words or patterns must run on the accumulated text."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? To start a transfer sooner, it closes the partial tool input with a } and acts as soon as it parses. What does it print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. After the second fragment the buffer ends in amount: 1, and with a } added that is valid JSON, so it transfers 1 instead of 100. A fragment that parses is still a fragment. Wait for the block to finish (content_block_stop, or the final message) before acting on tool input."
              />
              <Quiz
                filename="predict.js"
                question="şəkər is 5 letters and 8 bytes, sent 3 bytes per chunk. How many chunks, how long is each decoded string, and is the TextDecoder version right?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="8 bytes in chunks of 3 is 3 chunks. Decoding each chunk alone turns every half letter into a replacement character: 7 characters of garbage. The streaming decoder holds the first byte of ə until the next chunk completes it, so it builds exactly şəkər, 5 characters."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
