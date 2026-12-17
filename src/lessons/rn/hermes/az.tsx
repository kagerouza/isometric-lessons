import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Hermes". Technical terms (Hermes, hermesc, bytecode, Babel, preset, Metro, bundle, private
 * field, async arrow, async generator, regex, flag, strict mode, release build…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'node_modules-dakı compiler',
    caption:
      'React Native 0.89 Hermes compiler-ini, hermesc-i, ayrıca paketdə gətirir: hermes-compiler. Release build onunla bundle-ını app quraşdırılmazdan əvvəl Hermes bytecode-una çevirir.',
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
    title: 'Private field-lər: yazıldığı kimi compile olunur',
    caption:
      'Bu hermesc #n-i birbaşa compile edir, preset isə #-i yerində saxlayır (son sətir bunu təsdiqləyir). Köhnə Hermes private field-ləri rədd edirdi və preset onları yenidən yazırdı.',
  },
  {
    title: 'Async: qaydasındadır, yenə də yenidən yazılır',
    caption:
      'hermesc async arrow-u yazıldığı kimi compile edir. Preset onu yenə də function* generator-a çevirir (son sətir bunu təsdiqləyir). Hər iki variant compile olunur.',
  },
  {
    title: 'Async generator-lar: Babel səni xilas edir',
    caption:
      'hermesc async function*-ı yazıldığı kimi rədd edir: “async generators are unsupported”. Preset onu yenidən yazır və Babel-in çıxışı compile olunur.',
  },
  {
    title: 'v flag-ı: heç kim yenidən yazmır',
    caption:
      'Regex-in v flag-ını hermesc rədd edir, preset isə onu toxunmadan buraxır. Release build-in hermesc addımında, Babel heç nə demədikdən sonra düşür.',
  },
  {
    title: 'with: ikisi də rədd edir',
    caption:
      'with-i həm hermesc, həm də hər faylı strict mode sayan Babel rədd edir. Build-in heç bir addımı onu işləyən bir şeyə çevirməyəcək.',
  },
  {
    title: 'Öz hermesc-inlə yoxla',
    caption:
      '# saxlanıldı, async isə yenə function*-a çevrildi: preset Hermes-i dəqiq izləmir. Async generator-u yenidən yazdı, v flag-ını isə buraxdı. Bunu yalnız React Native versiyanın gətirdiyi hermesc deyə bilər.',
  },
]

export const legend = [
  'indi işləyir',
  'sakit alət, mənbə və ya çıxış',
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
          parse və ya compile etmədən açılır. Ondan əvvəl <Term>Metro hər faylı Babel-dən keçirir</Term> və
          @react-native/babel-preset bəzi sintaksisi yenidən yazır. Bu ikisi tam üst-üstə düşmür: preset bu hermesc-in
          artıq compile etdiyi şeyləri yenidən yazır, rədd etdiyi şeyləri isə buraxır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Yazıldığı kimi compile olunur">
            private <Code>#field</Code>-lər (preset <Code>#</Code>-i saxlayır), async arrow function-lar (preset onları
            yenə də <Code>function*</Code>-a çevirir).
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Rədd edilir, preset yenidən yazır">
            async generator-lar (<Code>async function*</Code>): hermesc “async generators are unsupported” deyir;
            Babel-dən sonra compile olunur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Rədd edilir, olduğu kimi keçir">
            regex-in <Code>v</Code> flag-ı: Babel onu saxlayır, hermesc isə “Invalid regular expression: Invalid
            flags” ilə düşür.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Hamı rədd edir">
            <Code>with</Code>: hermesc onu dəstəkləmir, Babel isə strict mode-da rədd edir.
          </KeyItem>
        </KeyList>
        <p>
          Hermes durmadan yetişir. Köhnə Hermes versiyaları private field-ləri rədd edirdi və preset onları yenidən
          yazırdı; React Native 0.89-dakı Hermes onları compile edir, preset isə artıq onlara toxunmur. Hermes-in nəyi
          rədd etdiyinin siyahısı hər upgrade-də köhnəlir: öz versiyanın gətirdiyi hermesc ilə yoxla.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            '@react-native/babel-preset-i babel.config.js-də saxla; o, async generator-lar kimi Hermes-in rədd etdiyi sintaksisi hələ də yenidən yazır.',
            'Babel-dən keçmək hermesc-dən keçmək deyil: preset hermesc-in rədd etdiyi bəzi sintaksisi buraxır (regex-in v flag-ı).',
            'Release bundle-ı CI-da qur ki, Hermes-in rədd etdiyi sintaksis release-də yox, pull request-də düşsün.',
            'Hermes-ə Metro-suz çatan hər JavaScript (inject olunan script, əl ilə qurulmuş bundle) artıq hermesc üçün kifayət qədər sadə olmalıdır.',
            'React Native upgrade-indən sonra nəyin ətrafında işlədiyini yenidən yoxla: yeni hermesc onu compile edə bilər.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="“Hermes artıq müasir JS işlədir”">
            Əvvəlkindən çoxunu, amma hamısını yox. Static və <Code>#</Code> field-lər yazıldığı kimi compile olunur (quiz
            2), amma <Code>async *pages()</Code> metodu əlavə et, hermesc bütün faylı rədd edir (quiz 1).
          </Trap>
          <Trap title="Babel Hermes üçün sintaksis yoxlaması deyil">
            Preset yalnız plugin-lərinin bildiyini yenidən yazır. <Code>/…/v</Code> regex-i dəyişmədən çıxır və
            hermesc-də düşür (quiz 3).
          </Trap>
          <Trap title="Console nə göstərir">
            hermesc React Native 0.89-un işlətdiyi hermes-compiler paketindəki real compiler-dir (burada Windows build-i;
            macOS və Linux özününkünü gətirir). O, yalnız compile edir: bu nümunədə Hermes VM yoxdur, ona görə Hermes-də
            heç nə işləmir. Babel çıxışı default Hermes profili ilə real @react-native/babel-preset-dən gəlir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.jsx"
            question="Bu pull request-i approve edərdinmi? O, release build-lərdə Babel-i ötürür və kodu yazıldığı kimi hermesc-ə verir, çünki “Hermes müasir JS işlədir”. hermesc Feed haqqında nə deyir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Static field və #page field bu hermesc üçün qaydasındadır, async generator metodu isə yox. Metro ilə preset onu yenidən yazır və fayl compile olunur; Babel-siz release build düşür. Preset-i saxla."
          />
          <Quiz
            filename="predict.jsx"
            question="Üç sətir Babel-siz, birbaşa hermesc ilə compile olunur. Hansıları compile olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Static private field və async arrow yazıldığı kimi compile olunur; async generator rədd edilir. Metro ilə preset generator-u yenidən yazır və üçü də işləyir."
          />
          <Quiz
            filename="predict.jsx"
            question="v flag-ı olan regex əvvəl preset-dən, sonra hermesc-dən keçir. /v hələ də yerindədirmi və compile olunurmu?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Preset regex-ə toxunmur, hermesc isə flag-ı rədd edir. Babel-in təmiz keçməsi Hermes-in nəticəni compile edəcəyi barədə heç nə demir."
          />
        </div>
      </Section>
    </Article>
  )
}
