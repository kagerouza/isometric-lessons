import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function PacksAndGcLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="packs-and-gc.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'what this step changes' },
          { swatch: 'bg-macro', label: 'stored in .git' },
          { swatch: 'bg-micro', label: 'a ref keeping an object alive' },
          { swatch: 'bg-webapi', label: 'reachable only through the reflog' },
          { swatch: 'bg-neutral', label: 'empty, or gone' },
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
              New objects are written as <Term>loose objects</Term>: one compressed file each. From time to time{' '}
              <Code>git gc</Code> gathers them into a <Term>pack</Term>, where similar objects are stored as deltas
              against each other. Objects nothing can reach any more go into a <Term>cruft pack</Term> of their own, and
              are deleted once they are older than a grace period. “Reach” is the key word: branches, tags, HEAD, the
              index, stashes and the <Term>reflog</Term> all keep objects alive.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Pack">
                <Code>.pack</Code> holds the objects, <Code>.idx</Code> finds them by id, <Code>.rev</Code> maps a
                position in the pack back to an id. Clones and fetches transfer packs, which is why they are much
                smaller than the sum of every snapshot.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Deltas">
                an implementation detail under the snapshots: a commit still names a full tree, and git rebuilds an
                object from its delta chain when you read it.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Kept alive">
                anything a ref or a reflog entry reaches. Reflog entries for unreachable commits expire after 30 days by
                default, the rest after 90.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Pruned">
                unreachable objects older than the grace period (two weeks by default) are deleted by gc. Younger ones
                wait in a cruft pack, whose <Code>.mtimes</Code> file records each object’s age.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Deleting a file in a new commit doesn’t make the repository smaller. History still has it, and so does every clone.',
                'Unreachable doesn’t mean deleted: gc keeps what the reflog reaches, and packs anything younger than two weeks into a cruft pack.',
                'Don’t run gc --prune=now or reflog expire --expire=now as a cleanup habit. They remove the safety net that recovers lost work.',
                'Large files belong outside history (Git LFS or an artifact store) from the first commit, because removing them later means rewriting history.',
                'git count-objects -vH answers “how big is this repository, and how much is loose?”.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Shrinking a repository means rewriting it">
                To really remove a big file, every commit that contains it has to be rewritten (git filter-repo),
                everyone has to re-clone, and the host has to drop the old objects. It is a project, not a commit.
              </Trap>
              <Trap title="Each clone has its own reflog">
                The reflog lives in your <Code>.git</Code> only. It isn’t pushed, so it can’t rescue a teammate’s lost
                work, and a fresh clone starts with an empty one.
              </Trap>
              <Trap title="gc runs by itself">
                Many commands run <Code>git gc --auto</Code>, which packs when there are enough loose objects. It
                respects the same expiry and grace periods, so it never deletes recent work.
              </Trap>
              <Trap title="What the terminal shows">
                Real git in a fresh folder with a fixed name and clock. Its clock is set in the past, so the checker
                turns off gc’s date-based reflog expiry; that matches a repository whose entries were written just now.
                Git 2.56; pack names are cut to <Code>pack.idx</Code>, <Code>pack.pack</Code> and <Code>pack.rev</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this pull request? It says deleting debug.log shrinks the repository. What does size-pack say before and after?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The first commit still contains debug.log, so its blob stays in the pack; the new commit and tree add a little. The checkout is smaller, the repository isn’t. Shrinking it means rewriting history."
              />
              <Quiz
                filename="predict.sh"
                question="notes.txt was added three times, then committed. After git gc, how many objects are loose and how many packed?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Nothing is left loose. The commit, its tree and the final blob go into the main pack. The two drafts were stored by git add but nothing reaches them, so gc doesn’t delete them yet: it writes them to a second, cruft pack, where they wait out the two-week grace period. 3 + 2 = 5 packed."
              />
              <Quiz
                filename="predict.sh"
                question="One commit is packed by gc, then another commit is made. What does count-objects print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="New objects are always written loose: the second commit, its tree and its blob are 3 loose objects beside the 3 packed ones, until the next gc."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
