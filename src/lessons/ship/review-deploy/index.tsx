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

export default function ReviewDeployLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="review-deploy.mjs"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the part under review' },
          { swatch: 'bg-macro', label: 'a part not reviewed yet' },
          { swatch: 'bg-micro', label: 'the fix / works' },
          { swatch: 'bg-webapi', label: 'a hole, and what it breaks' },
          { swatch: 'bg-neutral', label: 'unused' },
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
              A deploy pull request is not reviewed line by line, it is reviewed <Term>as it will run</Term>: in order,
              while the old version is still serving, with production’s config, and with the dependencies that will be
              down on a bad day. For each part ask three questions: what happens while two versions run at once, what
              happens on the first real request, and how do we undo it. Then report the holes in order of how much
              damage they do, not in the order of the diff.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Migrations">
                run before the code and can’t be rolled back with it. Renames and drops break the version that is still
                serving. Expand first (add), contract later (remove), in separate releases.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Config">
                a new required value must exist in every environment before the code that reads it, and the process
                must check it at boot.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Health checks">
                decide when users are sent to the new version. One that always says yes turns every other hole into an
                outage.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Flags">
                decide what runs when the flag store can’t answer. New code should be the thing you get when you ask
                and hear yes, never the fallback.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Read the release in the order it runs: migrations, then config, then the rollout, then traffic.',
                'For every schema change, check that the version still serving works against the new schema, and that the previous version still works if you roll back.',
                'For every new config value, find where production sets it and the line that checks it at boot.',
                'Check what the readiness check tests. It should fail when a request would fail.',
                'Check every flag’s default and what happens when the flag store times out.',
                'Report holes ranked by blast radius and how hard they are to undo, with the fix for each.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="“We can roll back”">
                Code rolls back; data and schema don’t. A dropped column is gone, and the old version that needs it
                fails after the rollback too (quiz 1). Ask what rollback means for each part.
              </Trap>
              <Trap title="Present is not valid">
                A check that a variable exists passes for an empty string. Validate the value itself: parse the URL,
                the number, the duration (quiz 2).
              </Trap>
              <Trap title="Strings that look like booleans">
                Environment variables are strings, and <Code>'false'</Code> is truthy. Compare with{' '}
                <Code>=== 'true'</Code> or parse with a schema (quiz 3).
              </Trap>
              <Trap title="What the console shows">
                v1 and v2 are functions in one process that share one real PostgreSQL database; the environment and the
                flag store are plain objects. Each hole has its own lesson:{' '}
                <LessonLink course="pg" slug="safe-migrations">
                  Safe migrations
                </LessonLink>
                ,{' '}
                <LessonLink course="ship" slug="config-fails-late">
                  Config that fails late
                </LessonLink>
                ,{' '}
                <LessonLink course="ship" slug="health-checks">
                  Health checks that lie
                </LessonLink>{' '}
                and{' '}
                <LessonLink course="ship" slug="feature-flags">
                  Feature flags
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.mjs"
                question="Would you approve this pull request? v2 stops using legacy_total and drops the column; the plan says that if anything goes wrong they roll back to v1. What happens after the rollback?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. v1 still writes legacy_total, so after the rollback every insert fails. Ship v2 without the drop, and drop the column in a later release once no running version uses it."
              />
              <Quiz
                filename="predict.js"
                question="The config check at boot looks for every required key. PAYMENTS_URL was left blank in the deploy UI. What happens?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The key is present, so the process boots, and the first checkout fails. Check the values, not only the keys: parse the URL at boot and stop if it doesn’t parse."
              />
              <Quiz
                filename="predict.js"
                question="Ops set NEW_CHECKOUT to false for the launch. Is the new checkout on?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Yes. 'false' is a non-empty string, so it is truthy. Compare with === 'true', or parse the environment with a schema that turns strings into booleans."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
