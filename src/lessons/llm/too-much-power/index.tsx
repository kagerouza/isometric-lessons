import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function TooMuchPowerLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="too-much-power.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the call or check in focus' },
          { swatch: 'bg-macro', label: 'the task, calls and files at rest' },
          { swatch: 'bg-micro', label: 'allowed, kept, the fix' },
          { swatch: 'bg-webapi', label: 'too broad / deleted by mistake' },
          { swatch: 'bg-neutral', label: 'no check / not run' },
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
              An <Term>agent</Term> is the tool loop with tools that change things. The model picks the tool and writes
              the input; your code runs it. So the model’s worst misunderstanding, or an instruction it read in a web
              page (<LessonLink course="llm" slug="prompt-injection">prompt injection</LessonLink>), turns into whatever
              your tools allow. Don’t ask “will the model get this right?” Ask “what is the worst this tool can do with
              the worst input?” and make that small.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="The model will be wrong sometimes">
                “Old drafts” read as “anything old” is an ordinary mistake. Rarer with a good model and a clear prompt,
                never impossible. Plan for it in code, not in the prompt.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Scope in code">
                A tool checks its own input against a hard limit (a folder, an account, an amount) after resolving it,
                and refuses with a clear tool_result. The model can’t talk its way past an <Code>if</Code>.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Reads run, writes ask">
                Split read-only tools from destructive ones. Reads run freely; deletes, payments and emails wait for a
                person who sees the real arguments.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Plan first">
                A dry run turns destructive calls into a plan. Nothing changes until someone approves the exact items,
                and only those run.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Give an agent the fewest, narrowest tools the task needs: delete_draft(id), not delete_file(path), and never a shell.',
                'Check the input inside the tool, after normalising it (resolve "..", parse ids, look up the owner), against limits the model can’t change.',
                'Mark tools as read-only or destructive; destructive ones need confirmation or a dry-run plan.',
                'Show the person the exact arguments that will run, not the model’s description of them.',
                'Return refusals and “user said no” as tool results, so the model knows what really happened.',
                'Run tools with the user’s permissions, not an admin key; log every destructive call with who approved it.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The summary isn’t the call">
                A confirmation that shows the model’s own summary (“Delete 2 old drafts”) can approve three deletes
                (quiz 1). Build the question from the tool input itself.
              </Trap>
              <Trap title="startsWith is not a scope">
                <Code>'/drafts/../legal/lease.pdf'</Code> starts with <Code>/drafts</Code>, and so does{' '}
                <Code>/drafts-2019/</Code> (quiz 2). Resolve the path first, then compare against the folder with its
                trailing slash: the <LessonLink course="sec" slug="path-traversal">path traversal</LessonLink> lesson
                shows the real fix with <Code>path.resolve</Code>.
              </Trap>
              <Trap title="Approval fatigue">
                If every read asks for confirmation, people click yes without reading. Ask only for what can’t be
                undone, and make those questions short and specific.
              </Trap>
              <Trap title="What the console shows">
                The model is simulated: one rule that reads “old drafts” as “every path containing old”, and the disk is
                an in-memory Set. The person who confirms is a one-line function. With <Code>@anthropic-ai/sdk</Code>{' '}
                each round is <Code>client.messages.create(&#123; model: 'claude-opus-5-5', max_tokens, tools, messages &#125;)</Code>{' '}
                in the loop from <LessonLink course="llm" slug="tool-loop">the tool-calling loop</LessonLink>; the
                scope and the confirmation live in your tool code either way. Who may do what is the same question as in{' '}
                <LessonLink course="sec" slug="broken-authorization">broken authorization</LessonLink>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The agent asks before deleting. The question it shows is the model’s summary. What does the person answer, and how many files are deleted?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The person said no to anything legal, but the summary doesn’t mention the lease, so the answer is yes, and all three paths are deleted. Build the question from call.input.paths, one line per file."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? It scopes delete_file to /drafts. What happens to each path the model sends?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. The check runs on the raw string, before the path is resolved: /drafts/../legal/lease.pdf passes and deletes the lease. /drafts-2019/ passes too, because the prefix has no trailing slash. Resolve first, then require the result to start with /drafts/."
              />
              <Quiz
                filename="predict.js"
                question="In a dry run, delete_file only records the plan. What is on disk after the run, and after a person signs off on the plan?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The dry run deleted nothing: three files, three planned deletes. The person approved only the two .md files, so the contract is the one file left. The model planned; a person decided; code ran exactly the approved items."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
