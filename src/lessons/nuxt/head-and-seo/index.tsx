import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function HeadAndSeoLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="head-and-seo.js"
        steps={steps}
        outputTitle="nuxt"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a call or tag at rest' },
          { swatch: 'bg-micro', label: 'in the server HTML' },
          { swatch: 'bg-webapi', label: 'missing until the browser runs' },
          { swatch: 'bg-neutral', label: 'not there' },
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
              Search engines, chat apps and social sites read your page’s <Code>{'<head>'}</Code> to list it and draw a
              preview. Most of them never run your JavaScript, so what counts is the HTML the server sends.{' '}
              <Code>useHead</Code> and <Code>useSeoMeta</Code> add tags to that HTML when they run during the server
              render, which means while a component’s <Term>setup</Term> runs. Anything that sets head tags later (in{' '}
              <Code>onMounted</Code>, after a browser-only fetch) changes the tab title for people, and nothing for
              crawlers.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Set in setup">
                calls at the top level of setup run on the server and land in the HTML; the browser keeps them in sync
                after navigation.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="titleTemplate">
                one template in <Code>app.vue</Code> turns every page’s title into “title · Shop”, and gives pages
                without one a default.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Deepest wins">
                when several components set the same tag, the one rendered last (the page, a child inside it) wins, and
                the HTML still holds one <Code>{'<title>'}</Code> and one description.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Later is invisible">
                <Code>onMounted</Code> and <Code>{'server: false'}</Code> fetches only run in the browser: their tags never
                reach the server HTML.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Call useHead or useSeoMeta at the top of a page’s setup, never inside onMounted or an event handler.',
                'If the title comes from data, fetch it with useFetch (on the server) and pass a getter: title: () => data.value?.name.',
                'Put the site-wide titleTemplate and defaults in app.vue, and let pages override them.',
                'Give every shareable page og:title, og:description and og:image (an absolute URL in production).',
                'Check what a crawler sees by requesting the page without JavaScript (curl, or view-source), not in the dev tools.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="It looks right in the tab">
                A title set in <Code>onMounted</Code> appears in the browser tab a moment after load, so it passes a
                quick manual check. Only the raw HTML shows it’s missing for crawlers.
              </Trap>
              <Trap title="Components overwrite the page">
                A widget deep in the page that calls <Code>useSeoMeta</Code> overrides the page’s description, because it
                renders later. Keep head tags in pages and layouts.
              </Trap>
              <Trap title="Relative og:image">
                Preview bots fetch the image from their own servers, so <Code>/img/tea.png</Code> needs your domain in
                front in production. Set the site URL once and build absolute URLs from it.
              </Trap>
              <Trap title="What the console shows">
                The sample is built with real Nuxt 4.7 (production build) and served by its Node server.{' '}
                <Code>run.js</Code> reads each page’s raw HTML (what a crawler gets) and prints the title and og:image it
                finds, or <Code>none</Code>; then it opens /jam in headless Edge and reads <Code>document.title</Code>.
                The <LessonLink course="nuxt" slug="usefetch-and-keys">useFetch lesson</LessonLink> covers server-side
                data.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this SEO change? What title is in the server HTML?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. server: false means the product is only fetched in the browser, so on the server data is null and the title falls back to Shop. Crawlers index Shop. Drop server: false so the title exists in the server render."
              />
              <Quiz
                filename="predict.js"
                question="app.vue and the page both set a title. How many <title> tags are in the HTML, and which?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The head manager keeps one tag per kind and the later, deeper call wins: the page renders inside app.vue, so Home replaces Shop. There is still only one <title>."
              />
              <Quiz
                filename="predict.js"
                question="A component inside the page also sets a description. Which one ends up in the HTML?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="One description, and it’s the component’s: Rating renders after the page’s setup, so its useSeoMeta overrides the page’s. Head tags belong in pages and layouts."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
