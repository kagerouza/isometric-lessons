import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function CascadeLayersLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="cascade-layers.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-macro', label: 'layer, ranked for this contest' },
          { swatch: 'bg-stack', label: 'this step’s declaration' },
          { swatch: 'bg-micro', label: 'applies' },
          { swatch: 'bg-webapi', label: 'knocked out' },
          { swatch: 'bg-neutral', label: 'still competing' },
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
              A <Term>cascade layer</Term> is a rank you give a group of rules before any selector is read. The
              cascade asks about layers right after origin and importance, and before specificity. So a declaration
              in a stronger layer wins against any declaration in a weaker one, whatever their selectors. Think of
              the layers as rows, weakest at the back: the front row that has a declaration for the property wins,
              and specificity only sorts declarations inside that row.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Layer order">
                set by the first time each name appears, usually in one <Code>@layer a, b, c;</Code> statement. Later
                names are stronger. Rules outside any layer form one implicit layer after all the others.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="!important">
                important declarations compete in their own contest, where the order reverses: the first layer is
                strongest and unlayered styles are weakest.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Knocked out">
                a declaration in a weaker layer, or a normal declaration once any important one exists. Its
                specificity never comes up.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Normal declarations: unlayered beats the last layer, which beats the one before it, down to the first.',
                'Important declarations: the first layer beats the later ones, and all layers beat unlayered.',
                'Any important declaration beats any normal one, before layers are compared.',
                'A layer’s place is fixed when its name first appears; later @layer blocks with the same name add rules to it without moving it.',
                'Nested layers (@layer a { @layer b {} }) rank inside their parent, and are named a.b from outside.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Third-party CSS left unlayered">
                Put your own code in layers and leave a library unlayered, and the library beats every one of your
                rules. Import it into a layer instead: <Code>@import url(lib.css) layer(vendor);</Code>.
              </Trap>
              <Trap title="The first mention fixes the order">
                Without an up-front <Code>@layer</Code> statement, the order follows whichever block happens to be
                parsed first. A file loaded earlier can silently make a layer weaker than you meant.
              </Trap>
              <Trap title="!important in a utilities layer">
                A late utilities layer wins for normal declarations, but marking its rules <Code>!important</Code>{' '}
                makes them the weakest important ones. An important rule in an earlier layer, or in a reset, now beats
                them.
              </Trap>
              <Trap title="What the console shows">
                The script appends rules with <Code>insertRule</Code>, so each log shows the winner after one more
                declaration joined. Colours come back as <Code>rgb()</Code>: orange is <Code>rgb(255, 165, 0)</Code>,
                gray <Code>rgb(128, 128, 128)</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="A single class in utilities against an id and two classes in components. Which colour?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="utilities is declared after components, so it is the stronger layer. .p scores far less than #card .title.big, but layers are compared first: red."
              />
              <Quiz
                filename="predict.html"
                question="Both declarations are important. One is in a layer, the other is unlayered with an id. Which colour?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="For important declarations the order reverses, and every layer beats unlayered styles. The layered p wins before the id is scored: red."
              />
              <Quiz
                filename="predict.html"
                question="theme appears twice, base once in between. Which colour?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="theme is named first, so it is the first and weakest layer, and base comes second. The second theme block joins the existing layer, it does not move it to the end: blue."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
