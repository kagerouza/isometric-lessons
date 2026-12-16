import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ErrorsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="errors.js"
        steps={steps}
        outputTitle="nuxt"
        legend={[
          { swatch: 'bg-stack', label: 'throwing or in play now' },
          { swatch: 'bg-macro', label: 'at rest' },
          { swatch: 'bg-micro', label: 'handled, shown as meant' },
          { swatch: 'bg-webapi', label: 'an error, a failed request' },
          { swatch: 'bg-neutral', label: 'cleared' },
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
              Where an error is thrown decides what happens to it. <Code>createError</Code> makes an error with a{' '}
              <Term>status code</Term> and a message; thrown in a server route it becomes that route’s response, thrown
              in a page’s setup it replaces the page with <Code>app/error.vue</Code> and sets the status. A failed{' '}
              <Code>useFetch</Code> doesn’t throw at all: it fills <Code>error</Code> and the page renders normally.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Thrown in server/api">
                the route answers with the error’s status and message as JSON. The page that fetched it still answers
                200.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Thrown in page setup (server)">
                error.vue renders instead of the app, and the response gets the error’s status: a real 404 for crawlers.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Unhandled (a plain Error)">
                500, the visitor sees Server Error, and the details go to the server log only.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="showError / clearError">
                in the browser: show the error page on purpose, and leave it (optionally redirecting).
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Check error from useFetch and render it; a failed fetch is not an exception.',
                'Throw createError({ statusCode: 404 }) in setup when the thing the URL names doesn’t exist, so the response is a real 404.',
                'Write createError messages for the visitor: whatever you put in statusMessage or message is sent to the browser.',
                'Let unexpected errors stay unhandled (or log them yourself) instead of copying their message into createError.',
                'In the browser, errors thrown after the first load need fatal: true (or showError) to reach error.vue.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Rethrowing a caught error’s message">
                <Code>{'createError({ statusMessage: e.message })'}</Code> turns a hidden server detail into a public one.
                A database message often contains a host, a user or worse. See the{' '}
                <LessonLink course="sec" slug="secrets">
                  secrets lesson
                </LessonLink>
                .
              </Trap>
              <Trap title="A blank page after navigating">
                On the server every error is fatal. In the browser, an error thrown while navigating to a page is not
                fatal by default: it logs to the console and the page renders nothing. Add <Code>fatal: true</Code>.
              </Trap>
              <Trap title="JSON or HTML">
                Nuxt answers a page error with the HTML of error.vue only when the request accepts{' '}
                <Code>text/html</Code>, as browsers do. A bare <Code>curl</Code> or <Code>fetch</Code> gets JSON with the
                same status; that is why the driver sends the header.
              </Trap>
              <Trap title="What the console shows">
                The sample is built with real Nuxt 4.7 (production build), served by its Node server and opened in
                headless Edge. The <Code>server · </Code> block is Nitro’s own log of the unhandled error (the port is
                replaced with <Code>{'<port>'}</Code>). The build minifies Nuxt’s error class name, so the checker prints
                it as <Code>Error: No shop</Code>. The other lines come from <Code>run.js</Code>, the driver.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? What does a caller of /api/report get?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. createError sends its statusMessage to the caller, so the database user and password go to anyone who calls the route. Log the real error on the server and send a fixed message such as 'Report failed'."
              />
              <Quiz
                filename="predict.js"
                question="The signup API answers 409. What status does the page answer, and what does it show?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The page answers 200: useFetch caught the 409 and put it in error instead of throwing. The page shows the status and message from error. To fail the page itself, throw createError from setup."
              />
              <Quiz
                filename="predict.js"
                question="The visitor clicks through to a shop that doesn’t exist. What do they see?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Setup ran in the browser and threw, but a createError thrown in the browser isn’t fatal, so error.vue never shows: the console gets the error and the page is empty. Add fatal: true. A full load of /shop/9 would show the 404 page, because on the server every error is fatal."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
