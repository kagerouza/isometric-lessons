import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Test behaviour, not implementation". Technical terms (spy, mock, refactor, helper, test,
 * behaviour, implementation…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir funksiyaya iki test',
    caption:
      'total() price × qty-ni line() helper-i ilə toplayır. Bir test line()-a spy qoyur və çağırışları sayır. Digəri yalnız cavabı yoxlayır: 70.',
  },
  {
    title: 'v1: ikisi də keçir',
    caption:
      'Orijinal kodda line() hər item üçün bir dəfə çağırılır, cəm 70-dir. İki yaşıl test, ikisi də eyni dərəcədə faydalı görünür.',
  },
  {
    title: 'v2: zərərsiz refactor',
    caption:
      'Kimsə vurmanı inline edir və line()-ı çağırmağı dayandırır. Hər çağıran yenə 70 alır. İstifadəçinin görə biləcəyi heç nə dəyişməyib.',
  },
  {
    title: 'Spy test-i sınır',
    caption:
      'Spy iki çağırış gözləyirdi, heç birini görmədi. Kod düzdür, test qırmızıdır və refactor-a icazə vermək üçün kimsə test-i dəyişməlidir. Bu, "necə"-ni test etməyin qiymətidir.',
  },
  {
    title: 'v3: əsl bug',
    caption:
      'İndi line() qty-ni unudur və yalnız qiyməti qaytarır. total() onu yenə hər item üçün bir dəfə çağırır, spy-ın gözlədiyi kimi.',
  },
  {
    title: 'Spy test-i keçir',
    caption:
      'Əvvəlki kimi iki çağırış: yaşıl. Spy test-i funksiyalar arasındakı söhbəti yoxlayır, söhbət isə dəyişməyib. Dəyişən cavabdır.',
  },
  {
    title: 'Behaviour test-i tutur',
    caption:
      'expected 70, got 30. Yalnız cavabı yoxlayan test bug-da fail oldu, refactor-da keçdi. İki dəfə də haqlı idi.',
  },
  {
    title: 'Ön qapıdan test et',
    caption:
      'Public funksiyanı çağır və nəyin çıxdığını, ya nəyin saxlandığını və göndərildiyini yoxla. Spy-ı yalnız kodundan kənardakı şeylərə qoy: şəbəkə, saat, ödəniş provayderi.',
  },
]

export const legend = [
  'indi işləyir',
  'doğru deyən yoxlama',
  'bug / səhv hökm (yalançı pass və ya yalançı həyəcan)',
  'yeni versiyanın artıq işlətmədiyi kod',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Test-in iki işi var: kod səhv olanda fail olmaq, düz olanda keçmək. <Term>Implementation</Term>-ı yoxlayan
          test (hansı helper çağırıldı, neçə dəfə, hansı ardıcıllıqla, hansı SQL string quruldu) ikisini də səhv edir.
          Çağıranın görə biləcəyi heç nəyi dəyişməyən refactor-da fail olur, eyni çağırışları saxlayan bug-da isə keçir.{' '}
          <Term>Behaviour</Term>-u yoxlayan test (nə qayıtdı, nə saxlandı və ya göndərildi) hökmünü yalnız nəticə
          dəyişəndə dəyişir, məhz istədiyin anda.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Yalançı həyəcan">
            spy test-i düz olan v2-də fail olur. Kimsə refactor keçsin deyə test-i dəyişir və qırmızıya inanmamağı
            öyrənir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Yalançı pass">
            spy test-i qty-ni nəzərə almayan v3-də keçir. Çağırışlar eynidir, cavab səhvdir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Behaviour test-i">
            <Code>total(items) === 70</Code> v1 və v2-də keçir, v3-də fail olur. Üçdən üç dəfə haqlıdır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Public funksiya vasitəsilə test et: input ver, nə qaytardığını və ya nəyi dəyişdiyini yoxla.',
            'Öz kodunun içindəki private helper-lər, çağırış sayı və ya ardıcıllığı üzərində assert etmə. Onlar "necə"-dir, "nə" yox.',
            'Mock və spy-ı yalnız idarə etmədiyin kənarlarda işlət: şəbəkə, saat, ödəniş provayderi, email. Sonra nəyin göndərildiyini yoxla, neçə daxili addım atıldığını yox.',
            'Təmiz refactor-dan sonra heç bir test dəyişməməlidir. Dəyişməli olursa, implementation-ı test edirdi.',
            'Test-i review edərkən soruş: bu hansı bug-ı tutardı? "line() iki dəfə çağırılır" heç birini tutmur.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Çağırış sayı behaviour ola bilər">
            "Database-ə bir dəfə gedir", "kartdan düz bir dəfə pul çıxır", "bir email göndərir" istifadəçinin və ya
            hesabın görə biləcəyi şeylərdir. Orada, sərhəd obyektində spy normaldır. Problem öz helper-lərinə spy
            qoymaqdır.
          </Trap>
          <Trap title="Dəqiq string-lər implementation-dır">
            SQL mətnini, HTML markup-ı və ya log sətrini assert etmək test-i formatlamaya bağlayır. Query-ni işlət və
            sətirləri yoxla; render et və istifadəçinin gördüyünü yoxla.
          </Trap>
          <Trap title="AI-ın yazdığı test-lər spy sevir">
            Yaradılmış test-lər çox vaxt kodu sətir-sətir təkrarlayır: funksiyanın etdiyi hər çağırışa bir spy.
            Yazıldıqları gün keçir, növbəti refactor-da sınırlar. Bunun əvəzinə nəticələrin test-ini istə.
          </Trap>
          <Trap title="Nümunə nəyi işlədir">
            <Code>t.mock.method(obj, 'name')</Code> node:test-in spy-ıdır; metodu bürüyür, çağırışları sayır və test
            bitəndə bərpa olunur. Jest-in <Code>jest.spyOn</Code>-u və Vitest-in <Code>vi.spyOn</Code>-u eyni işi görür.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu test-i approve edərdinmi? price() database sorğusunu cache edir. Runner nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Keçir, amma cache key sabit 'p'-dir, ona görə price(2) item 1-in qiymətini qaytarar. Test yalnız bir id ilə çağırışları sayır və heç bir dəyəri yoxlamır. price(1) və price(2)-nin 10 və 20 qaytardığını yoxla; çağırış sayı sənin üçün vacibdirsə, load-ları da say."
          />
          <Quiz
            filename="predict.js"
            question="Refactor WHERE-dəki iki şərtin yerini dəyişdi. Hansı test fail olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Dəqiq string test-i fail olur, halbuki query eyni mənanı verir. Query-ni işlədib sətirləri yoxlayan test keçir. Yalnız ikincisi price < 10 kimi əsl bug-ı da tutardı."
          />
          <Quiz
            filename="predict.js"
            question="v1-də _cents() helper-i var idi, refactor onu inline etdi. Hansı test fail olur və bu bug-dırmı?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Helper test-i TypeError ilə fail olur, çünki helper artıq yoxdur. Bug yoxdur: total() yenə 30 qaytarır. Private helper test-ləri refactor-da sınır; onu sil, total test-ini saxla."
          />
        </div>
      </Section>
    </Article>
  )
}
