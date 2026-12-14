import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Hermes". Technical terms (Hermes, hermesc, bytecode, Babel, preset, Metro, bundle, private
 * field, async arrow, strict mode, release build…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'node_modules-dakı compiler',
    caption:
      'React Native Hermes compiler-ini, hermesc-i, react-native paketinin içində gətirir. Release build onunla bundle-ını app quraşdırılmazdan əvvəl Hermes bytecode-una çevirir.',
  },
  {
    title: 'Əvvəlcədən compile et',
    caption:
      'compile mənbəni fayla yazır və onun üzərində hermesc işlədir. Telefon sonra bytecode yükləyir: açılışda nə parse, nə compile. Burada ok və ya ilk xəta çap olunur.',
  },
  {
    title: 'Əvvəl Babel işləyir',
    caption:
      'React Native-in bundler-i Metro hər faylı hermesc görməzdən əvvəl @react-native/babel-preset-dən keçirir. Nümunə ikisini də edir: hermesc mənbədə, sonra Babel-in çıxışında.',
  },
  {
    title: 'Optional chaining: qaydasındadır',
    caption: '?. və ?? yazıldığı kimi compile olunur. Hermes müasir sintaksisin çoxunu birbaşa dəstəkləyir.',
  },
  {
    title: 'Private field-lər: rədd',
    caption:
      'hermesc #n-i birbaşa rədd edir: “private properties are not supported”. Bu Hermes private class field-lərini compile edə bilmir.',
  },
  {
    title: 'Babel onları yenidən yazır',
    caption:
      'Preset #n-i helper çağırışları olan adi koda çevirir. Hermes onu etirazsız compile edir. Class eyni cür işləyir; sintaksis isə yoxa çıxır.',
  },
  {
    title: 'Async arrow-lar: eyni hekayə',
    caption:
      'Async arrow function yazıldığı kimi rədd olunur, Babel-dən sonra isə compile olunur. Async function declaration hər iki halda qaydasındadır (quiz 2).',
  },
  {
    title: 'with: ikisi də rədd edir',
    caption:
      'with-i həm hermesc, həm də hər faylı strict mode sayan Babel rədd edir. Build-in heç bir addımı onu işləyən bir şeyə çevirməyəcək.',
  },
  {
    title: 'Hermes Babel-in çıxışını compile edir',
    caption:
      'Babel-dən sonra heç bir # qalmır. Mənbən Hermes-in rədd etdiyi sintaksisi işlədə bilər, təki preset onu yenidən yazsın; preset-i keçən kodun, məsələn birbaşa hermesc-ə verilən faylın, belə sığortası yoxdur.',
  },
]

export const legend = [
  'indi işləyir',
  'sakit alət və ya mənbə',
  'compile olundu / yenidən yazıldı',
  'rədd edildi',
  'boş',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Hermes React Native-in default işlətdiyi JavaScript engine-dir. O, telefonlar üçün qurulub:{' '}
          <Term>release build bundle-ını əvvəlcədən Hermes bytecode-una compile edir</Term>, ona görə app JavaScript-i
          parse və ya compile etmədən açılır. Compiler, hermesc, müasir sintaksisin hər parçasını qəbul etmir, ona görə{' '}
          <Term>Metro əvvəl Babel işlədir</Term> və @react-native/babel-preset Hermes-in compile edə bilmədiyini onun
          bacardığı koda yenidən yazır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Yazıldığı kimi compile olunur">
            optional chaining, <Code>??</Code>, destructuring və rest, <Code>for…of</Code>, generator-lar,{' '}
            <Code>async function</Code> declaration-ları.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Bu hermesc rədd edir">
            private <Code>#field</Code>-lər, async arrow function-lar və <Code>class</Code> sintaksisinin özü. Preset
            hamısını yenidən yazır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Hamı rədd edir">
            <Code>with</Code>: Hermes onu compile etmir, Babel isə strict mode-da rədd edir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            '@react-native/babel-preset-i babel.config.js-də saxla; onu “Hermes-ə lazım olan qədər” kəsmə.',
            'Hermes-ə Metro-suz çatan hər JavaScript (inject olunan script, əl ilə qurulmuş bundle) artıq hermesc üçün kifayət qədər sadə olmalıdır.',
            'Release bundle-ı CI-da qur ki, Hermes-in rədd etdiyi sintaksis release-də yox, pull request-də düşsün.',
            'hermesc xətasını ilk sətrindən oxu: o, konstruksiyanı və dayandığı sətir və sütunu göstərir.',
            'Node və ya brauzer işlətdiyi üçün xüsusiyyətin işlədiyini güman etmə; Hermes ayrı engine-dir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="“Hermes müasir JS işlədir”">
            Əsasən, amma tam yox. Preset-i çıxar, static field-i olan adi class belə compile olunmur (quiz 1).
          </Trap>
          <Trap title="Async: arrow-lar və declaration-lar">
            <Code>async function f()</Code> yazıldığı kimi compile olunur, <Code>async () =&gt; …</Code> isə yox (quiz
            2). Preset ilə ikisi də işləyir, ona görə bunu nadir hallarda görürsən.
          </Trap>
          <Trap title="Console nə göstərir">
            hermesc react-native/sdks-dəki real compiler-dir (burada Windows build-i; macOS və Linux özününkünü
            gətirir). O, yalnız compile edir: bu nümunədə Hermes VM yoxdur, ona görə Hermes-də heç nə işləmir. Babel
            çıxışı real @react-native/babel-preset-dən gəlir. Sonrakı Hermes versiyası daha çoxunu qəbul edə bilər, ona
            görə öz React Native versiyanın gətirdiyi hermesc ilə yoxla.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.jsx"
            question="Bu pull request-i approve edərdinmi? O, release build-lərdə Babel-i ötürür və kodu yazıldığı kimi hermesc-ə verir, çünki “Hermes müasir JS işlədir”. hermesc Cart haqqında nə deyir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Bu hermesc static field-i olan class-ı yazıldığı kimi rədd edir (“invalid statement encountered.”), private field-lər və async arrow-lar da eyni cür düşərdi. O kodu compile olunan edən Babel-dir; preset-i saxla."
          />
          <Quiz
            filename="predict.jsx"
            question="Üç sətir Babel-siz, birbaşa hermesc ilə compile olunur. Hansıları compile olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Optional chaining və async function declaration compile olunur; async arrow rədd edilir. Metro ilə Babel arrow-u yenidən yazır və üçü də işləyir."
          />
          <Quiz
            filename="predict.jsx"
            question="Private #code-u olan class əvvəl preset-dən, sonra hermesc-dən keçir. # qalırmı və compile olunurmu?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Heç bir # qalmır və compile olunur: preset private field-i Hermes-in qəbul etdiyi helper çağırışlarına yenidən yazdı."
          />
        </div>
      </Section>
    </Article>
  )
}
