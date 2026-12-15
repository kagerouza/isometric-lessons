import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function WebVitalsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="web-vitals.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in focus this step' },
          { swatch: 'bg-macro', label: 'reserved space / main thread' },
          { swatch: 'bg-micro', label: 'LCP candidate, good score' },
          { swatch: 'bg-webapi', label: 'shifted, slow, poor score' },
          { swatch: 'bg-neutral', label: 'plain page box' },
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
              The Core Web Vitals are three questions about what a visitor sees, each answered by entries the browser
              records as the page lives. A <Code>PerformanceObserver</Code> receives them;{' '}
              <Code>buffered: true</Code> replays the ones from before your script ran. Each metric is reported per
              page view and judged at the 75th percentile of real visits, so lab runs like this one explain a number
              but don’t replace field data.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="LCP: did the main content show up?">
                <Term>Largest Contentful Paint</Term>: when the largest image or text block in the viewport was
                painted. Each time something larger paints, a new <Code>largest-contentful-paint</Code> entry arrives;
                the last one before the first input wins. Good: ≤ 2.5 s.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="CLS: did things jump?">
                <Term>Cumulative Layout Shift</Term>: every unexpected move of a visible box is a{' '}
                <Code>layout-shift</Code> entry scored impact × distance. CLS is the worst burst (session window) of
                those scores. Shifts within 500 ms of an input are excluded (<Code>hadRecentInput</Code>). Good: ≤ 0.1.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="INP: did it answer when I clicked?">
                <Term>Interaction to Next Paint</Term>: for each click, tap or key press, the time from the input to
                the next frame painted after its handlers ran. The page’s INP is roughly its worst interaction. Good:
                ≤ 200 ms.
              </KeyItem>
            </KeyList>
            <p>
              What a frame needs and when the browser can paint is the subject of the CSS course’s{' '}
              <LessonLink course="css" slug="frame-lifecycle">
                frame lifecycle
              </LessonLink>{' '}
              lesson; finding the task that blocked it is{' '}
              <LessonLink course="debug" slug="long-tasks">
                Long tasks
              </LessonLink>{' '}
              in the Debugging course.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'LCP: make the main image or heading part of the first HTML, preload its image, and don’t hide it behind client-side rendering.',
                'CLS: give images and embeds width and height (or aspect-ratio), reserve slots for ads and banners, and insert late content below what the reader is looking at.',
                'Animate with transform and opacity: they move pixels without moving boxes, so they never count as layout shifts.',
                'INP: keep handlers short. Do the visible update first, then yield before the heavy work (await scheduler.yield(), or setTimeout after a requestAnimationFrame).',
                'Measure in the field with the web-vitals library or the Chrome UX Report; use the lab to find out why.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="This INP is a model">
                Real INP comes from <Code>event</Code> timing entries, and the browser creates those only for trusted
                input: a real mouse, finger or key. <Code>el.click()</Code> creates none (an event observer on a test
                page recorded nothing for it), and the checker can’t press keys. So the sample times click → next{' '}
                <Code>requestAnimationFrame</Code>, which has the same shape: input, handler, frame.
              </Trap>
              <Trap title="A big box is not big content">
                The 400px story div never became the LCP: only the text painted in it counts, and “story” is one small
                word. A hero background set in CSS is also ignored unless it is an image the browser can see.
              </Trap>
              <Trap title="Lab numbers vary">
                Times depend on the machine and on what else is running. The sample prints buckets, <Code>{'< 1 s'}</Code> and{' '}
                <Code>{'> 200 ms'}</Code>, and was run three times; only output that held on every run is shown.
              </Trap>
              <Trap title="Background tabs">
                A page loaded in a background tab paints late, which makes its LCP look terrible. The web-vitals library
                ignores those loads; a hand-rolled observer won’t.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="like() updates the count, then schedules the 250 ms of work with requestAnimationFrame + setTimeout. What is logged?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The handler itself is tiny, so the next frame is free to paint the new count right away. The busy work runs in a task queued after that frame. Same total work, but the interaction no longer waits for it."
              />
              <Quiz
                filename="predict.html"
                question="The same box moves down 150px twice: first with transform, then with margin-top. What is logged?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="transform moves the painted pixels without changing layout, so no layout-shift entry is recorded. margin-top moves box a and pushes box b too: a real shift, scored over 0.1."
              />
              <Quiz
                filename="predict.html"
                question="A big headline paints first; a smaller paragraph is added half a second later. How many LCP entries arrive?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="A new largest-contentful-paint entry is only recorded when something larger than the current candidate paints. The paragraph is smaller than the 80px headline, so the h1 stays the LCP and there is one entry."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
