import type { StepCopy } from '../../../components/LessonPlayer'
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
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Coverage vs confidence". Technical terms (coverage, mutant, mutation testing, branch, test,
 * suite, assertion, boundary…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bug-ı olan boundary',
    caption:
      '50 və daha böyük sifarişlər pulsuz çatdırılır. Kod isə total > 50 yazır, ona görə düz 50-lik sifariş 5 ödəyir. Kiçik bir sayğac hər çağırışın hansı branch-a getdiyini yazır.',
  },
  {
    title: 'İki test, hər iki branch',
    caption:
      'Zəif suite 100-ü (pulsuz) və 10-u (5 ödəyir) yoxlayır. Hər iki cavab düzdür və iki çağırış birlikdə hər iki branch-dan keçir.',
  },
  {
    title: 'Coverage: 100%',
    caption:
      'Hər branch işlədi, ona görə coverage aləti 100% göstərir. Bu rəqəm nəyin işlədiyini sayır, nəyin yoxlandığını yox. Burada heç kim 50-ni soruşmayıb.',
  },
  {
    title: 'Mutant düzəlt',
    caption:
      'Mutation testing əks sualı verir: kod bir az səhv olsaydı, test bunu görərdimi? Birinci mutant > işarəsini >= ilə əvəz edir, cəmi bir simvol.',
  },
  {
    title: 'Mutant sağ qalır',
    caption:
      'Zəif suite-i ona qarşı işlət: 100 yenə 0, 10 yenə 5 verir. Heç bir test fail olmur, deməli suite > ilə >=-ni ayırd edə bilmir. Kodda hansı olsa, yoxlanmayıb.',
  },
  {
    title: 'Digərləri ölür',
    caption:
      'Həmişə 5 qaytaran və ya > işarəsini <-ə çevirən mutant 100 üçün səhv cavab verir, test fail olur: o mutant-lar öldürülür. Qorunmayan yalnız boundary-dir.',
  },
  {
    title: 'Boundary-ni test et',
    caption:
      'Sağ qalan mutant hara baxmağı göstərir. Boundary suite düz 50-ni yoxlayır və real kod 5 cavab verir. 100% coverage-in yanından keçdiyi bug tutuldu.',
  },
  {
    title: 'Və bir az aşağısı',
    caption: '49 düz olaraq 5 ödəyir. Boundary-nin iki tərəfi lazımdır: qaydanın başladığı dəyər və ondan bir əvvəlki.',
  },
  {
    title: 'Coverage boşluq tapır, sübut yox',
    caption:
      'Aşağı coverage nəyinsə test olunmadığını deyir. Yüksək coverage yoxlamalar barədə heç nə demir. Sağ qalan mutant test-lərinin bərkitmədiyi sətri dəqiq göstərir.',
  },
]

