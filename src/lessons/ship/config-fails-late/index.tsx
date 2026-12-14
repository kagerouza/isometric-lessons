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

export default function ConfigFailsLateLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="config-fails-late.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the deploy step or request in flight' },
          { swatch: 'bg-macro', label: 'a setting as deployed: a string' },
          { swatch: 'bg-micro', label: 'healthy, served, a value that passed' },
          { swatch: 'bg-webapi', label: 'a bad value / a failed request' },
          { swatch: 'bg-neutral', label: 'a setting that is missing' },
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
              An environment variable is <Term>a string or nothing</Term>. There are no numbers, no booleans and no
              errors for a name nobody set. Code that reads <Code>process.env.X</Code> inside a handler turns every
              setting into a question asked later, by the first request that needs it. The deploy has already gone
              green by then, because starting a process and answering <Code>/health</Code> never touched those values.
              The fix is to ask every question once, before the server listens, and refuse to start if any answer is
              wrong.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Strings">
                <Code>"false"</Code> and <Code>"0"</Code> are truthy. <Code>Number("")</Code> is 0, and{' '}
                <Code>Number(" 8080")</Code> is 8080. <Code>parseInt("30s")</Code> is 30. JavaScript converts almost
                anything without complaint.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Missing">
                an unset variable is <Code>undefined</Code>, and a template string prints it as the text “undefined”: a
                URL to nowhere instead of an error.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Fails late">
                a value read lazily is checked by whichever customer reaches that code first, minutes or days after the
                deploy was marked as a success.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Fails early">
                one <Code>loadConfig()</Code> at startup parses every value, collects every problem, and exits before
                listening. The orchestrator sees a crash, the rollout stops, and the old version keeps serving.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Read process.env in one place, at startup. Everything else imports the parsed config object.',
                'Parse booleans against an explicit list ("true" / "false") and reject anything else, instead of using truthiness.',
                'Check numbers with a pattern or Number.isInteger and a range; an empty string is not zero.',
                'Treat an empty value as missing, and make required values required: no silent default for a URL or a key.',
                'Collect every problem and print them all in one error, then exit with a non-zero code before listening.',
                'Put units in names (TIMEOUT_MS, MAX_BODY_KB) so nobody has to guess what 30 means.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Defaults with || and ??">
                <Code>Number(env.X) || 3</Code> turns a deliberate 0 into 3, and <Code>env.X ?? 5000</Code> keeps an
                empty string, which then becomes 0 (quiz 1). Decide what “unset” means once, in the loader.
              </Trap>
              <Trap title="A health check that reads nothing">
                A check that only proves the process is up passes with broken config. The startup check is what catches
                it; a readiness check can add the things that change at run time, like the database (see{' '}
                <LessonLink course="ship" slug="health-checks">
                  Health checks that lie
                </LessonLink>
                ).
              </Trap>
              <Trap title="Validation libraries">
                zod, envalid and convict do the same as <Code>loadConfig</Code> with less typing. The point is where
                they run: at startup, over all variables, before anything else is imported.
              </Trap>
              <Trap title="What the console shows">
                The deploy’s environment is an object in the sample instead of <Code>process.env</Code>, and the “first
                order” is a request the sample sends to itself on 127.0.0.1. The server and the parsing are real Node.
                Settings that differ per environment come up again in{' '}
                <LessonLink course="ship" slug="one-build-many-envs">
                  One build, many environments
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? It promises sensible defaults. The team set RETRIES=0 to turn retries off and left TIMEOUT_MS empty to keep the default. What does the app use?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Retries come out right only by luck: '0' is a non-empty string, so || keeps it. The timeout is the bug: ?? only replaces null and undefined, so the empty string stays and Number('') is 0. Every outgoing call now times out at once. Treat empty as missing and check the range."
              />
              <Quiz
                filename="predict.js"
                question="Three ways to read a flag that someone set to '0' and another set to 'False'. What prints?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Boolean('0') is true: any non-empty string is truthy. '0' == false is also true, because loose equality turns both sides into numbers. JSON.parse only knows lowercase true and false, so 'False' throws. Parse booleans against an explicit list and reject the rest."
              />
              <Quiz
                filename="predict.js"
                question="Values copied into the environment by hand. What does each conversion give?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Number trims spaces, so ' 8080' passes. parseInt stops at the first non-digit, so '30s' becomes 30, and code that expects milliseconds waits 30 ms. '4.5' workers is a number but not a count. Check integers with a pattern and put units in the name."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
