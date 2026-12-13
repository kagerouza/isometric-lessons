import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ForcePushSafelyLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="force-push-safely.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'just made, arrived or moved' },
          { swatch: 'bg-macro', label: 'a commit stored in that repo' },
          { swatch: 'bg-micro', label: 'a ref that is current' },
          { swatch: 'bg-webapi', label: 'work at risk or overwritten' },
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
              A normal push only moves the remote’s branch forward: the new commit has to contain the old one. Amend,
              rebase and reset make new commits, so publishing them means replacing the branch, a{' '}
              <Term>force-push</Term>. Plain <Code>--force</Code> replaces whatever is there.{' '}
              <Code>--force-with-lease</Code> first checks that the remote is still where your <Code>origin/main</Code>{' '}
              says, which only protects you if that ref reflects what you have actually looked at.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="--force">
                overwrites the remote branch unconditionally. Commits others pushed since you last looked disappear from
                it, with no error and no warning.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="--force-with-lease">
                refuses unless the remote branch equals your remote-tracking ref. Any fetch moves that ref, including
                one your editor ran in the background, and then the lease passes.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="--force-if-includes">
                (git 2.30+, used with the lease) also requires the remote’s commit to appear in your branch’s reflog:
                you must have had it in your branch at some point, not just fetched it.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Nothing is deleted yet">
                the overwritten commits still exist in clones that had them, and in the remote until its garbage
                collection. Recovery means finding someone who has them.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Never force-push a branch other people build on (main, release branches). Protect those branches on the server.',
                'On a shared feature branch, use git push --force-with-lease --force-if-includes, never plain --force. Set it as an alias.',
                'Before forcing, look at what you would replace: git log --oneline HEAD..origin/<branch> after a fetch. Anything listed will be gone from the remote.',
                'If the push is rejected, fetch and rebase onto the remote branch; don’t just retry with a stronger flag.',
                'Tell the people who share the branch when you rewrite it, so they reset or rebase on purpose instead of pulling.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="pull --rebase after someone forced">
                Rebase uses the remote-tracking ref’s reflog to guess which commits were already upstream (the fork
                point). A commit you pushed yourself and someone then force-pushed away looks upstream, so{' '}
                <Code>git pull --rebase</Code> silently drops it from your branch. It is still in your reflog.
              </Trap>
              <Trap title="An explicit lease">
                <Code>--force-with-lease=main:&lt;id&gt;</Code> names the commit you expect on the remote, so no fetch
                can move the goalposts. Scripts that force-push should use this form.
              </Trap>
              <Trap title="push.default and HEAD">
                <Code>git push -f origin HEAD:main</Code> from the wrong branch replaces main with that branch. Name
                both sides explicitly and check them before pressing enter.
              </Trap>
              <Trap title="What the terminal shows">
                The script runs with real git in a temporary folder holding your repo, a bare repo called origin and
                Ben’s clone, with a fixed clock so ids match on every run. The ids of b and c come from the same run.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this team alias? Ben has pushed c; you amended b. What does the log of origin/main print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The fetch in the alias moves origin/main to c just before the lease is checked, so the lease always matches and the alias is as dangerous as --force: Ben's c is gone from origin. Add --force-if-includes, or drop the fetch."
              />
              <Quiz
                filename="predict.sh"
                question="You force-pushed b2 over Ben's c. Ben runs pull --rebase. What does his log print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="c vanishes from Ben's branch too. He had pushed c himself, so it is in his origin/main reflog; rebase takes that as proof c was already upstream and skips it. git reflog in his clone still has it."
              />
              <Quiz
                filename="predict.sh"
                question="After your force-push, Ben pushes his branch again without fetching. What happens?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="A normal push is refused, because origin's main (b2) is not in Ben's history. This is where Ben finds out; if he answers with --force, your b2 is the one that disappears."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
