import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function DependenciesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="dependencies.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the command you run' },
          { swatch: 'bg-macro', label: 'npm’s own work' },
          { swatch: 'bg-micro', label: 'a package as declared / written as intended' },
          { swatch: 'bg-webapi', label: 'third-party code running / its effect' },
          { swatch: 'bg-neutral', label: 'skipped, refused / untouched' },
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
              <Code>npm install</Code> downloads code written by hundreds of people you have never met and runs some
              of it straight away: <Term>install scripts</Term> run during the install, and every package’s own code
              runs the first time something loads it. Each author, each of their accounts and each of their
              dependencies is part of your <Term>supply chain</Term>. Attacks rarely break your code; they ship as an
              update you install yourself.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="When third-party code runs">
                at install (<Code>preinstall</Code>, <Code>install</Code>, <Code>postinstall</Code>, also in
                transitive dependencies), at build when a tool loads it, and at runtime. Each runs with your user’s
                files, environment and network.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Pin what you reviewed">
                the lockfile records the exact version and integrity hash of every package. <Code>npm ci</Code>{' '}
                installs only that and fails if <Code>package.json</Code> disagrees, so CI never picks up a new release
                on its own.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Shrink the surface">
                fewer dependencies, well-known names spelled right, install scripts off where possible, and lockfile
                diffs reviewed like code.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Commit the lockfile and install with npm ci in CI and deployment.',
                'Review lockfile changes in pull requests: new packages, new install scripts (hasInstallScript), changed resolved URLs.',
                'Prefer --ignore-scripts (or ignore-scripts=true in .npmrc) and allow the few packages that need a build step.',
                'Check a new package before adding it: exact name, publisher, downloads, repository, when it was last published, how many dependencies it brings.',
                'Run npm audit or an equivalent in CI and update deliberately; a vulnerable version you know about beats a surprise update.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Typosquats and lookalikes">
                Packages named one letter off a popular one, or with a plausible scope, wait for a typo or a guess. An
                AI assistant that invents a package name can send you to one; check that it exists and is the real
                one.
              </Trap>
              <Trap title="npx runs whatever it fetches">
                <Code>npx some-tool</Code> downloads and executes the latest version if it is not installed. Pin the
                version, or install it as a dev dependency first.
              </Trap>
              <Trap title="Ranges move">
                <Code>^1.2.0</Code> accepts any 1.x release. Without a lockfile, or with <Code>npm install</Code> in
                CI, a new minor release is installed the moment it is published.
              </Trap>
              <Trap title="What the console shows">
                The sample runs offline with npm 10: the packages are folders in a temp directory installed as{' '}
                <Code>file:</Code> dependencies, and the install script only writes an empty file. npm ci fails with
                EUSAGE, the lockfile check.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this reasoning? CI installs with --ignore-scripts, then builds."
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. --ignore-scripts stops install hooks only. The package's own code runs as soon as the build, a test or the app requires it, with the same access. It reduces the risk; it does not remove the need to trust what you install."
              />
              <Quiz
                filename="predict.js"
                question="A check flags names within two edits of a popular package. What is printed?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="lodahs is two edits from lodash (a swap counts as two here), expresss is one from express. react-dom is a real package but four edits from react, and chalk is close to nothing in the list. Real tools also compare against much larger lists and check scopes."
              />
              <Quiz
                filename="predict.js"
                question="You add ui-kit, which has no scripts. Which packages in the lockfile have install scripts?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="tiny-dep comes in through ui-kit, and npm runs its install script too. The lockfile marks every package with one as hasInstallScript, which makes new ones easy to spot in a review."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
