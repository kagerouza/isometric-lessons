import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ReviewingHistoryLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="reviewing-history.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'just made or moved' },
          { swatch: 'bg-macro', label: 'a commit on that version' },
          { swatch: 'bg-micro', label: 'a ref / a commit that is the same' },
          { swatch: 'bg-webapi', label: 'a change the review didn’t see' },
          { swatch: 'bg-neutral', label: 'unpaired: looks removed or added' },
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
              A review approves a set of commits. When the branch is rewritten (rebased, squashed, amended) and
              force-pushed, every commit gets a new id, and the pull request page shows only the final diff against
              main, which may be large. What you need is the difference between <em>what you reviewed</em> and{' '}
              <em>what is there now</em>. <Code>git range-diff</Code> gives exactly that: it pairs the old commits with
              the new ones by their patches and shows a <Term>diff of the diffs</Term>.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="= same">
                the pair’s patches are identical. New ids, same change: nothing to re-read.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="! changed">
                the patch was altered. Below it, lines starting <Code>-+</Code> / <Code>++</Code> are an added line
                before and after; <Code>--</Code> / <Code>+-</Code> are removed lines.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="< and >">
                a commit only in the old version, or only in the new. A small commit that changed a lot can show as
                both; <Code>--creation-factor=100</Code> pairs more aggressively.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="The other tools">
                <Code>git diff -w</Code> hides whitespace-only changes, <Code>git blame -w</Code> looks through
                reindents to the real author, and <Code>git log -L</Code> lists only the commits that touched a range of
                lines.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Mark what you reviewed (a tag, or note the commit id) before approving, so you can compare against it later.',
                'After a force-push, run git range-diff reviewed...branch (fetch first). Re-review only the pairs marked ! and anything unpaired.',
                'Don’t trust "rebased, no changes". Rebasing gives every commit a new id whether or not its content changed; range-diff tells you which.',
                'Review reformatting with git diff -w so a real change can’t hide among hundreds of whitespace lines; ask for formatting in its own commit.',
                'When you ask who wrote a line, use git blame -w (and -M / -C for moved code), or git log -L for the line’s whole history.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Three dots, three arguments">
                <Code>git range-diff A...B</Code> compares <Code>A</Code>’s and <Code>B</Code>’s commits since their
                merge base. If main moved between the two versions, use the three-argument form,{' '}
                <Code>git range-diff main reviewed ai</Code>, so main’s new commits don’t show up as part of the branch.
              </Trap>
              <Trap title="The pull request page forgets">
                Hosting sites show “force-pushed from abc to def” and a compare link. That link compares the two branch
                tips as whole trees, so it includes whatever main brought in; range-diff is the per-commit view.
              </Trap>
              <Trap title="ignoreRevsFile">
                A big reformatting commit can be listed in <Code>.git-blame-ignore-revs</Code> and passed with{' '}
                <Code>--ignore-revs-file</Code> (or <Code>blame.ignoreRevsFile</Code>), so blame skips it for everyone.
              </Trap>
              <Trap title="What the terminal shows">
                The script runs with real git in a temporary repo with a fixed clock so ids match on every run.{' '}
                <Code>save</Code> is a small helper that writes a file, adds it and commits. The agent here is simulated
                by the script.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this pull request? It says it only reindents the config files. What does git diff -w --stat print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Ignoring whitespace, every reindented file drops out and one real change is left: fee.cfg raises the cap from 100 to 1000. In the plain diff that line hides among the reindented ones."
              />
              <Quiz
                filename="predict.sh"
                question="Ben reindented fee.cfg. Who does each blame name as the author of the cap line?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Plain blame credits the last commit that touched the line, Ben's reindent. -w ignores whitespace changes and goes back to Ana's commit, which actually chose the value."
              />
              <Quiz
                filename="predict.sh"
                question="Three commits change fee.cfg. Which ones does log -L list for line 2?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="log -L follows one range of lines back through history and lists only the commits that changed it, newest first. raise rate touched line 1 only, so it is skipped."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
