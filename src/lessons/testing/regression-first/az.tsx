import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Regression test first". Technical terms (regression test, bug report, fix, PR, issue,
 * refactor, snapshot, diff…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Report-dan başla',
    caption:
      'Müştərinin 10 sifarişi var, səhifədə 3, və yalnız 3-cü səhifəyə çata bilir: onuncu sifariş heç göstərilmir. Koda toxunmazdan əvvəl report-u test-ə çevir.',
  },
  {
    title: 'Əvvəl qırmızı, düzgün səbəbdən',
    caption:
      'Report-dan gələn test bugünkü kodla işləyir və fail olur: expected 4, got 3. Müştərinin gördüyü bug budur. Heç qırmızı olmamış regression test bug-ı görə bildiyini sübut etməyib.',
  },
  {
    title: 'Qonşusu da fail olur',
    caption:
      'Bug 10 ilə bağlı deyil. Son səhifəni yarımçıq qoyan hər cəm onu itirir; 11 sifariş eyni şeyi göstərir. İkinci test report-dakı tək rəqəmi yox, qaydanı bərkidir.',
  },
  {
    title: 'Həmişə yaşıl olan test',
    caption:
      '9 sifariş düz 3 səhifəni doldurur, floor() onu düz hesablayır. Bu test bug-lı kodla keçir. Fix-dən sonra “əhatə etmək üçün” əlavə olunsa, heç vaxt fail olmazdı: bug-ı ümumiyyətlə test etmir.',
  },
  {
    title: 'Yalnız report-a uyan fix',
    caption:
      'Birinci “fix” 10-u xüsusi hal edir. Report-dan gələn test yaşıl olur, tək nümunədən istənə biləcək də budur. Kod isə hələ də səhvdir.',
  },
  {
    title: 'Qonşu onu tutur',
    caption:
      '11 sifariş yenə 3 səhifə alır: expected 4, got 3. Report-dakı input-da yaşıl, bir addım o yanda qırmızı: bu bug-ın yox, test-in fix-idir.',
  },
  {
    title: 'Qaydanı düzəlt',
    caption: 'Səhifələr yuxarı yuvarlaqlaşdırılır: Math.ceil(total / size). Yarımçıq son səhifə də səhifədir.',
  },
  {
    title: 'Qırmızıdan yaşıla, eyni test-lər',
    caption:
      'Üçü də keçir. İlk ikisi köhnə kodla qırmızı olub, ona görə bu yaşılın mənası var: kimsə bug-ı geri qaytarsa, yenə fail olacaqlar.',
  },
]

export const legend = [
  'indi işləyir',
  'dayanıqda olan kod',
  'düzünü deyən yoxlama (bug-ı tutan ✖) / fix',
  'bug / kodun qazanmadığı pass',
  'hələ işləməyib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Regression test</Term> bug geri qayıtsa fail olmaq üçün var. Bunu bacardığının yeganə sübutu onun bir dəfə
          fail olduğunu görməkdir: onu bug report-dan yaz, düzəlməmiş kodla işlət, report-dakı səbəbə görə qırmızı
          olduğunu gör, sonra kodu düzəlt və eyni test-in yaşıl olduğunu gör. Fix-dən sonra yazılan test köhnə kodla da
          keçə bilər, onda heç nəyi qorumur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Əvvəl qırmızı">
            test bugünkü kodla report-un təsvir etdiyi mesajla fail olur (expected 4, got 3). Başqa səbəbdən fail olursa
            (typo, çatışmayan import), bug-ı hələ təkrarlamayıb.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Sonra yaşıl">
            fix onu keçirir və test-də başqa heç nə dəyişməyib. İndi yaşılın mənası var.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Həmişə yaşıl">
            fix-in hər iki tərəfində keçən test. Coverage kimi görünə bilər, amma bug-ı heç vaxt tutmazdı.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Test üçün düzəldilib">
            yalnız report-dakı input-u keçirən dəyişiklik (xüsusi hal, hard-coded dəyər). Qonşu input onu tutur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Kodu dəyişməzdən əvvəl test-i report-dan yaz və işlət: fail olmalıdır.',
            'Failure-u oxu: typo və ya setup xətası yox, report-dakı bug olmalıdır.',
            'Bug-ı paylaşan qonşu input-ları əlavə et (yalnız 10 yox, 11 sifariş), ki rəqəm üçün fix keçməsin.',
            'Başqasının və ya AI-ın fix-ini review edəndə: test-i təkcə köhnə kodla işlət və ya fix-i revert et, fail olduğunu gör.',
            'Test-ə davranışa görə ad ver və issue-ya link qoy ki, sonrakı refactor onun niyə olduğunu bilsin.',
            'Bugünkü output-un snapshot-u bug üçün regression test deyil: bug-ı da qeyd edir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="PR hər halda keçən test əlavə edir">
            Fix PR-ındakı “regression test”-in ən çox rast gəlinən növü. Müəllifdən soruş və ya özün yoxla: fix revert
            olunanda fail olurmu? Fail ola bilməyən test{' '}
            <LessonLink course="testing" slug="tests-that-cannot-fail">
              fail ola bilməyən test-lər
            </LessonLink>{' '}
            dərsinin mövzusudur.
          </Trap>
          <Trap title="Test-i aldadan AI fix-ləri">
            Fail olan test-i keçirmək tapşırılanda model input-u xüsusi hal edə, assertion-u boşalda və ya gözlənilən
            dəyəri dəyişə bilər. Test-in diff-ini kodun diff-i qədər diqqətlə oxu.
          </Trap>
          <Trap title="Onu göstərən ən aşağı səviyyədə təkrarla">
            UI-da görünən bug çox vaxt bir funksiyada yaşayır. Həmin funksiyaya unit test daha sürətlidir və səbəbi
            göstərir; end-to-end test-i yalnız bug birləşmədə idisə saxla.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node 26-da node:test ilə işləyir. Eyni üç test funksiyanın üç versiyasına (buggy, gamed, fixed) qarşı
            işləyir, hər biri üçün bir describe bloku, ona görə əvvəl və sonra bir run-dadır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="#42 issue-su üçün bu regression test-i approve edərdinmi? PR-dan əvvəlki və sonrakı kodla işləyir. Nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Test heç vaxt sondakı boşluq göndərmir, ona görə PR-dan əvvəl də, sonra da keçir: #42-ni ümumiyyətlə test etmir. Report-dakı input-u, 'ana@x.io ' işlət və köhnə kodla fail olduğunu yoxla."
          />
          <Quiz
            filename="predict.js"
            question="Aylar sonra refactor normalize()-i dəyişir. #42-nin regression test-i hələ suite-dədir. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Refactor trim()-i atıb və #42 test-i onu dərhal tutur: expected 'ana@x.io', got 'ana@x.io '. Regression test-in bütün işi budur, ona görə də adı issue-dan gəlir."
          />
          <Quiz
            filename="predict.js"
            question="Refactor-dan əvvəl kimsə pageCount-un qaytardıqlarını test kimi qeyd etdi. Sonra bugünkü bug fix gəldi. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Test-lər 10 sifariş üçün köhnə, bug-lı 3 səhifəni qeyd edib, ona görə düzgün fix onları qırmızı edir. Cari output-dan köçürülən test-lər onun içindəki bug-ları qoruyur. Gözlənilən dəyərlər kodu işlətməkdən yox, tələbdən gəlir."
          />
        </div>
      </Section>
    </Article>
  )
}
