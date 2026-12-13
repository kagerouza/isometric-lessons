import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ResetRevertRestoreLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="reset-revert-restore.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'what this command just changed' },
          { swatch: 'bg-macro', label: 'a commit / saved in the index only' },
          { swatch: 'bg-micro', label: 'matches the branch / the safe undo' },
          { swatch: 'bg-webapi', label: 'only in the folder / at risk' },
          { swatch: 'bg-neutral', label: 'no branch points to it' },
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
              Git keeps three copies of your project: the commit your branch points to, the <Term>index</Term> (what the
              next commit will be) and the folder. Every “undo” command changes some of the three. <Term>reset</Term>{' '}
              moves the branch, and with <Code>--mixed</Code> or <Code>--hard</Code> also copies into the index and the
              folder. <Term>revert</Term> moves nothing back: it adds a commit that undoes another. <Term>restore</Term>{' '}
              only copies files, into the index or the folder.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="reset --soft / --mixed / --hard">
                --soft moves the branch only. --mixed (the default) also resets the index. --hard also overwrites the
                folder. Commits you leave behind are still in the reflog; uncommitted edits --hard overwrites are not.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="revert">
                a new commit with the opposite change. History only grows, so it is the right undo for anything already
                pushed.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="restore --staged">
                copies from the commit into the index: unstages, and leaves your file alone.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="restore / checkout -- file">
                copies over the file in your folder. Uncommitted edits are gone, with no prompt and no reflog.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Before any undo, ask which of the three copies you want to change: the branch, the index or the folder.',
                'On a branch others have, revert. reset rewrites history and needs a force-push.',
                'Commit or stash before running reset --hard, restore or checkout -- on files you edited. These are the commands that lose work for good.',
                'Moved a branch by mistake? git reflog shows where it was; git reset --hard <that id> puts it back.',
                'Prefer restore and switch to the old checkout, which does both jobs and is easy to aim at the wrong one.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="--hard leaves untracked files">
                reset --hard only overwrites files git tracks. A new file you never added survives, which can make you
                think nothing was lost. <Code>git clean</Code> removes untracked files, and has no undo either.
              </Trap>
              <Trap title="Reverting a merge">
                <Code>git revert -m 1 &lt;merge&gt;</Code> undoes a merged branch’s changes. Merging that branch again
                later brings nothing back, because its commits are already in history; you revert the revert instead.
              </Trap>
              <Trap title="Added once, findable">
                Content you <Code>git add</Code>ed is stored as a blob even if you never committed it. After a mistake,{' '}
                <Code>git fsck --lost-found</Code> can recover it. Edits never added are only in your editor’s history.
              </Trap>
              <Trap title="What the terminal shows">
                Real git in a fresh temporary folder, with fixed names and clock so ids are the same every time. Lines
                starting with <Code>$</Code> are the commands; revert’s output is cut to its first line.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this fix for “my branch is out of sync”? Two hours of uncommitted work are in a.txt. What is left?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. reset --hard copied origin’s v1 over a.txt and the new parser is gone, with no reflog entry for uncommitted edits. notes.txt survived only because git never tracked it. Commit or stash first; for “out of sync”, pull or rebase."
              />
              <Quiz
                filename="predict.sh"
                question="reset with no option, one commit back. How many commits are on main, and what is in a.txt?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The default is --mixed: main points at v2 and the index matches it, but the folder still has v3. The v3 change is now an unstaged edit, ready to be committed again, differently."
              />
              <Quiz
                filename="predict.sh"
                question="checkout -- a.txt on a file with an hour of edits. What is in a.txt, and how many stashes are there?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The edits are gone and nothing kept them: no stash, no reflog, no blob, since they were never added. checkout -- and restore overwrite without asking. git stash first would have saved them."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
