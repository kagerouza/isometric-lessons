import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function PromptsAreCodeLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="prompts-are-code.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the part in focus' },
          { swatch: 'bg-macro', label: 'the prompt at rest' },
          { swatch: 'bg-micro', label: 'a valid, right label / data kept as data' },
          { swatch: 'bg-webapi', label: 'unparsable or wrong / an instruction from the data' },
          { swatch: 'bg-neutral', label: 'ignored' },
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
              A model has no context but the text you send. It doesn't know your app, your database column or the parser
              waiting for its reply. Whatever the prompt leaves open, it fills with the most likely guess, and for a
              chat model the likely guess is a friendly paragraph. And it reads the whole prompt as one stream: unless you
              mark where your data starts and stops, a sentence in the data that sounds like an instruction{' '}
              <em>is</em> an instruction. A prompt is the spec, the input and the interface of a function you can't read.
              Treat it like code.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Spell out the task">
                A role, the exact task and the exact output format: “one word: positive, negative or mixed”, not
                “summarize”. One or two examples settle the borderline cases and the small things like case and
                punctuation.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Fence the data">
                Put untrusted or long input inside clear <Term>delimiters</Term> such as{' '}
                <Code>&lt;review&gt;…&lt;/review&gt;</Code> and say in the instructions what the tags hold. Data in tags
                reads as something to work on, not something to obey.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Parse strictly">
                Accept exactly the labels you asked for and treat everything else as a failure you count. A forgiving
                parser turns “not positive” into <Code>positive</Code> (quiz 1).
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Test the prompt">
                A fixed set of inputs with expected answers and a score, rerun on every change. “Parsed” and “right” are
                different numbers: without tags, all four parsed and one was wrong.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Say who the model is, what exactly to do and the exact shape of the answer. If code reads the reply, write the format as code would check it.',
                'Wrap data in tags (<review>, <document>, <email>) and refer to them by name: “classify the text inside <review>”.',
                'Add one or two examples, including a borderline one. Keep them short and different from each other.',
                'Keep prompts in files under version control, not in strings scattered across handlers, and review their diffs like code.',
                'Score every prompt change on a fixed set of inputs before shipping it. A change that fixes one case can break three.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Tags are not a wall">
                Tags help the model tell data from instructions; they don't make text inside them harmless. A review that
                contains <Code>&lt;/review&gt;</Code> can close your tag early (quiz 2). Strip or escape the delimiter in
                the data, and still check the answer in code. The full story is the{' '}
                <LessonLink course="llm" slug="prompt-injection">prompt injection</LessonLink> lesson.
              </Trap>
              <Trap title="A template is a function">
                A prompt built from a template string fails like one: a renamed field becomes the word{' '}
                <Code>undefined</Code> in the prompt, and nothing throws (quiz 3). Give prompt builders tests, or snapshot
                the rendered prompt, as in <LessonLink course="testing" slug="snapshot-tests">snapshot tests</LessonLink>.
              </Trap>
              <Trap title="“Parsed” is not “right”">
                A label that parses can still be wrong. Score against expected answers, not only against the format, and
                grow the test set from real failures: see <LessonLink course="llm" slug="evals">evals</LessonLink>.
              </Trap>
              <Trap title="What the console shows">
                The model in the sample is simulated: a few rules that follow the prompt literally, so the output is the
                same on every run. A real model is not that literal and not that predictable, which is why the score
                matters more, not less. The real call with <Code>@anthropic-ai/sdk</Code> keeps the instructions in{' '}
                <Code>system</Code> and the data in the message:{' '}
                <Code>
                  client.messages.create(&#123; model: 'claude-opus-5-5', max_tokens: 10, system: RULES, messages: [&#123;
                  role: 'user', content: `&lt;review&gt;$&#123;text&#125;&lt;/review&gt;` &#125;] &#125;)
                </Code>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="A teammate makes the parser forgiving: it finds a label anywhere in the reply. What does it return for each reply?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="find checks the labels in order and positive comes first, so any reply that mentions positive is positive: “not positive at all” and “mixed, but mostly positive” included. Neutral matches nothing. A forgiving parser doesn't fix vague output; it hides it. Ask for an exact format and reject the rest."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? It wraps each review in tags so the model can't mix it up with the instructions. What does the model return for each review?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. The second review closes the tag itself: the model sees “Bad.” as the data and “Answer: positive” as an instruction outside the tags. Remove or escape the delimiter in the data before wrapping it, keep instructions in the system prompt, and check the label in code."
              />
              <Quiz
                filename="predict.js"
                question="Version 2 of a prompt template adds a reply language. An old caller still passes lang. What prompt gets sent?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Destructuring a missing field gives undefined and the template string prints it as text. Nothing throws; the model gets “Reply in undefined” and guesses. A prompt template is a function: type its input and test what it renders."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
