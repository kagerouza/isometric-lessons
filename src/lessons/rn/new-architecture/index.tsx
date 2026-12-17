import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function NewArchitectureLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="new-architecture.jsx"
        steps={steps}
        outputTitle="react-native"
        legend={[
          { swatch: 'bg-stack', label: 'call or message in flight' },
          { swatch: 'bg-macro', label: 'at rest / waiting' },
          { swatch: 'bg-micro', label: 'answered / the fix' },
          { swatch: 'bg-webapi', label: 'no answer yet / missing' },
          { swatch: 'bg-neutral', label: 'idle' },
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
              JavaScript and native code live in different worlds. <Term>The old bridge sent messages</Term>: each call
              was turned into JSON, queued, sent across in batches, and answered later by another message.{' '}
              <Term>The New Architecture uses JSI</Term>, a C++ interface that lets native objects appear inside the JS
              engine, so JS can call them like functions and, where the module allows, get the answer on the same line.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Bridge">
                async only, every argument serialised, calls batched. Fine for “save this”, slow for “give me a value
                right now” or anything called every frame.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="JSI">
                direct calls into C++ host objects. TurboModules (native modules) and Fabric (the renderer) are built on
                it. Modules can expose synchronous methods, and load lazily when first looked up.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Lookups">
                <Code>TurboModuleRegistry.get(name)</Code> returns the module or <Code>null</Code>;{' '}
                <Code>getEnforcing(name)</Code> throws if it’s missing. The old <Code>NativeModules.X</Code> gives{' '}
                <Code>undefined</Code>.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Use getEnforcing for a module the app can’t run without, so a missing one fails at load, not mid-payment.',
                'Use get for optional modules and check for null before calling anything on it.',
                'Don’t call a native module on every frame or for every list row even with JSI: each call still crosses into C++.',
                'Synchronous native calls block the JS thread while they run; keep them short, and make slow work async.',
                'A library written for the old bridge may run through a compatibility layer; check it supports the New Architecture before adding it.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="null is not an error yet">
                <Code>get()</Code> returning <Code>null</Code> fails later, at the first method call, with a TypeError
                that doesn’t name the module (quiz 1).
              </Trap>
              <Trap title="Code written for the bridge">
                Code that read a value right after an async bridge call got its default, not the answer (quiz 2). Old
                code full of callbacks and promises is often shaped by that, not by the work.
              </Trap>
              <Trap title="What the console shows">
                The bridge and JSI are modelled in the sample: under Jest there is no native side, no C++ and no thread
                to cross to. <Code>TurboModuleRegistry</Code> and <Code>NativeModules</Code> are React Native 0.89’s
                real JavaScript with its test setup, which registers a few mock modules and not the ones in the quizzes.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.jsx"
                question="Would you approve this pull request? It unlocks the wallet with a Biometrics TurboModule, and the app has no such module registered. What happens?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. get() returned null, so the call fails with a TypeError that never mentions Biometrics. getEnforcing('Biometrics') would have thrown at startup with the module's name; if the module is optional, check for null and show another way in."
              />
              <Quiz
                filename="predict.jsx"
                question="Code written for the old bridge, modelled as in the lesson: it reads the width right after asking for it. How many columns does it lay out?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="0. The reply arrives on a later task, so width is still 0 when the next line runs. With the bridge, everything that needed the answer had to go inside the callback."
              />
              <Quiz
                filename="predict.jsx"
                question="The app has no Camera module. What do the old NativeModules and the TurboModuleRegistry give back?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="NativeModules.Camera is undefined and get('Camera') is null. Neither throws, so both need a check; only getEnforcing fails at the lookup."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
