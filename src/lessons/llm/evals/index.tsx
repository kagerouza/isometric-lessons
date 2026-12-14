import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function EvalsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="evals.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the case or line in focus' },
          { swatch: 'bg-macro', label: 'the prompt and answers at rest' },
          { swatch: 'bg-micro', label: 'a case that passed' },
          { swatch: 'bg-webapi', label: 'a failed case / the line that broke it' },
          { swatch: 'bg-neutral', label: 'not run yet' },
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
              A prompt is code whose behaviour you can’t read off the page. A change aimed at one input touches every
              input, and you only see how by running them. An <Term>eval</Term> is a test suite for that: a fixed set of
              real inputs, each with what a good answer looks like, a grader that decides pass or fail, and a runner that
              prints a score you compare between versions. It is the same discipline as a{' '}
              <LessonLink course="testing" slug="regression-first">regression test</LessonLink>, adapted to code
              whose output varies.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="The eval set">
                Real inputs with agreed answers: common cases, edge cases, and every failure a user reported. Small is
                fine to start; tens of cases catch a lot.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="The grader">
                Exact match for labels and structured fields. A check function for free text (mentions the order id,
                stays under 80 words, valid JSON). An <Term>LLM-as-judge</Term> only for what code can’t check.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="The regression">
                A case that passed before and fails now. The score is the headline, but the list of what changed is
                what you read: v2 fixed one case and broke two.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="The habit">
                Run it on every prompt change, every model upgrade and every change to the code around the call, before
                shipping, like CI.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Before changing a prompt, add the failing case to the eval set, then make the change and run everything.',
                'Compare against the current version, case by case, not against a feeling. A lower score blocks the change.',
                'Grade with code wherever you can: exact labels, parsed JSON, a check function for the fact that matters.',
                'Keep every real failure as a case. The set should grow from production, not from imagination.',
                'Run each case several times on a sampled model and look at pass rates, not single runs.',
                'Re-run the evals when the model changes, even if the prompt didn’t.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The judge needs its own eval">
                An LLM judge is another model call with its own biases: it can prefer long, confident or polite answers
                over correct ones (quiz 2). Check it against a few dozen answers a person graded, give it the reference
                answer and a narrow question (“does the reply state 30 days?”), and keep code checks for anything code can
                check.
              </Trap>
              <Trap title="An eval that can’t fail">
                Graders that normalise too much, check functions that only look for “#”, or a set where every case is easy
                all score 100% forever. Add a case you know is wrong and see it go red, as in{' '}
                <LessonLink course="testing" slug="tests-that-cannot-fail">tests that cannot fail</LessonLink>.
              </Trap>
              <Trap title="Overfitting the set">
                Tuning the prompt until these eight pass can teach it these eight. Keep some cases you don’t look at while
                tuning, and keep adding new real ones.
              </Trap>
              <Trap title="What the console shows">
                The model is simulated: it reads the prompt’s rules top to bottom and takes the first match, so the effect of
                a line at the top is easy to see. Real models are less predictable, which is why the eval exists. The
                set, grader and runner are real code; with <Code>@anthropic-ai/sdk</Code> the runner would call{' '}
                <Code>
                  client.messages.create(&#123; model: 'claude-opus-5-5', max_tokens: 200, system: prompt, messages: [&#123;
                  role: 'user', content: ticket &#125;] &#125;)
                </Code>{' '}
                per case and grade the text it returns.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Two graders for the same three answers: exact match and a normalised match. What does each print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Billing. is the right label with a capital and a full stop, so exact match fails it and the normalised grader passes it. refund is wrong either way. Normalise formatting you don’t care about, or ask for structured output; don’t normalise so much that wrong answers pass."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? It grades free-text replies with an LLM judge. The policy is 30 days. What does the judge say about each reply?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. The judge passes the wrong reply (365 days) because it sounds friendly, and fails the correct, plain one. A judge is a model with its own failures: test it on answers a person graded, give it the reference answer, and check facts like “30 days” with code where you can."
              />
              <Quiz
                filename="predict.js"
                question="The model is sampled and gets this ticket right about 60% of the time. What does one run say, and what do twenty runs say?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="One run happened to pass, which says almost nothing. Twenty runs pass 12 times: about the 60% the fake model was built with. With a sampled model, run each case several times and compare pass rates between versions."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
