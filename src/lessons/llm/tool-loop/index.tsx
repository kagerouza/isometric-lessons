import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ToolLoopLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="tool-loop.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the call or tool in focus' },
          { swatch: 'bg-macro', label: 'history kept and resent' },
          { swatch: 'bg-micro', label: 'a result or answer that came back' },
          { swatch: 'bg-webapi', label: 'a repeated call or a tool error' },
          { swatch: 'bg-neutral', label: 'idle' },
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
              A model can only produce text. When you give it tools, “calling a tool” means it writes a{' '}
              <Term>tool_use</Term> block, a name and some JSON input, and stops with <Code>stop_reason: 'tool_use'</Code>.
              Your code reads that block, runs the function, and sends the output back as a <Term>tool_result</Term> in
              the next user message. Then you call the model again with the whole history. That is the{' '}
              <Term>tool loop</Term>: call, run what it asked for, append, call again, until{' '}
              <Code>stop_reason</Code> is something else.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="The model asks, you run">
                A tool_use block is a request. Nothing happens until your code looks the name up and runs it, with your
                permissions. That is where validation, limits and logging go.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="The history is the memory">
                The API is stateless. Each round you append the assistant turn exactly as it came and a user message with
                one tool_result per tool_use, matched by <Code>tool_use_id</Code>, then resend all of it.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="end_turn ends the loop">
                The loop runs while <Code>stop_reason</Code> is <Code>tool_use</Code>. Anything else (<Code>end_turn</Code>,{' '}
                <Code>max_tokens</Code>, <Code>refusal</Code>) leaves it, and you handle each one on purpose.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Errors are results too">
                A tool that throws, or a name you don’t have, goes back as a tool_result with <Code>is_error: true</Code>.
                The model can fix its input or explain; your request doesn’t crash.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Loop while stop_reason is "tool_use"; handle every other stop_reason explicitly.',
                'Append the assistant content unchanged, then one user message with a tool_result for every tool_use in it, each with the matching tool_use_id.',
                'Find tool_use blocks by type, never by position: replies often start with a text block, and one turn can ask for several tools.',
                'Catch tool errors and unknown tool names and return them with is_error: true instead of throwing.',
                'Cap the loop: a maximum number of turns, and a token or cost budget per task.',
                'Validate tool input in code before running it, even with a schema: the model chose those values.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Half a round is an error">
                In the sample, forgetting the round means sending neither half, so the model just asks again. With the
                real API, appending the tool_use without its tool_result (or a tool_result whose id matches nothing) is
                rejected with a 400. Push both, together, every round.
              </Trap>
              <Trap title="content[0] is not the tool call">
                A reply like “Let me check both.” plus two tool_use blocks is normal (quiz 1). Code that reads{' '}
                <Code>content[0].name</Code> gets <Code>undefined</Code>; code that answers only the first tool_use leaves
                the second without a result.
              </Trap>
              <Trap title="The cost grows every round">
                Each call resends the whole history, so a five-round task pays for the first message five times (quiz 3).
                Keep tool results short: return the fields the model needs, not the whole database row.
              </Trap>
              <Trap title="What the console shows">
                The model in the sample is simulated: a few rules that ask for each tool whose result isn’t in the
                history yet, then answer. The loop around it is the real shape. With <Code>@anthropic-ai/sdk</Code> one
                round is{' '}
                <Code>
                  const r = await client.messages.create(&#123; model: 'claude-opus-5-5', max_tokens: 1024, tools,
                  messages &#125;)
                </Code>
                , where each tool is <Code>&#123; name, description, input_schema &#125;</Code>. Tools that touch money,
                email or files need more than a loop: see <LessonLink course="llm" slug="too-much-power">Agents with too much power</LessonLink>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="A real reply often has a text block first and can ask for two tools at once. What do these two lines print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="content[0] is the text block, so its name is undefined. Filtering by type finds both tool_use blocks, and both results go back in one user message, each with its own tool_use_id."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this agent loop? The model sends the order id as a string on its first try. What does the user get?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. The tool throws on the string id, nothing catches it inside the loop, and the whole request fails. Wrapped in try/catch and returned as a tool_result with is_error: true, the error would reach the model, which can retry with a number. Unknown tool names need the same treatment."
              />
              <Quiz
                filename="predict.js"
                question="The fake model needs three tools, one per turn, then answers. How many calls, and how many messages are sent in total?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Four calls: three tool rounds and the answer. The history grows by two messages per round, and every call resends all of it: 1 + 3 + 5 + 7 = 16. Input tokens grow the same way, which is why long agent runs get expensive."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
