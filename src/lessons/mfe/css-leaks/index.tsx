import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function CssLeaksLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="css-leaks.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a file or setting at rest' },
          { swatch: 'bg-micro', label: 'loaded, styled as meant, the fix' },
          { swatch: 'bg-webapi', label: 'CSS crossing into another app' },
          { swatch: 'bg-neutral', label: 'built, never loaded' },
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
              Federation joins JavaScript from several builds, and the CSS those modules import comes along. But a
              page has <Term>one document</Term> and one cascade: every stylesheet that lands in it applies to every
              element in it, whichever team wrote the rule and whichever team owns the element. A selector written for
              the remote’s own page, where all buttons were the remote’s, now matches the host’s buttons too. Nothing
              in either build can see this; it only exists in the browser, after both have deployed.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="A global rule">
                <Code>button {'{…}'}</Code>, <Code>h1</Code>, <Code>.btn</Code>, <Code>*</Code>, <Code>body</Code>: any
                selector that doesn’t name the remote’s own element reaches into the host and into other remotes.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="A prefix">
                every rule starts with the remote’s own root class (<Code>.promo button</Code>). Cheap and works
                everywhere, but it is a convention: one unprefixed rule, or a prefix another team also uses, leaks again.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="CSS modules">
                <Code>*.module.css</Code> renames each class to a hashed one at build time, so <Code>.btn</Code> in two
                builds becomes two different classes. Element selectors (<Code>button</Code>) inside a module are still
                global.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Shadow DOM">
                the remote mounts into a shadow root and puts its <Code>&lt;style&gt;</Code> there. Rules don’t cross
                the boundary either way; inherited properties such as <Code>font</Code> and <Code>color</Code> still
                flow in from the host element.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Choosing a wall">
            <p>
              Prefixes and CSS modules keep the remote in the host’s document, so the host’s theme, fonts and resets
              still apply, which is usually what a product wants. Shadow DOM is the strict choice: the remote looks the
              same on any page and no host rule breaks it, but the host can’t theme it except through inherited
              properties and CSS custom properties, and the remote must bring its own base styles. The leak also runs
              the other way: a host’s global rules restyle every remote. Whatever you pick, agree on it once for all
              teams, and keep global resets in the host only. The{' '}
              <LessonLink course="web" slug="shadow-dom">
                Shadow DOM lesson
              </LessonLink>{' '}
              shows the boundary in detail, and the{' '}
              <LessonLink course="css" slug="cascade-layers">
                cascade layers lesson
              </LessonLink>{' '}
              shows another way for a host to rank its rules above a remote’s.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'A remote styles only what it renders: every selector starts at the remote’s own root.',
                'Use CSS modules (or a per-team prefix nobody else uses) for class names in remotes.',
                'Element selectors, resets and :root variables belong to the host, never to a remote.',
                'For a widget that must look identical on any page, mount it in a shadow root with its styles inside.',
                'Check a remote’s CSS inside the host page, not only on the remote’s own page: that is where leaks show.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The CSS stays after the remote leaves">
                webpack doesn’t remove a chunk’s stylesheet when the remote’s element goes away. In a single-page app, a
                leak can start when the user visits the promo once and keep restyling every view after it until a
                reload.
              </Trap>
              <Trap title="Order decides ties">
                When the host and a remote both style <Code>button</Code> with the same specificity, the rule later in
                the document wins. webpack appends a chunk’s stylesheet to the head when the chunk loads, so a remote’s
                CSS usually lands after the host’s and wins, and which remote wins depends on which loaded last.
              </Trap>
              <Trap title="What the console shows">
                Real webpack 5 with <Code>experiments.css</Code> builds the CSS (no loaders), each app is served on its
                own port (host :3000, promo :3001) and opened in headless Edge. <Code>run.js</Code> reads colours with{' '}
                <Code>getComputedStyle</Code>, so <Code>red</Code> prints as <Code>rgb(255, 0, 0)</Code> and the
                browser’s default button text as <Code>rgb(0, 0, 0)</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Both teams use a class called btn. The promo’s comes from a CSS module. What colours print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The module renamed the promo’s .btn to a hashed class, and the rule targets that name only. The host’s plain .btn matches nothing in the promo’s CSS, so Buy keeps the default black."
              />
              <Quiz
                filename="predict.js"
                question="The host colours every button blue. The promo mounts into a shadow root with its own red rule. What prints?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Rules don’t cross a shadow root in either direction: the host’s blue rule never reaches the promo’s button, and the promo’s red rule stays inside its shadow tree."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? It scopes the promo’s button rule to .card. What colour is the host’s Buy button?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. .card is a name the host also uses, so the scope matches the host’s Buy button and it turns red. A prefix only isolates if it is unique to the team, which is what CSS modules guarantee."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
