import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function StructuredLogsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="structured-logs.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running now / just written' },
          { swatch: 'bg-macro', label: 'a request, or waiting' },
          { swatch: 'bg-micro', label: 'request store / tagged line' },
          { swatch: 'bg-webapi', label: 'a line nobody can place' },
          { swatch: 'bg-neutral', label: 'plain or filtered out' },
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
              A server handles many requests at once, and every await lets another one run. Their log lines land in
              one stream, interleaved. A plain line like <Code>declined</Code> is a fact with no owner. A{' '}
              <Term>structured log</Term> writes each line as an object, and the field that matters most is a{' '}
              <Term>request id</Term> (also called a correlation id): with it, a log tool can pull one request’s story
              back out of the stream.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="AsyncLocalStorage">
                <Code>als.run(store, fn)</Code> runs <Code>fn</Code> with a store, and every callback, timer and
                await that <Code>fn</Code> starts keeps it. <Code>als.getStore()</Code> returns the store of whoever is
                running now, so the logger finds the id without anyone passing it.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Plain text">
                fine for a script with one thing going on. As soon as work overlaps, you can only guess which line
                belongs to which request.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Fields, not sentences">
                put values in fields (<Code>{'{ user, ms }'}</Code>), not inside the message. Then you can filter on
                them, count them and graph them.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'One JSON object per line, always with a request id, a message and the values that matter.',
                'Set the id once, where the request enters (als.run in the handler or middleware), and let the logger read it.',
                'Never keep the current request in a module variable: the next request overwrites it at the first await.',
                'Keep the message constant ("declined") and put the changing parts in fields, so lines can be grouped.',
                'Pass the incoming id on to services you call (a header such as x-request-id), so one id spans the whole trip.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="JSON.stringify drops Error details">
                <Code>message</Code> and <Code>stack</Code> are not enumerable, so an Error serialises as{' '}
                <Code>{'{}'}</Code>. Copy them into fields yourself, or use a logger that does.
              </Trap>
              <Trap title="Logging secrets">
                A structured logger makes it easy to log a whole object. Request bodies and headers contain passwords,
                tokens and card numbers. Log chosen fields, or redact before writing.
              </Trap>
              <Trap title="Outside a request there is no store">
                Code that runs at startup or from a global timer gets <Code>undefined</Code> from{' '}
                <Code>getStore()</Code>. The sample’s <Code>ctx.id</Code> would throw there; real loggers use{' '}
                <Code>getStore()?.id</Code>.
              </Trap>
              <Trap title="What the console shows">
                The 10 ms and 20 ms timers make the interleaving the same on every run. Under real load the order
                changes from run to run, which is exactly why the id must be in the line. Run with Node 26.15.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this logger? What does it print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="current is one variable for the whole process. r2 overwrites it before r1 resumes, so r1’s end line is labelled r2. Under load this mislabels lines silently. Don’t approve: read the id from AsyncLocalStorage instead."
              />
              <Quiz
                filename="predict.js"
                question="What does getStore() return outside als.run, and inside a timer started within it?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The last line runs outside any store, so it gets undefined. The timer was created inside als.run, so its callback runs later with the same store, even though run has long returned."
              />
              <Quiz
                filename="predict.js"
                question="An error is logged as a field, then just its message. What ends up in the log?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="An Error’s message and stack are own properties, but not enumerable, and JSON.stringify only writes enumerable ones. The first line loses the error entirely. Copy the fields you need, as the second line does."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
