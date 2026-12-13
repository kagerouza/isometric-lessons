import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function SecretsInHistoryLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="secrets-in-history.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'just made, arrived or moved' },
          { swatch: 'bg-macro', label: 'a commit stored in that repo' },
          { swatch: 'bg-micro', label: 'a ref that is current' },
          { swatch: 'bg-webapi', label: 'a commit holding the leaked key' },
          { swatch: 'bg-neutral', label: 'stale ref / unreachable commit' },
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
              A commit is a snapshot that never changes, and every clone copies all of them. So a secret that was
              committed once is in that commit for good, and in every copy of the repository made since. Deleting the
              line in a new commit only changes the newest snapshot. Rewriting history makes new commits without the
              secret, but it can’t reach into other people’s clones. Treat a pushed secret as <Term>leaked</Term>:
              revoke it, then clean up.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Still in history">
                <Code>git log -S &lt;string&gt;</Code> finds every commit that added or removed it, and{' '}
                <Code>git show &lt;commit&gt;:&lt;path&gt;</Code> prints the old file. Automated scanners on public
                hosts find pushed keys within minutes.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Rewriting">
                amend or rebase for the last few commits; <Code>git filter-repo</Code> (a separate tool, not installed
                with git) or BFG for whole histories. Both produce new commits and need a force-push.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Copies you don’t control">
                every existing clone, fork, CI cache and pull-request ref keeps the old commits. The remote may keep
                serving them by id until garbage collection, and hosts can keep them longer.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="The fix">
                revoke or rotate the key first, so the leaked value is worthless. History cleanup is second, and only
                worth it for keeping the old value out of new clones.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'If a secret reached a remote, rotate it now. Don’t wait for the history rewrite, and don’t skip it because you rewrote.',
                'Deleting a secret in a new commit does nothing for security. It is still one git show away.',
                '.gitignore only stops untracked files from being added. A file that is already tracked stays tracked; use git rm --cached, and the old commits still contain it.',
                'Keep secrets out of the repository entirely: environment variables or a secret manager, with a committed example file such as app.env.example.',
                'Add a secret scanner to pre-commit or CI (for example gitleaks or your host’s push protection) so keys are stopped before they are pushed.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Not pushed is not gone">
                A commit you undid with <Code>reset</Code> is still in your <Code>.git</Code>, reachable through the
                reflog for about 90 days. It won’t be pushed, but anyone with a copy of your folder can read it.
              </Trap>
              <Trap title="Squash merges leave the branch">
                A pull request squash-merged into one clean commit still has its original commits on the branch and in
                the host’s pull-request refs. Delete the branch, and remember the host may still hold them.
              </Trap>
              <Trap title="filter-branch is deprecated">
                Git’s own <Code>filter-branch</Code> still works but is slow and easy to get wrong; its manual
                recommends <Code>git filter-repo</Code>. Either way, run it on a fresh clone and check the result with{' '}
                <Code>git log -S</Code> before force-pushing.
              </Trap>
              <Trap title="What the terminal shows">
                The script runs with real git in a temporary folder holding your repo, a bare repo called origin and
                Ben’s clone, with a fixed clock so ids match on every run. The key is fake.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this pull request? It says it stops the key leaking by ignoring app.env. What does git status print after the key is edited?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. app.env is already tracked, and .gitignore doesn't apply to tracked files, so the edit shows up as modified and will be committed. The old key is also still in the first commit. Rotate the key, untrack the file with git rm --cached, and commit an example file instead."
              />
              <Quiz
                filename="predict.sh"
                question="app.env is untracked with git rm --cached. What do the two commands print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The repository no longer tracks any file, but the previous commit still contains app.env with the key. Untracking only affects commits from now on."
              />
              <Quiz
                filename="predict.sh"
                question="The key was committed, then undone with reset --hard before any push. What do origin and your reflog show?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Origin never got it: push only sends commits reachable from the branch. Your own repo still has it, one reflog entry back, until the reflog expires and garbage collection runs."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
