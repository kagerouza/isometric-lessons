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
 * Azerbaijani copy for "Property-based tests". Technical terms (property, generator, shrink, seed, input, test…) stay
 * in English.
 */

export const steps: StepCopy = [
  {
    title: 'Hesabı böl',
    caption:
      'split() sentlə hesabı n nəfər arasında bölür, hər payı aşağı yuvarlaqlaşdırır. Bərabər bölünməyən hissə yox olur: 3 nəfər arasında 10 sent 3 + 3 + 3 verir.',
  },
  {
    title: 'Bərabər bölünən nümunələr',
    caption:
      'İki nümunə test-i 4 nəfərə 100 və 3 nəfərə 90 seçir. İkisi də tam bölünür, itirməyə qalıq yoxdur və ikisi də keçir.',
  },
  {
    title: 'Nümunə yox, qayda yaz',
    caption:
      'Property hər input üçün doğru olmalı olan iddiadır. Burada: paylar hesabın cəminə bərabərdir. Input-ları sən seçmirsən, generator seçir.',
  },
  {
    title: 'Təsadüfi, amma təkrarlana bilən',
    caption:
      'Generator hesab və adam sayı düzəldir. Seed-lidir, ona görə hər run eyni input-ları yaradır və xətanı təkrar etmək olur. Elə birincisi 8 nəfərə 382 sentdir.',
  },
  {
    title: 'Qayda pozulur',
    caption:
      '382 / 8 aşağı 47-yə yuvarlaqlaşır, 8 × 47 isə 376-dır. Altı sent yoxa çıxdı. Property bug-ı ilk cəhddə tapdı; nümunələr heç vaxt tapmayacaqdı.',
  },
  {
    title: 'Hesabı kiçilt',
    caption:
      '8 nəfərə 382 real xətadır, amma səs-küylüdür. Shrink fail olan input-un kiçik versiyalarını sınayır və hələ fail olanları saxlayır: sentləri yarıya böl, 191, 95, 47 … 8 nəfərə 1 sentə qədər.',
  },
  {
    title: 'Sonra adamları',
    caption:
      'Daha az adam: 7, 6 … 2 nəfərə 1 sent yenə fail olur. 1 nəfərə 1 sent və 0 sent keçərdi, ona görə shrink ən kiçik fail olan halda dayanır: 2 nəfər arasında 1 sent.',
  },
  {
    title: 'Oxuna bilən xəta',
    caption:
      'Hesabat fail olan input-u və ən kiçiyini verir. split(1, 2) [0, 0] qaytarır: bug-ı debugger-siz görürsən. fast-check bütün bunları real edir.',
  },
]

