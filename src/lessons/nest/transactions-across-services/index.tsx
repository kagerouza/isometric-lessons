import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function TransactionsAcrossServicesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="transactions-across-services.ts"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'at rest, inside an open transaction' },
          { swatch: 'bg-micro', label: 'committed, undone, the fix' },
          { swatch: 'bg-webapi', label: 'failed, or kept when it shouldn’t be' },
          { swatch: 'bg-neutral', label: 'empty, released' },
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
              A <Term>transaction</Term> belongs to one database connection. Services in a Nest app usually inject a
              shared <Term>pool</Term>, and <Code>pool.query</Code> runs each statement on whichever connection is free,
              committing it straight away. So two services that each write through the pool are two separate units of
              work, however carefully the caller orders them. To make them one, the caller takes a single client, sends{' '}
              <Code>begin</Code>, and every write must go through that client until <Code>commit</Code> or{' '}
              <Code>rollback</Code>.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Pool queries commit alone">
                each <Code>pool.query</Code> is its own transaction. An error in the second service can’t undo the
                first.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="A transaction is a client">
                <Code>begin</Code> on client c only covers statements sent on c. A statement sent through the pool in
                the middle of it is outside.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Pass the client down">
                the services take the client (or read it from context) instead of reaching for the pool, so the caller
                decides what one unit of work is.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Release it">
                a checked-out client goes back with <Code>release()</Code> in a <Code>finally</Code>. A missing release
                leaks a connection on every error until the pool is empty.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Decide where a unit of work starts and ends (usually the use case: buy, transfer, sign up) and open the transaction there, not inside each repository.',
                'Every write in that unit must use the transaction’s client. Pass it as a parameter or keep it in AsyncLocalStorage; never let a service fall back to the pool silently.',
                'Wrap begin/commit in try/catch/finally: rollback on error, release always. Better still, write it once as a helper that takes a callback.',
                'Keep transactions short. Don’t call slow external APIs inside one: the connection, and its locks, are held the whole time.',
                'Reads through the pool during the transaction don’t see its uncommitted writes. If a step needs to read what an earlier step wrote, it must use the same client.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="ORMs have the same rule">
                TypeORM’s <Code>dataSource.transaction(manager =&gt; …)</Code>, Prisma’s{' '}
                <Code>$transaction(tx =&gt; …)</Code> and MikroORM’s <Code>em.transactional</Code> all hand you a
                transaction-bound object. A repository injected the usual way still uses the global connection unless
                you route it through that object.
              </Trap>
              <Trap title="Context instead of parameters">
                Passing the client through every method gets noisy. Libraries such as{' '}
                <Code>@nestjs-cls/transactional</Code> keep the active transaction in AsyncLocalStorage (see{' '}
                <LessonLink course="nest" slug="request-context">request context</LessonLink>) and give services a
                client that joins it automatically.
              </Trap>
              <Trap title="Across services, not across systems">
                This only covers one database. An email, a payment API or a message to another service can’t be rolled
                back with it. Write an outbox row in the same transaction and send it afterwards. The{' '}
                <LessonLink course="pg" slug="lost-updates">PostgreSQL course</LessonLink> covers what the database
                itself guarantees.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real NestJS 12 against a fresh PostgreSQL 18 database. The check constraint makes
                the stock step fail on purpose. <Code>@ts-expect-error</Code> on the first line covers the missing{' '}
                <Code>@types/pg</Code> package in this checker; a real project installs it. The quizzes leave out the Nest
                imports and <Code>opts</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.ts"
                question="Would you approve this pull request? The stock update fails. How many orders are left?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. begin and rollback are sent on client c, but both writes go through pool.query, which runs them on other connections and commits each one. The rollback undoes nothing. Every statement inside the try must use c."
              />
              <Quiz
                filename="predict.ts"
                question="The pool allows one connection. What happens to the second query?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="report() checked out the only connection and never released it, so the next query waits for a free one and gives up after 200 ms. With the default pool of 10 it takes ten such errors, then every request in the app hangs."
              />
              <Quiz
                filename="predict.ts"
                question="An insert inside an open transaction. What do the client and the pool each count, and what after commit?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The client sees its own uncommitted insert: 1. The pool query runs on another connection, which can’t see uncommitted rows: 0. After commit everyone sees it: 1."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
