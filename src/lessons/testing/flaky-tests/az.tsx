import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Flaky tests". Technical terms (test, state, module, runner, describe, beforeEach, retry,
 * shuffle, CI, seed…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Proses üçün bir cart',
    caption:
      'Module cart-ını faylın yuxarısındakı dəyişəndə saxlayır. Prosesdəki hər test onu paylaşır, test hansı faylda və ya describe blokunda olursa olsun.',
  },
  {
    title: 'Run 1: əvvəlcə boş',
    caption: 'Birinci run-da “starts empty” əvvəl gedir. Cart həqiqətən boşdur, count() 0-dır və test keçir.',
  },
  {
    title: 'Test arxasınca qələm qoyur',
    caption:
      '“adds an item” qələm əlavə edir və 1 yoxlayır. O da keçir, amma test bitəndə qələm hələ cart-dadır. Ondan sonra heç nə təmizləmir.',
  },
  {
    title: 'Run 2: eyni test-lər, başqa sıra',
    caption:
      'İkinci run təzə prosesdən başlayır, cart yenə boşdur. Bu dəfə test-lər əks sırada işləyir: filter, yeni test və ya shuffle bunu edə bilər.',
  },
  {
    title: 'Qələm əvvəl girir',
    caption: '“adds an item” indi birinci işləyir. Keçir və yenə qələmi ortaq cart-da qoyur.',
  },
  {
    title: 'Qırmızı, kod isə qaydasındadır',
    caption:
      '“starts empty” qələmi tapır və fail olur: expected 0, got 1. Module-da heç nə səhv deyil. Test ondan əvvəl işləyənə görə fail oldu.',
  },
  {
    title: 'Flaky gizli input deməkdir',
    caption:
      'Hər test təklikdə düzdür. Birlikdə isə sıradan asılıdırlar, bu da heç birinin içində olmayan input-dur. Yaşıl olana qədər təkrar run etmək onu gizlədir; sıra dəyişəndə geri qayıdır.',
  },
  {
    title: 'Hər test-dən əvvəl reset',
    caption:
      'Düzəliş beforeEach(reset)-dir: run başına bir dəfə yox, hər test-dən əvvəl təzə cart. Eyni test-lər, fail olan sırada.',
  },
  {
    title: 'Qələm yenə girir',
    caption: '“adds an item” qələmini əlavə edir və əvvəlki kimi keçir.',
  },
  {
    title: 'Və növbəti test-dən əvvəl silinir',
    caption:
      'beforeEach “starts empty” işləməzdən əvvəl cart-ı boşaldır, ona görə o bu sırada da, istənilən başqa sırada da keçir. İndi hər test asılı olduğu hər şeyi özü qurur.',
  },
]

