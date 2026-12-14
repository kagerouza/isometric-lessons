import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ContextWindowLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="context-window.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the message or call in focus' },
          { swatch: 'bg-macro', label: 'history and window at rest' },
          { swatch: 'bg-micro', label: 'pinned system prompt / right answer' },
          { swatch: 'bg-webapi', label: 'dropped turn, wrong answer, cost' },
          { swatch: 'bg-neutral', label: 'outside the window' },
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
              The Messages API is <Term>stateless</Term>. A model call is a function of one request: the system prompt,
              the messages, the tool definitions. Nothing from the previous call is kept on the model’s side. A chat
              “remembers” only because your code keeps a <Code>history</Code> array and sends all of it again, every
              turn. The <Term>context window</Term> is the most that one request (plus the answer) can hold, counted in{' '}
              <LessonLink course="llm" slug="tokens">
                tokens
              </LessonLink>
              . When the history outgrows it, your code has to leave something out, and whatever it leaves out, the model
              has never heard of.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="History lives in your code">
                The array on your server is the only memory there is. The model sees what you put in this request, in
                this order, and nothing else.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Every call is the first call">
                Turn 10 sends turns 1 to 9 again. The model reads all of them from scratch, and the request grows by every
                message and every reply.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="You pay for the past, every turn">
                Input tokens per call grow with the conversation, so the total cost of a chat grows faster than its
                length: twice the turns is about four times the input. Something has to go when it no longer fits.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Pin what must survive">
                Instructions and facts that matter for the whole conversation (the language, the user’s order id) belong
                in the <Code>system</Code> prompt, which you send on every call and never trim.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Outside the window is gone">
                A message still in your array but not in the request does not exist for the model. It gets no warning
                that something was cut; it answers with what it has.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Treat every call as the model’s first: the request must carry everything it needs.',
                'Put durable instructions and facts in the system prompt, not in the first user message where a trim can reach them.',
                'Trim on purpose: keep the system prompt and the latest turns whole, summarise or drop the middle, and drop whole turns (never a tool_use without its tool_result).',
                'Log usage.input_tokens per call. A chat whose input climbs turn after turn is a cost you can see before the bill.',
                'Count before you send (the token counting endpoint) and leave room for the answer: max_tokens comes out of the same window.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="“Keep the last N messages”">
                It is the easiest trim and it cuts from the front, where the setup lives: the instruction, the user’s
                name, the document they pasted. Quiz 2 is this bug. It can also leave an assistant message first, or a
                tool result whose request was cut away.
              </Trap>
              <Trap title="A huge window is not a free pass">
                Current models take 1M tokens, older ones 200K. Filling it still costs money and time on every call, and a
                detail buried among thousands of lines is easier for the model to miss than the same detail stated once
                at the top.
              </Trap>
              <Trap title="Tool results and documents fill it too">
                A tool that returns a 40 KB JSON blob adds it to every later call in that conversation. Trim tool output
                to the fields the model needs before you put it in the history.
              </Trap>
              <Trap title="What the console shows">
                The model in the sample is simulated (a few rules, so the output is the same on every run), and words
                stand in for tokens, so the counts are only illustrative. The shape is the real API’s: with{' '}
                <Code>@anthropic-ai/sdk</Code> the call is{' '}
                <Code>
                  client.messages.create(&#123; model: 'claude-opus-5-5', max_tokens: 1024, system, messages &#125;)
                </Code>
                , where <Code>system</Code> is pinned and <Code>messages</Code> is the history you chose to send. Real
                counts come back in <Code>usage.input_tokens</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The same fake model gets three calls. What does each print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Each call is a fresh start. The second call only contains “Who am I?”, so the name was never sent. The third call resends the introduction with the question, and only then can the model use it."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? To keep long chats cheap, it sends only the last 4 messages. What does the bot answer on each turn?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. On the third turn the history is six messages, and the last four no longer include “Always answer in Azerbaijani.”, so the reply switches to English with no error anywhere. Move the instruction into the system prompt and trim only the messages."
              />
              <Quiz
                filename="predict.js"
                question="Each turn adds 50 tokens from the user and 50 from the model, and each call resends the whole history. What are the history size and the total input paid after 5 and after 10 turns?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The history grows linearly, 100 per turn. The input paid is the sum of every call’s history, 50 + 150 + 250 + …, so twice the turns costs four times as much: 1250 after 5 turns, 5000 after 10."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
