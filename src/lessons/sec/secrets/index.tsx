import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function SecretsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="secrets.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-macro', label: 'the secret at rest / code that handles it' },
          { swatch: 'bg-micro', label: 'harmless data / safe' },
          { swatch: 'bg-webapi', label: 'the secret in the clear / leaked' },
          { swatch: 'bg-neutral', label: 'redacted, missing, revoked / untouched' },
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
              A secret is only as private as the least private place it has ever been written. Code, a built bundle, a
              commit, a log line, an error message, a screenshot: each is copied to people and systems you don’t
              control, often forever. So the job is not hiding a string well; it is keeping it out of every channel
              that leaves the server, and assuming it is <Term>leaked</Term> the moment it enters one.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Where secrets live">
                in the environment or a secret manager, read once at startup, checked there, and passed to the one
                client that needs them. Never in source, never in anything built for the browser.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="On the way out">
                redact by field name and by shape (<Code>sk_live_…</Code>, <Code>Bearer …</Code>, passwords in URLs) in
                the logger itself, so every call site is covered.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="After a leak">
                rotate: revoke the old key at the provider, issue a new one. Deleting the line, or even rewriting
                history, doesn’t recall copies that were already made.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Read secrets from the environment or a secret manager; fail at startup if one is missing, never fall back to a default key.',
                'Nothing secret goes into front-end code: every variable a bundler inlines (VITE_*, NEXT_PUBLIC_*) is public.',
                'Redact in the logger, by field name and by pattern, and keep request bodies and headers out of logs by default.',
                'Scan commits, history and build output for key patterns in CI (gitleaks, trufflehog, GitHub secret scanning), not only the working tree.',
                'A leaked key is rotated, then cleaned up. Prefer short-lived, narrowly scoped keys so a leak is worth less.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title=".env in the repo">
                A <Code>.env</Code> committed once is in history for good, even if <Code>.gitignore</Code> lists it
                today. Commit a <Code>.env.example</Code> with names and no values.
              </Trap>
              <Trap title="Errors carry secrets">
                Connection strings, signed URLs and request configs end up in exception messages and stack traces, and
                from there in error trackers. Mask them where the error is created.
              </Trap>
              <Trap title="Test and live keys">
                Code that “temporarily” uses a live key in development will ship it one day. Use the provider’s test keys
                locally and make the live key exist only in production.
              </Trap>
              <Trap title="What the console shows">
                The sample runs on Node 26.15. Its repo is three files in a temp folder: the source, a built bundle and a
                diff standing in for git history. sk_live_42 is made up.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this CI check? Three files contain a live key."
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No: it finds 2 of 3. A regex with the g flag remembers lastIndex between test() calls. After a match in a.js it starts b.js at index 15, past the key, finds nothing and resets. Drop the g flag for test(), or use match()."
              />
              <Quiz
                filename="predict.js"
                question="toJSON hides the token. What do the two log lines print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="JSON.stringify calls toJSON, but console.log uses util.inspect, which ignores it and prints every own property. Redaction belongs in the logger, or keep the token out of the object (a private #field is not shown by inspect)."
              />
              <Quiz
                filename="predict.js"
                question="A connection error is logged with the database URL. What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The first line puts the password in the log. Setting url.password masks it before printing; better still, log only the host and database name."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
