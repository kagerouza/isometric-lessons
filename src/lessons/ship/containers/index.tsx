import { LessonPlayer } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  LessonLink,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, DOCKERFILE, steps } from './steps'

export default function ContainersLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="containers.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'a layer built now' },
          { swatch: 'bg-macro', label: 'a file or image at rest' },
          { swatch: 'bg-micro', label: 'reused from the cache / safe to ship' },
          { swatch: 'bg-webapi', label: 'rebuilt for nothing / a leaked secret' },
          { swatch: 'bg-neutral', label: 'idle, not built yet' },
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
              An image is a <Term>stack of layers</Term>, one per Dockerfile line that changes the filesystem, each a
              saved archive of what that line changed. The builder reuses a layer when its inputs match an earlier
              build: the same parent layer, the same line and, for <Code>COPY</Code>, the same file contents. The
              first line whose inputs differ is rebuilt, and so is <Term>every line after it</Term>, because their
              parent changed. So a Dockerfile is ordered by how often things change, and only the last stage is what
              ships.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Cache hit">
                same parent, same line, same copied bytes. A <Code>RUN</Code> line is keyed by its text only: the
                builder doesn’t know that <Code>npm ci</Code> would download something different today.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Order">
                base image, system packages, the manifest and lockfile, the install, then the source and the build. A
                code change then reruns only the last two lines.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Stages">
                <Code>FROM … AS build</Code> does the heavy work; the final <Code>FROM</Code> starts clean and takes only
                what it names with <Code>COPY --from=build</Code>. Compilers, devDependencies and the source stay behind.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Layers keep everything">
                <Code>rm</Code> in a later line adds a layer that hides the file. The earlier layer still has it, and
                anyone who pulls the image can unpack it (<Code>docker save</Code>, then untar).
              </KeyItem>
            </KeyList>
            <p>The real Dockerfile the model stands for:</p>
            <pre className="overflow-x-auto rounded-lg bg-surface-2 p-4 font-mono text-[0.85em] leading-relaxed text-ink">{DOCKERFILE}</pre>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Copy package.json and the lockfile, install, and only then copy the source.',
                'Keep a .dockerignore with .git, .env, .npmrc and node_modules: smaller context, stable cache, nothing secret copied by COPY . .',
                'Build in one stage and ship from a slim one that copies only the output and installs production dependencies.',
                'Pass build secrets with RUN --mount=type=secret. Never COPY them, never pass them as ARG or ENV: those are saved in the image.',
                'Put lines that change on every commit (ARG GIT_SHA, LABEL revision) at the end of the last stage.',
                'Pin the base image (node:20.11-slim, or by digest) so a rebuild next month starts from the same layers.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Deleting in the same RUN is not enough">
                <Code>RUN npm ci && rm .npmrc</Code> keeps the file out of that layer only if it arrived in the same
                line. If a <Code>COPY</Code> brought it in, that <Code>COPY</Code> is its own layer, and it keeps the
                token (quiz 1).
              </Trap>
              <Trap title="A sha near the top rebuilds everything">
                An <Code>ARG</Code> used in an early line makes that line’s text differ on every commit, so every layer
                below it misses the cache, <Code>npm ci</Code> included (quiz 2).
              </Trap>
              <Trap title="Cached forever">
                <Code>RUN apt-get update</Code> or <Code>RUN curl …/latest</Code> is cached by its text, so the image
                keeps last month’s packages until something above it changes. Pin versions, or rebuild with{' '}
                <Code>--no-cache</Code> on a schedule.
              </Trap>
              <Trap title="What the console shows">
                Docker isn’t run here. The builder is a model of Docker’s (BuildKit’s) layer cache: each layer’s id
                hashes its parent’s id, its line and the files it copies with sha256. Real Docker keeps a cache key
                and a content digest separately, and the sizes are made-up round numbers. Secrets in the shipped
                bundle itself are in{' '}
                <LessonLink course="ship" slug="secrets-in-the-build">
                  Secrets baked into the build
                </LessonLink>
                , and secrets in code and logs in Security’s{' '}
                <LessonLink course="sec" slug="secrets">
                  Secrets
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this Dockerfile change? It copies the registry token in only for npm ci and deletes it in the same RUN line. Which layers hold .npmrc, and is it in the image?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. COPY .npmrc . is a layer of its own (3), and the rm in the next line only hides it. Then COPY . . copies it again into layer 5, because nothing ignores it, so it is even in the final files. Mount the token with RUN --mount=type=secret and list .npmrc in .dockerignore."
              />
              <Quiz
                filename="predict.js"
                question="The Dockerfile stamps the commit sha into a label near the top. Two docs-only commits are built one after the other. What runs?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Both builds run npm ci and the build. The LABEL line’s text includes the sha, so its layer id changes on every commit, and every layer below it gets a new parent. Move the ARG and LABEL to the end of the last stage."
              />
              <Quiz
                filename="predict.js"
                question="A two-stage build is released three times: first, after a change to app.js, then after a change to package.json. What runs in the build stage | the final stage?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="A code change reruns only npm run build. The final stage’s npm ci --omit=dev is cached because its manifest didn’t change; COPY dist only copies. A dependency change reruns the install in both stages."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
