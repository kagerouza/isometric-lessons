import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function TokensLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="tokens.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the pair or text in focus' },
          { swatch: 'bg-macro', label: 'text and rules at rest' },
          { swatch: 'bg-micro', label: 'a whole word in one token' },
          { swatch: 'bg-webapi', label: 'a word split into pieces / the cost' },
          { swatch: 'bg-neutral', label: 'done' },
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
              A model never sees your characters or your words. Before anything else, a <Term>tokenizer</Term> cuts the
              text into pieces from a fixed list, and the model reads and writes those pieces, one at a time. The list is
              learned from training text by <Term>byte-pair encoding</Term>: start from single letters (really bytes),
              merge the most common neighbouring pair, repeat. Whatever was common in that text becomes one token;
              everything else is spelled out in smaller pieces.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Common text is cheap">
                Words, spellings and languages that were frequent in the training text map to one token each.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Rare text is expensive">
                Other languages, typos, long numbers, rare names and code identifiers split into many pieces. Azerbaijani
                suffixes (<Code>-im</Code>, <Code>-dır</Code>, <Code>-lar</Code>) make every word a little different, so
                fewer words are whole tokens.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Every limit is in tokens">
                The price, the context window, <Code>max_tokens</Code> for the answer and rate limits per minute all
                count tokens. More tokens per sentence means more cost and less room, on every one of them.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Measure, don’t guess">
                The API reports <Code>usage.input_tokens</Code> and <Code>usage.output_tokens</Code> on every response,
                and a token counting endpoint counts a request before you send it.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Budget and price in tokens, never in characters, words or messages.',
                'Count with the API (the token counting endpoint, or usage on each response), not with a rule of thumb like “4 characters per token”.',
                'Test cost and limits with the languages your users write in, not only English.',
                'Log usage.input_tokens and usage.output_tokens per request so you see cost per feature, not just the monthly bill.',
                'Different models can use different tokenizers: re-count when you switch models.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Characters are not bytes">
                Tokenizers start from UTF-8 bytes. <Code>"ş"</Code> is one character but two bytes, and an emoji is two
                JavaScript characters and four bytes (quiz 3). Text outside basic Latin starts from more pieces before a
                single merge happens.
              </Trap>
              <Trap title="Numbers and ids split badly">
                <Code>1234567</Code>, a UUID or a base64 string is rarely one token. Pasting a big JSON blob full of ids
                into a prompt costs far more than its length suggests.
              </Trap>
              <Trap title="Why the model can’t count letters">
                The model sees <Code>order</Code> as one piece, not five letters. Questions about spelling, letter counts
                or reversing a string are hard for it for exactly this reason: ask code to do them.
              </Trap>
              <Trap title="What the console shows">
                The tokenizer in the sample is a real byte-pair encoding loop, but trained on two sentences, so its counts
                are only illustrative: real tokenizers learn about 100,000 merges from huge mixed text and split far less.
                The shape holds: the same question in Azerbaijani takes more tokens than in English. Get real counts from
                the API, for example <Code>client.messages.countTokens(&#123; model: 'claude-opus-5-5', messages &#125;)</Code>{' '}
                with <Code>@anthropic-ai/sdk</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="A tokenizer has learned these four merge rules, in this order. How does it split order, orders and the typo ordr?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Encoding replays the rules in order. order merges all the way to one token. orders becomes order plus s. The typo never forms the pair d e, so the later rules never apply and it stays in three pieces: a typo costs more tokens than the word."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? It checks the token budget before calling the model with the usual “4 characters per token” estimate. What does it decide for each question?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. The estimate is the same for both, 5, because both questions are about 20 characters long, so both pass. The Azerbaijani one is really 12 tokens, over the limit of 8. A character estimate is roughly right for English and wrong for most other languages. Count with the API, or leave a wide margin."
              />
              <Quiz
                filename="predict.js"
                question="Tokenizers start from UTF-8 bytes. What do length and byte length print for each string?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="ş and ə are two bytes each in UTF-8, so sifariş is 8 bytes and şəkər 8. The emoji is one symbol, two JavaScript characters (a surrogate pair) and four bytes. Text that isn’t plain ASCII starts the merge loop from more pieces."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
