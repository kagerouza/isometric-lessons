import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ExtensionsInYourAppLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="extensions-in-your-app.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a script or node at rest' },
          { swatch: 'bg-micro', label: 'your app, correct' },
          { swatch: 'bg-webapi', label: 'added or changed by the extension' },
          { swatch: 'bg-neutral', label: 'not visible from this world' },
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
              Your users’ browsers are not your browser. Password managers, ad blockers, translators, grammar checkers
              and coupon finders inject <Term>content scripts</Term> into the pages they visit. A content script runs in
              an <Term>isolated world</Term>: it has its own <Code>window</Code> and globals, so it can’t read your
              variables and you can’t read its. But there is only one <Term>DOM</Term>. Every node it adds, every text it
              rewrites and every attribute it sets is in your document, next to yours.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Shared">
                the DOM: nodes, text, attributes, classes, styles it injects. Also events dispatched on DOM nodes.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Not shared">
                JavaScript globals and prototypes: <Code>window.appState</Code> is undefined to it, its variables are
                invisible to you.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Symptoms">
                counts off by one, text that isn’t in your translations, layout shifted by an injected button, a
                framework that stops updating a node.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="The check">
                reproduce in a guest window or a fresh profile with no extensions. Gone there? It’s an extension.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Telling your bug from an extension’s">
            <p>
              Ask for the user’s extension list early, then reproduce without them: a guest window, a new browser
              profile or an incognito window (extensions are off there unless allowed). In Elements, look for nodes no
              code of yours renders: unknown custom elements, ids or classes with a vendor prefix, a <Code>&lt;div&gt;</Code>{' '}
              at the end of <Code>&lt;body&gt;</Code>, <Code>&lt;font&gt;</Code> wrappers around text from a translator.
              Messages a content script logs appear in your Console with the extension’s file name beside them, and its
              scripts are listed under Content scripts in Sources. In server-rendered React and Next.js apps the loudest
              sign is a <Term>hydration mismatch</Term> error: an extension added an attribute to{' '}
              <Code>&lt;html&gt;</Code> or <Code>&lt;body&gt;</Code> before React compared the markup, so the server’s
              HTML and the client’s don’t match. How hydration compares is covered in{' '}
              <LessonLink course="react" slug="hydration">
                hydration
              </LessonLink>
              .
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Before debugging a “works for me” bug, reproduce it in a guest window with no extensions.',
                'Derive counts and text from your state, not from querySelectorAll over the document.',
                'Treat unknown nodes in Elements as suspects: no file of yours creates them.',
                'Don’t try to detect extensions through globals: you can’t see them, and they can’t see yours.',
                'Silence a hydration warning (suppressHydrationWarning) only on the element an extension touches, and only after confirming it.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Scoping the selector doesn’t help">
                An extension that adds to your list adds inside your container. Quiz 3 counts <Code>#cart li</Code> and
                still gets 3. Count your data (<Code>items.length</Code>), and the DOM can say what it likes.
              </Trap>
              <Trap title="Fine at load, wrong on click">
                Content scripts usually run once the DOM is ready, after your inline and blocking scripts. A check at
                load sees your nodes only; the same check a second later sees theirs too (quiz 2).
              </Trap>
              <Trap title="Translators and React">
                A page translator replaces your text nodes with its own. React still holds the old nodes, so later
                updates can fail with errors like “Failed to execute 'removeChild' on 'Node'”. If such errors cluster on
                one language, suspect translation first.
              </Trap>
              <Trap title="What the console shows">
                The sample runs in headless Edge on localhost:5300, where real extensions are switched off.{' '}
                <Code>open(…, {"{ extension: 'ext.js' }"})</Code> registers <Code>ext.js</Code> with{' '}
                <Code>Page.addScriptToEvaluateOnNewDocument</Code> in a separate named world and runs it on
                DOMContentLoaded: an isolated world, as Chrome runs a content script. <Code>page.eval()</Code> runs in the
                page’s own world, like the Console’s default context. Lines starting <Code>browser ·</Code> are the page’s
                console, the extension’s included.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The page sets a global and a data attribute. What does the extension see?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="window.user lives in the page’s world, so the extension’s typeof is undefined. data-user is on the body element, in the DOM both worlds share, so it reads ana. That is also how pages and extensions talk on purpose: through the DOM or postMessage."
              />
              <Quiz
                filename="predict.js"
                question="app.js counts items when it loads and again on click. What does each count say?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="app.js runs while the page is parsed, before DOMContentLoaded, so the first count sees only the two items in the HTML. The content script runs after that and adds a third; the click sees it."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? It fixes a user’s wrong item count by only counting #cart li."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. The extension appended its coupon inside #cart, so the scoped selector counts it too. The count should come from the cart data, not from the DOM, which other code can change."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
