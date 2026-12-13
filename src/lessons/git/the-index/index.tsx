import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function TheIndexLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="the-index.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'the copies this step changes or compares' },
          { swatch: 'bg-macro', label: 'the same as the copy to its right' },
          { swatch: 'bg-micro', label: 'in sync' },
          { swatch: 'bg-webapi', label: 'differs from the copy to its right' },
          { swatch: 'bg-neutral', label: 'git status’s two columns' },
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
              Every tracked file has up to three versions: the one in the commit <Term>HEAD</Term> points to, the one in
              the <Term>index</Term> (the staging area, a file at <Code>.git/index</Code> listing a blob id per path),
              and the one in your folder. <Code>git add</Code> copies folder → index. <Code>git commit</Code> turns the
              index into a tree. <Code>git status</Code> and <Code>git diff</Code> are comparisons between pairs of
              them.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="HEAD vs index">
                status’s first column, <Code>git diff --staged</Code>: what the next commit will change.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Index vs folder">
                status’s second column, plain <Code>git diff</Code>: what you changed but haven’t staged.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="The index is the next commit">
                commit doesn’t look at your folder at all. Whatever is staged is what goes in, line for line.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Untracked">
                a file that is in the folder but not in the index. <Code>commit -a</Code> stages changes to tracked
                files only; new files need <Code>git add</Code>.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Read git status as two comparisons: first column HEAD vs index, second column index vs folder.',
                'Before committing, read git diff --staged: that is the commit. Plain git diff shows only what is left out.',
                'git add stores content at that moment. Edit the file afterwards and the later change isn’t staged.',
                'Use git add -p to stage part of a file, and git restore --staged to take a file back out of the index.',
                '.gitignore only affects untracked files. To stop tracking a file, remove it from the index with git rm --cached.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="commit -a misses new files">
                <Code>-a</Code> stages modified and deleted tracked files. A new test file stays untracked and the
                commit message says “with tests”. Check <Code>git status</Code> for <Code>??</Code> lines.
              </Trap>
              <Trap title="Ignoring a tracked secret does nothing">
                Adding <Code>.env</Code> to <Code>.gitignore</Code> after it was committed keeps tracking it, and every
                change shows up. <Code>git rm --cached .env</Code> untracks it, but the old value stays in history: see
                the secrets lesson.
              </Trap>
              <Trap title="The index is also a cache">
                Besides blob ids, <Code>.git/index</Code> stores file sizes and timestamps so status can skip files that
                haven’t been touched. That is why status is fast, and why a tool that rewrites files without changing
                them can make status slow for one run.
              </Trap>
              <Trap title="What the terminal shows">
                Real git in a fresh folder with a fixed name and clock. Diffs use <Code>-U0</Code> and are cut to their
                last lines; the add -p quiz answers git’s questions from a <Code>printf</Code> and hides its prompts.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this pull request? It says .env is no longer tracked. What do status and ls-files print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. .env is still in the index, so it is still tracked: status shows the new key as a change, ready to be committed. .gitignore only stops untracked files from being added. Use git rm --cached .env, and rotate the key, because it is in history."
              />
              <Quiz
                filename="predict.sh"
                question="The first hunk is staged and the second skipped. What is staged, and what does status say?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Only 1 → one is in the index. 10 → ten stays in the folder only, so the file is modified in both columns: MM."
              />
              <Quiz
                filename="predict.sh"
                question="The commit message promises tests. What does status print after commit -a?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The test file was never added, so -a didn’t include it: it is untracked (??). The commit has app v2 and no tests."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
