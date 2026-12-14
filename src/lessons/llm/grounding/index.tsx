import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function GroundingLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="grounding.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the part in focus' },
          { swatch: 'bg-macro', label: 'the prompt and the source' },
          { swatch: 'bg-micro', label: 'grounded, checked, the fix' },
          { swatch: 'bg-webapi', label: 'made up / flagged' },
          { swatch: 'bg-neutral', label: 'not used this call' },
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
              A model does not look anything up. It writes the most plausible continuation of the prompt, token by token,
              and “plausible” means “shaped like the text it was trained on”. Ask about your internal refund policy, a
              function in a library it never saw, or last week’s release, and it writes what such an answer usually looks
              like, in the same confident voice it uses for facts. That is a <Term>hallucination</Term>, and the response
              has no field that says so. <Term>Grounding</Term> is the fix in three parts: put the source in the prompt,
              give the model an exact way to say the source doesn’t cover it, and check the answer against the source in
              code.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Fluent is the default">
                With nothing to go on, the model still answers, and specific details (30 days, a method name, a version
                number) make a guess look more credible, not less.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="The source must be in this call">
                The model only knows your policy if the text of the policy is in the request. Delimit it (
                <Code>&lt;doc&gt;…&lt;/doc&gt;</Code>) and say the answer must come from it.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="A gap in the source is filled, not reported">
                Sending a document does not stop invention. A question the document doesn’t cover gets the same
                plausible template unless the prompt says what to do instead.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="A way out, and a check">
                An exact phrase such as <Code>I don't know</Code> (or a structured field) gives code something to test.
                Checking that numbers, quotes and ids in the answer appear in the source catches what slipped through.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="No built-in “unsure”">
                The API returns text and a <Code>stop_reason</Code>, not a confidence score. Hedging words in the answer
                are not a reliable signal either (quiz 2).
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Put the source text in the prompt, clearly delimited, and tell the model to answer only from it.',
                'Give it an exact way out (“answer exactly: I don’t know”) or, better, a structured field such as { "answered": false }, and route that to a person.',
                'If retrieval found nothing, don’t call the model with an empty document: answer “I don’t know” in code.',
                'Check in code what you can: every number, quote, id, URL or function name in the answer should appear in the source.',
                'Ask for the sentence it used and verify that sentence exists verbatim. Keep questions the source can’t answer in your evals.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Functions that don’t exist">
                Asked how to do something with a library, a model can name a method or an option that sounds exactly
                right and isn’t there, or a package name nobody published (or someone did, on purpose). Run the code,
                type-check it, and check the package before you install it.
              </Trap>
              <Trap title="Looking for “I’m not sure”">
                Code that searches the answer for hedging words to decide whether to trust it waits for a signal the model
                doesn’t send. A confident tone is the default for right and wrong answers alike.
              </Trap>
              <Trap title="“Exactly” is close, not exact">
                Told to answer exactly <Code>I don't know</Code>, a model may add a full stop, use a curly apostrophe or
                rephrase it (quiz 3). Normalise before comparing, or ask for a boolean field and{' '}
                <LessonLink course="llm" slug="sampling">
                  design for variation
                </LessonLink>
                .
              </Trap>
              <Trap title="What the console shows">
                The model in the sample is simulated (a few rules: quote a matching sentence, obey the rule, else fill a
                template), so the output is the same on every run. The prompt building and the grounding check are real.
                A real call with <Code>@anthropic-ai/sdk</Code> puts the rule and the delimited source in the system
                prompt:{' '}
                <Code>
                  client.messages.create(&#123; model: 'claude-opus-5-5', max_tokens: 1024, system: RULE + docBlock,
                  messages &#125;)
                </Code>
                , and the question goes in <Code>messages</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The grounding check runs on four answers to a question about the Pro plan. What does it report for each?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="It compares numbers only. 20 and 3 are in the source; 25 and 30 are not and get flagged. The last answer invents free phone support but has no numbers, so it passes: the check catches one kind of invention, not all of them."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? It answers support questions from the docs and hands off to a person when the model is unsure. What does each question get?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. There is no refund doc, so the model gets an empty <doc> and answers anyway, in the same confident tone, with an invented 5 days. It never says “unsure”, so the hand-off never happens. When retrieval finds nothing, hand off in code; and give the model an exact way out for gaps in the docs it does get."
              />
              <Quiz
                filename="predict.js"
                question="The prompt asked for exactly “I don’t know”. These are four replies seen in production. What do the strict and the tidied comparison print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Only the first reply is byte-identical. Tidying (straight apostrophe, no trailing full stop) rescues the next two. The last one means the same thing and fails both, which is why a structured field like { answered: false } is more reliable than a magic phrase."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