export const legend = [
  'indi işləyir',
  'ortaq state, dayanıqda',
  'düzünü deyən yoxlama / təmiz state',
  'qalıq state / kodun qazanmadığı nəticə',
  'hələ işləməyib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Flaky test</Term> eyni kodla gah keçir, gah fail olur. Bunda təsadüfi heç nə yoxdur: nəticə test-in
          idarə etmədiyi input-dan asılıdır. Adi gizli input-lar başqa test-in qoyduğu state, test-lərin sırası, bir işin
          nə qədər çəkdiyi, saat və random dəyərlərdir. Input-u tap və test-i ona sahib et; heç vaxt yaşıl olana qədər
          təkrar run etmə.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Ortaq state">
            module dəyişənləri, singleton-lar, bir test-dən uzun yaşayan database və ya fayllar. Test təklikdə keçir,
            başqasından sonra isə fail olur, ya da əksinə.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Vaxt">
            laptop-unda kifayət edən, məşğul CI runner-də isə qısa qalan sleep, ya da adətən bir sırada bitən iki async
            addım. Neçə çəkəcəyini təxmin etmə, işin özünü await et.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Saat və təsadüf">
            <Code>Date.now()</Code>, <Code>new Date()</Code> və <Code>Math.random()</Code> hər run-ı fərqli test-ə
            çevirir. Onları parametr kimi ötür, fake et və ya seed et, test fail olanda seed-i çap et.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Düzəliş">
            hər test lazım olan state-i özü qurur (<Code>beforeEach</Code>, təzə obyekt, rollback olunan transaction),
            gözlədiyi şeyi await edir, vaxtı və təsadüfü input kimi alır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'State-i fayl başına bir dəfə (before) yox, hər test-dən əvvəl (beforeEach) reset et və heç vaxt başqa test-in işlədiyinə güvənmə.',
            'Təzə obyektləri beforeEach-də qur; spread ilə kopya yenə də daxili array və obyektləri orijinalla paylaşır.',
            'Sleep-ləri real hadisəni await etməklə əvəz et: promise, callback, deadline-lı polling helper.',
            'Saatı və random mənbəyi inject et və ya seed et, seed-i failure mesajında çap et.',
            'Suite-ə güvənməzdən əvvəl test-ləri başqa sırada və bir-bir işlət; yalnız başqasından sonra keçən test sınıqdır.',
            'Flaky test-i keçirmək üçün retry əlavə etmə. Retry bəzən görünən real bug-ı yaşıl build-ə çevirir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Retry-lar real yarışları gizlədir">
            Jest-in <Code>jest.retryTimes</Code>-ı, Playwright-ın <Code>retries</Code>-ı və CI-ın “rerun failed jobs”-u
            beş run-dan birində fail olan test-i yaşıla çevirir. Yarış test-də yox, koddadırsa, istifadəçilər onu beş
            request-dən birində görür.
          </Trap>
          <Trap title="Paralel fayllar database-i paylaşır">
            Test runner-lər faylları paralel işlədir. Eyni cədvələ yazan iki fayl hər biri öz arxasınca təmizləsə də bir-
            biri ilə yarışır. Hər fayla öz database-ini və ya schema-sını ver, ya da hər test-dən sonra rollback olunan
            transaction işlət (bax:{' '}
            <LessonLink course="testing" slug="real-database">
              real database ilə test
            </LessonLink>
            ).
          </Trap>
          <Trap title="Yalnız gecə yarısı fail olur">
            Tarixləri <Code>new Date()</Code>-dən quran test-lər ay sonunda, 29 fevralda, yay vaxtına keçiddə və başqa
            saat qurşaqlarında sınır. Sabit tarix işlət (bax:{' '}
            <LessonLink course="testing" slug="testing-time">
              vaxtı test etmək
            </LessonLink>
            ).
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node 26-da node:test ilə işləyir. İki sıra iki describe bloku kimi yazılıb ki, output hər run-da eyni
            olsun; hər blokun before(reset)-i təzə prosesi əvəz edir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu test-i approve edərdinmi? Arxa planda save üçün 50 ms gözləyir. Runner nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Sleep disk-in nə qədər çəkdiyinə dair təxmindir. 10 ms-də kifayət edir, 80 ms-də isə qısadır, ona görə eyni test local-da keçir, məşğul CI runner-də fail olur. save() promise qaytarsın və onu await et."
          />
          <Quiz
            filename="predict.js"
            question="Test saatdan seed olunmuş təsadüfi kod seçir. Üç CI run. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="İki run etibarlı kod seçir və keçir; üçüncüsü FREE seçir və bug-ı tapır. Bug həmişə orada idi, amma təsadüfi seçim onu yalnız bəzən tapırdı. Hər kodu test et, ya da sabit seed ilə çoxlu dövr et."
          />
          <Quiz
            filename="predict.js"
            question="beforeEach hər test-ə təzə user verir. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Spread user-i kopyalayır, amma roles hər kopyada eyni array-dir, ona görə grant admin-in push-u base-ə çatır. Fixture-u beforeEach-də sıfırdan qur və ya structuredClone(base) işlət."
          />
        </div>
      </Section>
    </Article>
  )
}
