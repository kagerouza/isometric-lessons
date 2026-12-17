import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RemotesAreLocalLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="remotes-are-local.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'just made, arrived or moved' },
          { swatch: 'bg-macro', label: 'a commit stored in that repo' },
          { swatch: 'bg-micro', label: 'a ref that is current' },
          { swatch: 'bg-webapi', label: 'a stale ref being trusted' },
          { swatch: 'bg-neutral', label: 'a stale ref' },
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
              A remote is another repository, and git only talks to it when you run <Code>fetch</Code>,{' '}
              <Code>pull</Code> or <Code>push</Code>. Everything else reads your own <Code>.git</Code>.{' '}
              <Code>origin/main</Code> is a <Term>remote-tracking ref</Term>: a file in your repo recording where
              origin’s main was the last time you talked to it. It goes stale the moment someone else pushes, and
              nothing tells you.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Local notes">
                <Code>origin/main</Code> lives in <Code>.git/refs/remotes/origin/</Code> (or packed-refs).{' '}
                <Code>git branch -r</Code>, <Code>git log origin/main</Code> and <Code>git status</Code> all read these
                notes, never the network.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="fetch">
                downloads new objects and moves the remote-tracking refs. It never moves your branches or touches your
                files, so it is always safe to run.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="pull">
                is fetch followed by a merge (or a rebase, with <Code>--rebase</Code> or <Code>pull.rebase</Code>) into
                the current branch. That second half is the part that changes your work.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Stale">
                “Your branch is up to date with origin/main” means up to date with your last fetch. It can be hours old.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Read origin/main as "where origin’s main was when I last fetched", not "where it is".',
                'Fetch before you compare with the remote: before git status, a diff against origin/main, or a script that decides something from them.',
                'Prefer git fetch, then look (git log main..origin/main), then merge or rebase. A blind pull mixes the download with a change to your branch.',
                'Set pull.rebase or pull.ff=only so pull does what you expect instead of creating surprise merge commits.',
                'Use git fetch --prune (or fetch.prune=true) so branches deleted on the remote stop showing up as origin/… refs.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="CI checkouts are shallow and single-branch">
                Many CI systems clone with <Code>--depth 1</Code> and only one branch, so <Code>origin/main</Code> may
                not exist there at all. A script comparing against it has to fetch it first.
              </Trap>
              <Trap title="ls-remote asks the remote">
                <Code>git ls-remote origin</Code> lists the remote’s refs as they are right now, without changing
                anything locally. Use it when you need the truth without a fetch.
              </Trap>
              <Trap title="Editors fetch in the background">
                Some editors run <Code>git fetch</Code> every few minutes, so origin/main can move under you. That is
                fetch, not pull: your branch and files stay where they are.
              </Trap>
              <Trap title="What the terminal shows">
                The script runs with real git in a temporary folder holding your repo, a bare repo called origin and
                Ben’s clone, with a fixed clock so ids match on every run. <Code>as Ben</Code> runs one command as Ben.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this deploy check? It should refuse to deploy when main is behind origin. Ben has just pushed a fix. What does it print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. status compares with the local origin/main, which still points at a because nothing fetched. The check passes and deploys without Ben's fix. Run git fetch first, or compare with git ls-remote."
              />
              <Quiz
                filename="predict.sh"
                question="Ben pushed b and you ran git fetch. What do the two logs print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="fetch moved origin/main to b but left main on a. Your branch only moves when you merge, rebase or pull."
              />
              <Quiz
                filename="predict.sh"
                question="Ben deletes the feature branch on origin. What do the two git branch -r calls print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="A plain fetch adds and moves remote-tracking refs but never deletes them, so origin/feature lingers. --prune removes refs whose branch is gone from the remote. origin/HEAD is new since Git 2.48: the first fetch records which branch origin’s HEAD points to, as a clone does, and keeps it."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
