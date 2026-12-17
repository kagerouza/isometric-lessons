import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function CrossBrowserLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="cross-browser.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'code at rest' },
          { swatch: 'bg-micro', label: 'supported, applied, right' },
          { swatch: 'bg-webapi', label: 'a wrong answer from a sniff' },
          { swatch: 'bg-neutral', label: 'not supported here, not applied' },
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
              Three engines run almost every browser: <Term>Blink</Term> (Chrome, Edge, Opera, Samsung Internet),{' '}
              <Term>Gecko</Term> (Firefox) and <Term>WebKit</Term> (Safari, and every browser on iOS). Your DevTools
              show one of them. Code that works there can fail in the others because a feature is missing, behaves
              differently, or because your code guessed the browser from its name and guessed wrong. The fix for the
              last one is to stop guessing: ask the browser whether it has the thing you need.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="UA sniffing">
                matching navigator.userAgent. Every engine’s string mentions the others for old compatibility
                reasons, so the match is wrong more often than it looks.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Feature detection">
                <Code>'showModal' in HTMLDialogElement.prototype</Code>, <Code>'serviceWorker' in navigator</Code>,{' '}
                <Code>CSS.supports()</Code>: true exactly when the feature is there.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="@supports">
                the CSS version: rules inside apply only if the condition parses and holds. Styles lists only the
                blocks that applied.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Baseline">
                a label on MDN and web.dev: “Baseline widely available” means it has worked in all major engines for
                at least 30 months; “newly available” means all of them support it, but only recently.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Reading what DevTools can and can’t tell you">
            <p>
              Chromium’s DevTools answer for Chromium. Styles shows the <Code>@supports</Code> blocks this engine
              applied; a block missing from Styles was skipped here and may apply elsewhere. The console runs your
              detection code against this engine. The user-agent override (Network conditions, or a device preset)
              changes the string only, which makes it a good way to test sniffing code and useless for testing
              anything else. Before using a feature, look it up: MDN’s compatibility table and caniuse.com list each
              engine’s version and known bugs, and the Baseline badge sums it up. Then test by hand in the engines
              you didn’t develop in: Firefox for Gecko, Safari for WebKit (on a Mac, or a real iPhone).
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Detect features, not browsers: check the object, method or CSS property you are about to use.',
                'Write CSS with a working default first, then improve it inside @supports.',
                'Check Baseline or caniuse before relying on anything new; “newly available” still misses users on older versions.',
                'In Safari, check by hand: date and form inputs, position: sticky inside overflow, 100vh with the URL bar, autoplay and audio, flexbox gap in older versions, and anything on iOS (every iOS browser is WebKit).',
                'In Firefox, check by hand: scrollbar styling, form control looks, and any feature marked “Chromium only” on MDN.',
                'Keep one Firefox and one Safari window in your routine, not just before release.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Everyone says Chrome and Safari">
                Edge’s UA contains Chrome, Safari and Edg (quiz 1); Chrome’s contains Safari; every iOS browser
                reports WebKit. A <Code>/Safari/</Code> test matches Chrome and Edge too (quiz 3), so “Safari fixes”
                guarded that way run everywhere.
              </Trap>
              <Trap title="@supports checks parsing, not correctness">
                A browser that parses a property but has a bug in it passes <Code>@supports</Code>. It tells you the
                feature exists, not that it behaves like Chrome’s. That still needs a test in the real browser.
              </Trap>
              <Trap title="iOS is one engine">
                Chrome and Firefox on iPhone use WebKit, not Blink or Gecko. A bug in Safari on iOS is also a bug in
                “Chrome on iOS”, and testing Chrome on Android doesn’t cover it.
              </Trap>
              <Trap title="What the console shows">
                The sample is a small site served on localhost:5300 and opened in headless Edge.{' '}
                <Code>page.emulate({'{'} ua {'}'})</Code> is <Code>Emulation.setUserAgentOverride</Code>, the call
                behind Network conditions’ user-agent field; <Code>page.styles()</Code> is{' '}
                <Code>CSS.getMatchedStylesForNode</Code>. Only Chromium runs here, so nothing printed is Firefox or
                Safari output: the Firefox string is just a string.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="This runs in Edge. What do the three UA tests print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Edge’s UA string is Chrome’s with Edg added, and Chrome’s already says Safari. Each test is true, so none of them tells you which browser this is."
              />
              <Quiz
                filename="predict.js"
                question="Which rules does the Styles pane list for .cards?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="This engine has grid, so @supports not (display: grid) is false and its float rule never shows up. It supports :has(), so the selector() block applies and its padding rule is listed. Only applied blocks appear."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? It adds a Safari workaround class when the UA matches /Safari/."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. Chrome and Edge include Safari in their UA strings, so the workaround turns on here, in Edge, and in every Chromium browser. Detect the bug or the missing feature instead, and test the fix in Safari itself."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
