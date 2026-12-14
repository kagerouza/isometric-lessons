import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function StructuredOutputLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="structured-output.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the reply or check in focus' },
          { swatch: 'bg-macro', label: 'replies and checks at rest' },
          { swatch: 'bg-micro', label: 'passed, repaired or retried clean' },
          { swatch: 'bg-webapi', label: 'invalid, wrong or thrown' },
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
              A model's reply is a string written one token at a time by something that is very good at looking right.
              Asked for JSON, it usually returns JSON. Sometimes it adds a friendly sentence, wraps the object in a
              Markdown fence, leaves a field out, writes a number as a string, invents a fourth enum value, or runs out
              of <Code>max_tokens</Code> halfway through. Treat the reply like any input from outside your system: it is{' '}
              <Term>untrusted</Term> until your code has checked it.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Naive use fails quietly">
                <Code>JSON.parse(text).total</Code> throws on prose and on cut-off JSON, and that is the good case.
                Worse: <Code>42 + "42"</Code> is <Code>"4242"</Code>, a missing field is <Code>undefined</Code>, and
                nothing throws.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Check in order">
                Why it stopped (<Code>stop_reason</Code>), then find the JSON, parse it, then check every field: present,
                the right type, inside the range, one of the allowed values.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Repair the obvious, reject the rest">
                Stripping a fence or turning <Code>"42"</Code> into <Code>42</Code> has one reading. A missing total has
                none: reject it and retry once, sending the error back so the model knows what to fix.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Schemas constrain shape, not truth">
                Structured outputs make the API return JSON that matches your schema. Whether the total adds up or the
                product id exists is still your code's job.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Check stop_reason before reading the text. max_tokens means the JSON is cut off: raise the limit or shrink the task, don\'t repair it.',
                'Parse, then validate every field you use: required keys, types, ranges, enum values. A schema library (Zod, Ajv) or twenty lines of checks, but always something.',
                'Repair only what has a single reading (a fence, digits in a string). Never fill in a missing value.',
                'Retry once with the validation error in the message. Not in a loop: log and surface what still fails.',
                'Use structured outputs where the API offers them, and keep the business-rule checks anyway: totals, ids, dates, permissions.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="* hides what + exposes">
                <Code>"42" * 2</Code> is <Code>84</Code>, so a multiplication looks fine with a string; <Code>+</Code>{' '}
                joins text instead. <Code>null * 3</Code> is <Code>0</Code>. Arithmetic coerces silently: check{' '}
                <Code>typeof</Code> before you compute (quiz 1).
              </Trap>
              <Trap title="Valid schema, wrong answer">
                With <Code>output_config: &#123; format: &#123; type: 'json_schema', schema &#125; &#125;</Code> the reply
                always has the right shape. The items can still add up to 40 under a total of 50, and a sku can still be
                one your catalog never had (quiz 2). Strict tool inputs (<Code>strict: true</Code> on a tool) are the
                same: shape guaranteed, meaning not.
              </Trap>
              <Trap title="Repairs are guesses too">
                “From the first <Code>&#123;</Code> to the last <Code>&#125;</Code>” fails on a reply with two objects,
                and on a reply with none (quiz 3). When a repair fails, reject and retry; don't stack more heuristics. The
                same validation is the input check from <LessonLink course="sec" slug="xss">XSS</LessonLink>: text from
                outside is data until checked.
              </Trap>
              <Trap title="What the console shows">
                The model in the sample is simulated: a table of six canned replies and a clean answer on retry, so the
                output is the same on every run. The real call with <Code>@anthropic-ai/sdk</Code> is{' '}
                <Code>
                  client.messages.create(&#123; model: 'claude-opus-5-5', max_tokens: 1024, messages, output_config:
                  &#123; format: &#123; type: 'json_schema', schema &#125; &#125; &#125;)
                </Code>
                ; read <Code>msg.stop_reason</Code>, then parse <Code>msg.content[0].text</Code> and run the same checks.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The same field comes back in four shapes. What do qty * 3 and qty + 1 print for each?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="* converts both sides to numbers: 2 and the string 2 both give 6, null becomes 0. + joins text when either side is a string, so the string 2 plus 1 is 21. A missing qty is undefined, and undefined in arithmetic is NaN. Only the first line is what you meant; check typeof before computing."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? Structured outputs are on, so every reply matches the schema, and the PR deletes the other checks. What do the three checks print for each reply?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. Every reply passes the schema check. The second one's items add up to 40, not 50, and the third orders sku Z9, which isn't in the catalog. A schema guarantees shape and types; whether the numbers agree and the ids exist is a business rule your code still checks."
              />
              <Quiz
                filename="predict.js"
                question="A repair keeps the text from the first { to the last } and parses it. What does each reply give?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The first reply works: the prose around the object is dropped. The second has two objects, so the slice runs from the first object to the end of the second, with text between them, and that isn't JSON. The third has no braces: extract returns undefined and JSON.parse(undefined) throws. Repairs are heuristics; when one fails, reject and retry."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
