import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function DeviceModeLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="device-mode.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a file or setting at rest' },
          { swatch: 'bg-micro', label: 'what the page uses' },
          { swatch: 'bg-webapi', label: 'wrong for a phone, missing' },
          { swatch: 'bg-neutral', label: 'not picked, off' },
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
              <Term>Device mode</Term> doesn’t run a phone. It tells your desktop Chromium to report different
              numbers: a narrower viewport, a higher pixel ratio, a coarse pointer, another user-agent string, a
              slower CPU and network. Anything that depends on those numbers (media queries, srcset, the viewport tag,
              code that reads <Code>innerWidth</Code>) behaves as it would on a phone. Anything that depends on the
              engine, the hardware or the real network doesn’t change at all.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Viewport and mobile">
                width, height and the mobile flag. With mobile on, a page without a viewport tag is laid out about
                980 px wide, as phones do.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Pixel ratio">
                devicePixelRatio, which srcset, image-set() and resolution media queries read.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Touch">
                pointer: coarse, hover: none and touch events instead of mouse events. Presets turn it on with the
                phone; the cursor becomes a circle.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="UA and throttling">
                the user-agent string and client hints, plus CPU and network throttling. They change what code sees
                and how fast it runs, not which browser it is.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Reading the device toolbar">
            <p>
              Pick a preset or Responsive, then drag the edges to find the width where the layout breaks; the bar
              above the page shows your media query breakpoints (three-dot menu → Show media queries), so you can
              click one to jump to it. Change DPR in the toolbar and reload to see which image srcset picks: the
              Network panel and <Code>img.currentSrc</Code> both name it. Throttling here is the same as in the
              Network panel; how a slow connection stretches a page is in the Debugging course’s{' '}
              <LessonLink course="debug" slug="network-waterfall">
                network waterfall
              </LessonLink>{' '}
              lesson. When something only breaks on a real phone, connect it: Chrome on Android over USB with{' '}
              <Code>chrome://inspect</Code>, Safari on iOS from a Mac with Safari’s Develop menu.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Every page needs <meta name="viewport" content="width=device-width">; device mode with a phone preset shows when it’s missing.',
                'Reload after changing DPR, touch or the UA: images, media query listeners and UA checks often run only once, at load.',
                'Test touch layouts with touch on, not just a narrow window: pointer and hover media queries depend on it.',
                'Use device mode for layout, images and media queries; use a real phone for Safari, touch feel, scrolling, the keyboard, performance and the network.',
                'Throttle the CPU and network when judging speed: your desktop is many times faster than a mid-range phone.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Mobile CSS that never applies">
                Without the viewport tag, a phone lays the page out 980 px wide, so{' '}
                <Code>@media (max-width: 600px)</Code> never matches (quiz 3). A narrow desktop window doesn’t show
                this: it has no mobile flag. Only device mode with mobile on, or a real phone, does.
              </Trap>
              <Trap title="An iPhone preset is not Safari">
                It swaps the UA string; the engine stays Chromium. Safari-only APIs stay missing, Safari bugs don’t
                appear, and fonts, form controls, scroll bounce and the on-screen keyboard look like desktop Chrome.
                Use a real iPhone or Safari’s Responsive Design Mode on a Mac.
              </Trap>
              <Trap title="srcset picks by the pixels it needs">
                With width descriptors, the browser multiplies the slot width by the pixel ratio: 375 px × 2 needs 750
                pixels, so quiz 1 picks the 800w file. Check it at DPR 1, 2 and 3 before deciding which sizes to
                generate.
              </Trap>
              <Trap title="What the console shows">
                The sample is a small site served on localhost:5300 and opened in headless Edge.{' '}
                <Code>page.emulate()</Code> makes the device toolbar’s calls:{' '}
                <Code>Emulation.setDeviceMetricsOverride</Code> for width, mobile and DPR,{' '}
                <Code>Emulation.setTouchEmulationEnabled</Code> for touch and{' '}
                <Code>Emulation.setUserAgentOverride</Code> for the UA. Only Chromium runs here, so nothing printed is
                Safari’s output; this Edge reports 981 for a tagless page where the spec suggests 980.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The hero lists 400w and 800w files with sizes=100vw. Which does a 375 px phone at DPR 2 load?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The slot is 375 CSS pixels at ratio 2, so it needs 750 device pixels. 400w would be blurry, so the browser takes the 800w file."
              />
              <Quiz
                filename="predict.js"
                question="Does (hover: none) match on desktop, and after device mode turns touch on?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="On desktop the primary pointer is a mouse that can hover. With touch emulation the primary pointer is a finger, so hover: none matches and the rules inside it apply in place of :hover."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? It hides the long menu on phones with a max-width query; the page has no viewport tag."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. Without the viewport tag a phone lays the page out 981 px wide here, so the max-width: 600px query never matches and the menu stays. Add the viewport tag first, then check again in device mode."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
