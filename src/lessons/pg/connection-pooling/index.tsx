import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ConnectionPoolingLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="connection-pooling.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'statement in flight / running' },
          { swatch: 'bg-macro', label: 'checked out by one request' },
          { swatch: 'bg-micro', label: 'committed' },
          { swatch: 'bg-webapi', label: 'waiting / open transaction left in the pool' },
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
              Each PostgreSQL connection is a server process with its own memory, and opening one costs a network
              handshake, authentication and a process fork. A <Term>pool</Term> keeps a few connections open and
              lends one to each query. The pool sees queries, not transactions: <Code>pool.query</Code> borrows a
              connection for one statement and puts it back, whatever state that statement left it in.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="pool.query(sql)">
                borrows any idle connection, runs one statement, returns it. Use it for anything that fits in one
                statement, including a single <Code>UPDATE</Code> or a CTE that writes several tables.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="pool.connect() … release()">
                checks out one client for as long as you hold it. Transactions, session settings and anything that
                spans statements must use it, with <Code>release()</Code> in a <Code>finally</Code>.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Waiting">
                when every connection is busy, queries queue inside your app. A slow query or a leaked client makes
                the queue grow until requests time out, even though the database itself is idle.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Never send BEGIN, COMMIT or ROLLBACK through pool.query: each may run on a different connection, or on one another request is using.',
                'Check out a client with pool.connect() for a transaction, and release it in finally, also when the code throws.',
                'Session state (SET, temp tables, prepared statements, advisory locks) belongs to a connection and outlives your request: reset it, or use SET LOCAL inside a transaction.',
                'Size pools from the database’s limit: max_connections is shared by every app instance, migration job and console session.',
                'Set connectionTimeoutMillis, so a pool that is exhausted fails fast with a clear error instead of hanging.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="It works in tests">
                With one request at a time, three awaited pool.query calls usually get the same connection, so a
                transaction sent that way seems to work. Under real traffic the statements spread over connections.
              </Trap>
              <Trap title="External poolers">
                PgBouncer in transaction mode reassigns the server connection after every transaction. Session
                settings, LISTEN, advisory locks and named prepared statements don’t survive between transactions.
              </Trap>
              <Trap title="Serverless and many instances">
                Ten app instances with a pool of 20 each want 200 connections. Postgres defaults to 100. Put a pooler
                in front or shrink the per-instance pools.
              </Trap>
              <Trap title="What the console shows">
                The sample runs on PostgreSQL 18 with node-postgres 8. Server pids change every run, so it prints only
                how many distinct backends served the queries.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve pay()? The first call fails. What happens to the second?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The throw skips c.release(), so the only connection stays checked out, inside an open transaction, forever. The second pay() waits for a free connection and times out after 200 ms. Don't approve it: wrap the body in try/finally and release in finally, with rollback in catch."
              />
              <Quiz
                filename="predict.js"
                question="Request a runs SET through pool.query. Which of the next two requests see its time zone?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="SET changes the connection, not the query. The connection goes back to the pool with Pacific/Fiji still set, and the next request that borrows it runs in that zone. c got the other connection. Use SET LOCAL inside a checked-out transaction instead."
              />
              <Quiz
                filename="predict.js"
                question="max is 3 and ten queries start at once. What does the pool report, and how many backends serve them?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The pool opens up to max connections and queues the rest: 3 open, 7 waiting. All ten queries then run on those three server processes, one after another on each."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
