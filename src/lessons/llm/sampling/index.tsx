import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function SamplingLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="sampling.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the draw or setting in focus' },
          { swatch: 'bg-macro', label: 'the prompt and the odds' },
          { swatch: 'bg-micro', label: 'the likeliest word' },
          { swatch: 'bg-webapi', label: 'a less likely word / a 400' },
          { swatch: 'bg-neutral', label: 'next to no chance' },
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
              For each position in the answer, the model produces a score (a <Term>logit</Term>) for every token in its
              vocabulary. <Term>Softmax</Term> turns the scores into probabilities, and a <Term>sampler</Term> draws one
              token from that list with a random number. The token is appended, and the whole thing runs again for the
              next one. <Term>Temperature</Term> divides the scores before softmax: below 1 it sharpens the list toward the
              top choice, above 1 it flattens it. The answer you get is one draw out of many possible ones.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="The model returns odds">
                Not a word: a probability for every possible next token. The same prompt gives the same odds; the draw is
                what varies.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Likely is not certain">
                A 0.67 favourite loses one draw in three. Over a long answer the small chances add up: if every token’s
                top choice has 0.99, the chance that all 200 tokens of an answer take it is about 0.13.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="An unlikely draw looks the same">
                A 0.09 word arrives with no flag on it. Your code cannot tell a rare draw from a common one by looking at
                the text, and every later token builds on it.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Temperature reshapes, it does not fix">
                Low temperature makes the top choice dominate, high temperature spreads the odds. Current Claude models
                (Opus 5.5, Sonnet 5.5…) reject <Code>temperature</Code>, <Code>top_p</Code> and <Code>top_k</Code> with a
                400; sampling still happens on every call.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Next to no chance is not zero">
                At temperature 0.2 the sample prints <Code>late 0.01</Code> and <Code>lost 0.00</Code>. Neither is
                actually zero: 0.00 is rounding.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Expect a different answer from the same prompt, every time. Design the code around that, not around one run you saw.',
                'Don’t send temperature, top_p or top_k to current Claude models: the request fails with a 400. Older models and other providers accept them, but even there temperature 0 is not a promise of identical output.',
                'When the answer must be one of a few values, ask for structured output (a JSON schema or an enum) and validate it in code.',
                'Test properties, not exact strings: “mentions order 42”, “valid JSON”, “category is one of these four”. Score a set of cases (an eval), not one run.',
                'If two places must show the same answer, generate it once and store it. Don’t call the model twice and hope.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The test that passed in the pull request">
                A test that compares the model’s reply with one exact string passes on the run that was copied into it and
                fails some time later, on a commit that changed nothing near it (quiz 2). That is a{' '}
                <LessonLink course="testing" slug="flaky-tests">
                  flaky test
                </LessonLink>{' '}
                by design. Check what must be true of every good answer, the way a{' '}
                <LessonLink course="testing" slug="property-based">
                  property-based test
                </LessonLink>{' '}
                does.
              </Trap>
              <Trap title="“Temperature 0 means deterministic”">
                Even on models that accept it, it means “take the top choice”, and the scores themselves can wobble
                between runs on shared hardware. Code that relies on byte-identical output breaks on a model upgrade at
                the latest.
              </Trap>
              <Trap title="A cache that assumes the answer">
                Caching a reply by its prompt is fine as a cost saving, but it freezes one draw. Code that checks a fresh
                reply against the cached one, or treats a different reply as an error, is betting on output that was never
                fixed.
              </Trap>
              <Trap title="What the console shows">
                The model in the sample is a fixed table of three scores, and the random numbers come from a seeded
                generator, so the output is the same on every run; a real model draws from a list of about 100,000 tokens.
                The softmax, temperature and draw are the real arithmetic. A real call with <Code>@anthropic-ai/sdk</Code>{' '}
                is <Code>client.messages.create(&#123; model: 'claude-opus-5-5', max_tokens: 1024, messages &#125;)</Code>
                , with no temperature: add <Code>temperature: 0</Code> and current models answer with a 400.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The sampler walks the list, subtracting each probability from the random number r until it drops below zero. Which word does each r pick?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="yes covers 0 to 0.5, no 0.5 to 0.8, maybe the rest. 0.5 is not below 0.5, so 0.5 − 0.5 = 0 is not below zero and the walk goes on to no. 0.79 is still inside no; 0.95 lands in maybe."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? It adds a test that checks the bot’s shipping answer. What does CI print over four runs?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. The answer is a draw: two of the three phrasings are correct but fail the exact match, so the test passes, passes, then fails on a commit that changed nothing. Test what every good answer has (mentions order 42 and “today”), or ask for structured output and compare fields."
              />
              <Quiz
                filename="predict.js"
                question="Two options score 1 and 0. What probability does the top one get at each temperature, and is it ever exactly 1?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Dividing by a smaller temperature widens the gap: e/(e+1) is 0.73, e²/(e²+1) is 0.88, and at 0.1 it is 0.99995, which prints as 1.00. It is never exactly 1, so the other option can still be drawn."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
