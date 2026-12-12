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

export default function OptimisticLockingLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="optimistic-locking.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'statement in flight / the row just written' },
          { swatch: 'bg-macro', label: 'a copy a tab loaded, with its version' },
          { swatch: 'bg-micro', label: 'stored / saved' },
          { swatch: 'bg-webapi', label: 'conflict: the save matched no row' },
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
              <Term>Optimistic locking</Term> takes no lock. Each row carries a version; a reader keeps the version it
              read, and its write says “only if the version is still this one” and bumps it. If someone saved in
              between, the write matches no row and the caller learns about the conflict instead of erasing the other
              change. It suits edits that take human time, where holding a lock is out of the question.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="The version">
                an integer column (or <Code>updated_at</Code>, or a hash of the row) that every write increments. Send
                it to the client with the data and back with the save.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="The conditional write">
                <Code>update … set …, version = version + 1 where id = $1 and version = $2</Code>. The check and the
                write are one statement.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="The conflict">
                <Code>rowCount === 0</Code>. Over HTTP it maps to <Code>409 Conflict</Code> or{' '}
                <Code>412 Precondition Failed</Code> with an <Code>If-Match</Code> ETag. Then reload, merge, retry.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Put the version check in the UPDATE’s WHERE, never in a SELECT before it.',
                'Bump the version in the same UPDATE; a check that never changes the version catches nothing.',
                'Always read rowCount: a conditional update that matched nothing does not throw.',
                'Retry automatically only when the change can be recomputed (a counter, a merge); show people a conflict in their own edits.',
                'Cap retries. When conflicts are frequent, optimistic locking turns into wasted work: lock the row or queue the writes.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The version comes from the wrong place">
                Re-reading the version on the server just before saving checks nothing. The version must be the one the
                user’s edit was based on, sent back by the client.
              </Trap>
              <Trap title="Timestamps that collide">
                <Code>updated_at</Code> with second precision lets two saves in one second look like no change. Use an
                integer version or a timestamp with microseconds set by the database.
              </Trap>
              <Trap title="ORMs do this, if you ask">
                Most ORMs support a version column (<Code>@Version</Code>, <Code>optimisticLock</Code>,{' '}
                <Code>lock_version</Code>) and throw on conflict. Check that the column is configured, not just present.
              </Trap>
              <Trap title="What the console shows">
                The sample runs on PostgreSQL 18. Ana and Ben stand for two browser tabs; the minutes of editing between
                load and save are left out. The pessimistic alternative is{' '}
                <LessonLink course="pg" slug="lost-updates">
                  select … for update
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this save()? Ana and Ben both loaded version 1."
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The WHERE does its job and Ben's update matches nothing, but save() ignores rowCount and reports saved. Ben's change is lost and the UI says it worked. Return a conflict when rowCount is 0."
              />
              <Quiz
                filename="predict.js"
                question="Two calls add one to the stock with a version check and retry on conflict. What is printed?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Both read version 1. a's update matches and moves the row to version 2; b's matches nothing, so b reads again (n 1, version 2) and its second attempt succeeds. Nothing is lost, at the cost of one retry."
              />
              <Quiz
                filename="predict.js"
                question="This save checks the version but never bumps it. What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The version stays 1, so Ben's update still matches and overwrites Ana's title: the lost update is back. The check only works if every write moves the version."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