export const legend = ['indi işləyir', 'test-in saxladığı dəyər', 'doğru deyən yoxlama', 'bug / kodun qazanmadığı pass']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Coverage aləti test-lər işləyərkən hansı sətir və branch-ların icra olunduğunu yazır. Nəyinsə
          yoxlanıb-yoxlanmadığını görə bilmir. <Term>100% coverage</Term> hər sətrin ən azı bir dəfə işlədiyi deməkdir:
          coverage-siz sətir mütləq test olunmayıb, amma coverage-li sətir də vacib olan hər mənada test olunmamış ola
          bilər. Test-lərin nəyi yoxladığını ölçmək üçün kodu qəsdən dəyiş və hansısa test-in fail olub-olmadığına bax.
          Bu, <Term>mutation testing</Term>-dir: hər kiçik dəyişiklik bir mutant-dır, fail olan test onu öldürür, sağ
          qalan mutant isə heç nəyin bərkitmədiyi davranışı göstərir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Coverage var, yoxlama yox">
            zəif suite <Code>shipping()</Code>-in hər iki branch-ını işlədir, amma qaydanın dəyişdiyi 50-ni heç
            soruşmur. Coverage 100% göstərir, bug isə production-a gedir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Öldürülmüş mutant">
            test-i fail edən dəyişiklik. <Code>always 5</Code> və{' '}
            <Code>
              {'>'} to {'<'}
            </Code>{' '}
            öldürülür: suite o bug-ları görərdi.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Sağ qalan mutant">
            <Code>
              {'>'} to {'>='}
            </Code>{' '}
            davranışı dəyişir, heç bir test fail olmur. Suite ikisini ayırd edə bilmir, ona görə kodda hansının olduğu
            təsadüfdür.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Düzəliş">
            davranışın dəyişdiyi dəyəri və ondan bir əvvəlkini test et (50 və 49). Hara baxmağı sağ qalan mutant
            göstərdi.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Coverage-i nəyin mütləq test olunmadığının siyahısı kimi oxu, nəyinsə nə qədər yaxşı test olunduğunun balı kimi yox.',
            'Vacib bir sətir üçün soruş: bu səhv olsaydı, hansı test fail olardı? Birini adlandıra bilmirsənsə, test olunmayıb.',
            'Müqayisəni çevir, sətri sil, sabiti dəyiş: suite yaşıl qalırsa, bunu tutacaq test-i əlavə et.',
            'Hər boundary-yə iki test lazımdır: hər tərəfdən ilk dəyər.',
            'Rəqəmi qaldırmaq üçün test yazma. Kodu sadəcə icra edən test coverage artırır, təhlükəsizlik yox.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Real alətlər">
            Node <Code>node --test --experimental-test-coverage</Code> ilə sətir, branch və funksiya coverage-i çap
            edir; c8 və Istanbul (Jest və Vitest-in <Code>--coverage</Code>-i arxasında) eyni işi görür. JavaScript üçün
            mutation testing-i Stryker işlədir. Nümunə hər ikisini branch adları dəsti və əllə yazılmış üç mutant ilə
            modelləşdirir.
          </Trap>
          <Trap title="Branch coverage boundary-ləri gizlədir">
            <Code>if (total {'>'} 50)</Code>-nin iki branch-ı var və iki input ikisini də əhatə edir. Coverage
            hesabatında 50-nin hansı tərəfdə olduğu yazılmır. Off-by-one bug-lar məhz orada yaşayır.
          </Trap>
          <Trap title="Coverage həddi pis test-ləri mükafatlandırır">
            Coverage-i 90%-də saxlamalı olan pull request funksiyanı çağırıb heç nə assert etməyən, ya da sadəcə nəsə
            qaytardığını assert edən test-lər alır. AI-ın yazdığı test-lər tez-tez belə görünür. Faizə yox, assert-lərə
            bax.
          </Trap>
          <Trap title="Fail ola bilməyən assertion-lar da sətir əhatə edir">
            Yoxlaması heç işləməyən test də kodu icra edir və coverage-ə sayılır. Bax:{' '}
            <LessonLink course="testing" slug="tests-that-cannot-fail">
              fail ola bilməyən test-lər
            </LessonLink>
            .
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu test-i approve edərdinmi? discount()-u 100% coverage-ə çatdırır. Runner nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Keçir, amma approve olunmamalıdır: discount()-u iki dəfə çağırır və nəticəyə heç baxmır, ona görə total * 0.9 əvəzinə total - 0.1 görünmür. Dəyərləri assert et: 150 → 135, 50 → 50 və boundary-də 100 → 90."
          />
          <Quiz
            filename="predict.js"
            question="İki case isAdult()-u test edir. Suite hansı mutant-ları öldürür?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Yalnız always true ölür, çünki 5 səhv cavab verir. 30 və 5 yaşları boundary-dən uzaqdır, ona görə >= vs > və 18 vs 19 sağ qalır. 18 (true) və 17 (false) əlavə et, bütün mutant-lar ölür."
          />
          <Quiz
            filename="predict.js"
            question="check() fee()-nin hər sətrini işlədir. Üç versiyadan neçəsi onu keçir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Üçü də. check() yalnız nəticənin rəqəm olub-olmadığını soruşur, ona görə həmişə 0 və ya həmişə 5 qaytaran fee də real olan kimi keçir. Tam coverage, heç bir mutant öldürülməyib: test yalnız funksiyanın qayıtdığını sübut edir."
          />
        </div>
      </Section>
    </Article>
  )
}