export const legend = [
  'indi sınanan input',
  'qayda / ilk fail olan input',
  'doğru deyən yoxlama',
  'bug / kodun qazanmadığı pass',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Nümunə test-i sənin seçdiyin bir input-u yoxlayır. <Term>Property</Term> hər input üçün doğru olmalı olan
          qaydadır ("paylar hesabın cəminə bərabərdir") və property-based test onu yüzlərlə yaradılmış input-da
          yoxlayır. Biri fail olanda alət onu <Term>shrink</Term> edir: fail olan input-un kiçik versiyalarını sınayır
          və hələ də fail olanları saxlayır, daha kiçiyi fail olmayana qədər. Qaydanı pozan input-u və onu pozan ən sadə
          input-u alırsan.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Seçdiyin nümunələr">
            4 nəfərə 100 və 3 nəfərə 90 tam bölünür, itiriləsi qalıq yoxdur. Bilmədən bug-dan yayınan input-lar
            seçmisən.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Property">
            <Code>sum(split(c, n)) === c</Code>. Necə bölməyi demir, yalnız sonra nəyin doğru olmalı olduğunu deyir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Generator">
            seed-lidir, ona görə hər run eyni input-ları sınayır və xətanı təkrar etmək olur. 1-ci run 8 nəfərə 382
            sentdir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Kiçildilmiş hal">
            <Code>split(1, 2)</Code> <Code>[0, 0]</Code> qaytarır. Bir sent, iki nəfər: bug göz qabağındadır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Cavab yox, qayda axtar: cəm qorunur, decode(encode(x)) x-dir, iki dəfə sort bir dəfə sort-a bərabərdir, output input-dan uzun deyil.',
            'Bir neçə property-ni birlikdə yoxla. Hər biri tək halda səhv yolla asanlıqla ödənir (boş nəticədə mənfi pay yoxdur).',
            'Generator-a seed ver və seed-i çap et ki, CI-dakı xətanı öz maşınında təkrar edə biləsən.',
            'Kiçildilmiş fail input-u adi nümunə test-i kimi saxla ki, düzəlmiş qalsın.',
            'Property-ləri nümunələrin yanında işlət, əvəzində yox: nümunə cavabın nə olduğunu deyir, property isə istənilən cavabın nəyə uymalı olduğunu.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Real alət">
            fast-check (<Code>fc.assert(fc.property(fc.integer(), …))</Code>) yaradır, shrink edir, seed-i və xətanı
            təkrarlamaq üçün yolu çap edir, node:test, Jest və Vitest ilə işləyir. Nümunədəki generator və shrinker eyni
            işi kiçik miqyasda görən bir neçə sətirdir.
          </Trap>
          <Trap title="Kodu təkrarlayan property heç nə sübut etmir">
            <Code>split(c, n)</Code>-in <Code>Array(n).fill(Math.floor(c / n))</Code>-ə bərabər olduğunu yoxlamaq sadəcə
            bug-ı təkrarlayır.{' '}
            <LessonLink course="testing" slug="tests-that-cannot-fail">
              Test olunan kodla hesablanmış gözlənilən dəyər
            </LessonLink>{' '}
            kimi, fail ola bilməz.
          </Trap>
          <Trap title="Dar generator-lar bug gizlədir">
            Yalnız n-ə bölünən ədədlər (1-ci quiz) və ya yalnız kiçik array-lər yaradan generator fail olan input-a heç
            çatmaya bilər. Funksiyanın qəbul etdiyi hər şeyi, 0 və boş da daxil, yaratsın.
          </Trap>
          <Trap title="Seed-siz təsadüf flaky test-dir">
            Seed-siz property test-i eyni kodda bu gün keçib sabah fail ola bilər və onu təkrar edə bilməzsən. Real
            alətlər seed-i sənin üçün yazır; özün yazırsansa, çap et.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu test-i approve edərdinmi? 100 təsadüfi hesab sınayır. Runner nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Eyni bug-lı split()-də keçir. Generator sentləri n × nəsə kimi düzəldir, ona görə hər hesab tam bölünür və qalıq heç vaxt olmur. Sentləri və n-i bir-birindən asılı olmadan yarat."
          />
          <Quiz
            filename="predict.js"
            question="Bu property [...a].sort()-un sıralı qayıtdığını yoxlayır. Ən kiçik fail olan hal hansıdır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Compare funksiyası olmadan sort() string kimi müqayisə edir və '16' '2'-dən əvvəl gəlir. Shrink ədədləri atıb yarıya böldü, ta ki yalnız [16, 2] qalana qədər: 16-nı 8-ə endirmək düz sıralanardı. sort((x, y) => x - y) işlət."
          />
          <Quiz
            filename="predict.js"
            question="0-dan 20 sentə və 1-dən 5 nəfərə qədər hər hesab üzərində üç property. Hansılar doğrudur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="İlk ikisi bug-lı kod üçün doğrudur: hər nəfərə bir pay var və heç biri mənfi deyil. Bug-ı yalnız cəm tutur və sırada ilk xəta 2 nəfər arasında 1 sentdir: paylar 1 yox, 0 edir (Node 26 bu müqayisəni message-ə əlavə edir). Hər property tək halda zəif test-dir; birlikdə funksiyanı təsvir edirlər."
          />
        </div>
      </Section>
    </Article>
  )
}
