import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ThreeWayMergeLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="three-way-merge.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'this step’s commit / the merge base' },
          { swatch: 'bg-macro', label: 'a commit at rest' },
          { swatch: 'bg-micro', label: 'a branch / a line one side changed' },
          { swatch: 'bg-webapi', label: 'a conflict' },
          { swatch: 'bg-neutral', label: 'a line nobody changed' },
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
              A merge doesn’t compare two branches with each other. It finds their <Term>merge base</Term>, the last
              commit both histories share, and works out what each side changed since then. That is why it is called a{' '}
              <Term>three-way merge</Term>: base, ours and theirs. A line changed on one side only is taken. A line
              changed the same way on both sides is taken once. A line changed differently on both sides is a{' '}
              <Term>conflict</Term>, and git stops and asks you.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="The base">
                <Code>git merge-base a b</Code> prints it. After a merge, the merged tip becomes part of both histories,
                so the next merge has a newer base and never sees old conflicts again.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="One side changed it">
                taken automatically, with no question. Git compares text, line by line; it doesn’t know what the code
                means.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Both sides changed it">
                the file gets conflict markers: <Code>{'<<<<<<<'}</Code> ours, <Code>|||||||</Code> the base (with
                diff3), <Code>=======</Code>, theirs <Code>{'>>>>>>>'}</Code>. Edit the file, <Code>git add</Code> it,
                commit.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Two parents">
                a merge commit points to both tips. Nothing is copied or rewritten: both lines of work stay in history
                with their original ids.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'A clean merge means no two changes touched the same lines. It doesn’t mean the result works: build and test the merged code.',
                'Set merge.conflictStyle to diff3 (or zdiff3) so conflicts show the base. Knowing what the line was tells you what each side meant.',
                'Resolve by understanding both changes, not by picking a side. Taking “ours” for the whole file silently drops the other side’s work.',
                'Changes on neighbouring lines land in one conflict hunk. Keep unrelated edits apart, and keep branches short so they share a recent base.',
                'If a merge goes wrong, git merge --abort puts everything back as it was before the merge started.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Semantic conflicts merge cleanly">
                One branch renames a function, the other adds a call to the old name. Different lines, so git merges
                without a word, and the result is broken. Only a build or tests on the merged commit catch it; CI that
                runs on each branch alone does not.
              </Trap>
              <Trap title="Fast-forward has no merge commit">
                If main hasn’t moved since the branch started, <Code>git merge</Code> just moves main forward to the
                branch’s tip. Use <Code>--no-ff</Code> when you want a merge commit to record that a branch existed.
              </Trap>
              <Trap title="Whitespace and line endings">
                A reformatted file or changed line endings make every line “changed”, so any other edit to the file
                conflicts. Reformat in a separate commit that everyone merges first.
              </Trap>
              <Trap title="What the terminal shows">
                Real git in a fresh temporary folder, with fixed names and clock so the ids are the same every time.
                Lines starting with <Code>$</Code> are the commands. Ben’s commits are made as Ben with{' '}
                <Code>as Ben git …</Code>, a helper of the lesson’s checker.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this merge? It had no conflicts and CI passed on both branches. What does running main.sh print afterwards?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Ben renamed greet in lib.sh, Ana added a call to greet in main.sh. Different files, so the merge is clean, and each branch passed on its own. Together they are broken. Run the tests on the merged result before approving."
              />
              <Quiz
                filename="predict.sh"
                question="main has no commits of its own since topic started. How many parents does HEAD have after the merge?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="One. There was nothing to combine, so git fast-forwarded main to topic’s commit; no merge commit was made. git merge --no-ff topic would have made one with two parents."
              />
              <Quiz
                filename="predict.sh"
                question="Both branches change host=a to host=b. What is in a.cfg after the merge?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No conflict. Both sides made the same change to the same line, so there is only one answer and git takes it. Conflicts only happen when the two sides disagree."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
