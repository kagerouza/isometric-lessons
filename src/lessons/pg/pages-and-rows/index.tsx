import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function PagesAndRowsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="pages-and-rows.sql"
        steps={steps}
        outputTitle="psql"
        legend={[
          { swatch: 'bg-stack', label: 'in this step’s result' },
          { swatch: 'bg-macro', label: 'page, live row version' },
          { swatch: 'bg-micro', label: 'new version, just written' },
          { swatch: 'bg-neutral', label: 'dead version, invisible' },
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
              A table is a <Term>heap</Term>: a file of 8 kB <Term>pages</Term>, with rows placed wherever there is
              room, in no particular order. Each page starts with an array of <Term>line pointers</Term>; a row
              version’s address, its <Term>ctid</Term>, is the page number and the line pointer: <Code>(0,7)</Code>.
              Postgres reads and writes whole pages, so the number of pages a query touches is the cost that
              matters.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Page">
                8 kB, the unit of every read, write and cache entry. A table of 3 pages costs 3 page reads to scan,
                however few rows you want.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Row version">
                an UPDATE writes a complete new version, with a new ctid, and marks the old one as replaced. Postgres
                never edits a row in place.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Dead version">
                stays in its page until VACUUM frees the slot. Queries skip it because it is no longer visible to
                their snapshot.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'A ctid is (page, line pointer): the physical address of one version of a row.',
                'UPDATE writes a new version; the ctid changes even when no visible column moves.',
                'DELETE only marks a version dead; the space is reused after VACUUM, not before.',
                'Never store or cache a ctid: use the primary key to find a row again.',
                'Wider rows mean fewer rows per page, and more pages to read for the same query.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Rows have no order">
                A heap keeps no order. A SELECT without ORDER BY usually returns rows in page order, until an UPDATE
                or VACUUM moves one. Never rely on it.
              </Trap>
              <Trap title="Large values move out of the page">
                A value over about 2 kB is compressed and, if still large, stored in a separate TOAST table. The row
                in the page then holds only a pointer.
              </Trap>
              <Trap title="Updates bloat tables">
                Every UPDATE leaves a dead version behind. A table updated often grows until VACUUM catches up. The
                MVCC lesson shows it.
              </Trap>
              <Trap title="What the console shows">
                psql output from PostgreSQL 18, blank lines between results left out. pageinspect needs a superuser,
                so run it on a local server, not production.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sql"
                question="Row 3 is deleted, then row 21 is inserted. Where does row 21 go?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="DELETE only marks row 3's version dead; its space in page 0 is not reusable until VACUUM. The insert goes to page 2, the last page, which still had room after row 20. (\a and \t make psql print bare values.)"
              />
              <Quiz
                filename="predict.sql"
                question="Would you approve caching each row's ctid to fetch it faster later?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The UPDATE wrote row 5's new version somewhere else, so the cached address (0,5) now points at a dead version that no query can see. Reject it: cache the primary key, which an index finds in a few page reads."
              />
              <Quiz
                filename="predict.sql"
                question="The same 20 rows of 1 kB, with fillfactor = 50. How many pages now?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="fillfactor 50 makes INSERT stop filling a page at half full, keeping the rest for updates of its rows. Only 3 rows of about 1 kB fit in 4 kB, so 20 rows need 7 pages instead of 3."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
