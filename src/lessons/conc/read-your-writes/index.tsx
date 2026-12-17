import { LessonPlayer } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  LessonLink,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ReadYourWritesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="read-your-writes.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'statement in flight / node that answered' },
          { swatch: 'bg-macro', label: 'log position, the app’s token' },
          { swatch: 'bg-micro', label: 'up to date / the user sees their write' },
          { swatch: 'bg-webapi', label: 'behind / the user sees old data' },
          { swatch: 'bg-neutral', label: 'stale copy, idle' },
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
              A read replica is a copy of the primary database that replays the primary’s write-ahead log. Sending reads
              to it takes load off the primary, but the copy is always a little behind: usually milliseconds, sometimes
              seconds under load. For most readers that is fine. For the user who just saved something it is not: they
              reload and their change is gone. <Term>Read-your-writes</Term> consistency is the promise that a user
              always sees their own writes, even if others see them a moment later.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Log position">
                every write moves the primary’s log forward. In PostgreSQL it is <Code>pg_current_wal_lsn()</Code>; a
                replica reports how far it has replayed with <Code>pg_last_wal_replay_lsn()</Code>.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Token">
                after a write, keep its position (in the session or a cookie). A replica at or past it has the write.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Fallback">
                if the replica is behind the token, read from the primary, or wait briefly for the replica.
              </KeyItem>
            </KeyList>
            <p>
              The sample simulates replication with two tables in one database: <Code>main</Code> plays the primary,{' '}
              <Code>replica</Code> catches up only when <Code>replicate()</Code> copies the row across, and a counter
              stands in for the log position. Inside one primary, a transaction already sees its own writes; see{' '}
              <LessonLink course="pg" slug="isolation-levels">
                isolation levels
              </LessonLink>{' '}
              for what other transactions see.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Assume every replica is behind. Lag is normally small and occasionally large, and the large case is when users notice.',
                'After a user writes, route that user’s reads by the position they wrote, or to the primary for a short window.',
                'Compare positions with >=: a replica that has replayed exactly the token’s position already has the write.',
                'Pin a user to one replica, or carry the highest position they have seen, so time never runs backwards for them.',
                'Everyone else can keep reading replicas: only the writer needs the stronger guarantee.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The write returns, the redirect reads stale">
                Post, redirect, GET is the classic case: the POST hits the primary, the GET that follows a few
                milliseconds later hits a replica. The page shows the old value and the user saves again.
              </Trap>
              <Trap title="Caches are replicas too">
                A cache filled from the old value behaves exactly like a lagging replica. Update or delete the cache
                entry on write, or key it by version.
              </Trap>
              <Trap title="Other users’ writes">
                Read-your-writes covers one user. If user B must see what user A just wrote (a chat reply, a payment),
                that read needs the primary or a shared position, not B’s own token.
              </Trap>
              <Trap title="What the console shows">
                Real PostgreSQL 18 with node-postgres in a fresh database, but replication is simulated: two tables and
                a counter. Runs with Node 26.15 and prints the same output every time.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this? A user adds a comment to a post that has two. What do they see?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The insert goes to the primary, but the count that follows is read from the replica, which has not copied it yet. The user sees 2 and thinks their comment was lost; only later does the replica show 3. Read the count from the primary after a write, or return the new comment from the insert itself."
              />
              <Quiz
                filename="predict.js"
                question="The user wrote at position 5 and the replica catches up from 4 to 7. Where does each read go?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The check uses > instead of >=. At 4 the replica is behind, so the primary is right. At 5 it already has the write, but 5 > 5 is false, so the read goes to the primary anyway. It is safe, just wasteful: with >= the replica would answer from 5 on."
              />
              <Quiz
                filename="predict.js"
                question="Two replicas, one behind the other, and a round-robin balancer. What does a user see over four reads?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Each replica is consistent on its own, but alternating between them makes the name flip back and forth: the user sees time run backwards. Pin a user to one replica, or carry the highest position they have seen and skip replicas behind it (monotonic reads)."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
