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
 * Azerbaijani copy for "Monotonic stack and prefix sums". Technical terms (monotonic stack, prefix sums, stack, push,
 * pop, index, range, query, O(n), amortised, BigInt…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Hər gün üçün növbəti daha isti gün',
    caption:
      'Hər temperatur üçün ondan sonra gələn ilk daha yüksək temperaturu tap. Adi yol, slowNext, hər gündən irəli tarayır: hər biri üçün n − 1-ə qədər müqayisə, cəmi n² / 2.',
  },
  {
    title: 'Temperatur düşdükcə push et',
    caption:
      '3, sonra 1: indiyə qədər heç biri daha isti deyil, ona görə hər iki index stack-də gözləyir. Stack index-ləri saxlayır və onların temperaturu aşağıdan yuxarı yalnız düşür: monotonic hissə budur.',
  },
  {
    title: '4 iki günə birdən cavab verir',
    caption:
      '4 üstdəkindən (1) istidir, ona görə onu pop et: cavabı 4-dür. Yeni üst, 3, də soyuqdur: pop, cavab 4. Stack boşdur, ona görə index 2-ni push et. Hər pop bir günü birdəfəlik həll edir.',
  },
  {
    title: '1 gözləyir, sonra 5 stack-i təmizləyir',
    caption:
      '1 4-dən soyuqdur, ona görə üstə push olunur. Sonra 5 1-i və 4-ü pop edir: hər ikisi 5 alır. Bir while loop çoxunu pop edə bilər, amma heç vaxt push olunandan çoxunu yox.',
  },
  {
    title: 'Qalanların daha isti günü yoxdur',
    caption:
      '2 5-in üstünə push olunur və loop bitir. 5 və 2 heç vaxt pop olunmadı, ona görə res onlar üçün -1 saxlayır. 6 push və 4 pop: 10 əməliyyat, heç vaxt 2n-dən çox deyil.',
  },
  {
    title: 'n = 1000: 499 500 qarşısında 1 999',
    caption:
      'hill 999 gün düşür, sonra zirvəyə qalxır. slowNext hər gündən sona qədər tarayır: 499 500 müqayisə. stackNext 1000-in hamısını push edir və zirvə onlardan 999-unu pop edir: 1 999. O(n²) qarşısında O(n).',
  },
  {
    title: 'Prefix sums: bir keçid, n + 1 ədəd',
    caption:
      'İkinci pattern. sums[k] ilk k temperaturun cəmidir, ona görə sums[0] 0-dır və hər element əvvəlkinin üstünə bir temperatur gəlməkdir. Onu qurmaq bir O(n) keçiddir.',
  },
  {
    title: 'sum(1, 3) bir çıxmadır',
    caption:
      'temps[1..3] 1 + 4 + 1-dir. sums[4] ilk dördünü saxlayır (3 + 1 + 4 + 1 = 9), sums[1] isə birincini (3). Çıx: 9 − 3 = 6. Range üzərində heç bir loop yoxdur.',
  },
  {
    title: 'İstənilən range, O(1)',
    caption:
      'sum(0, 5) 16 − 0 = 16-dır, bütün array, eyni qiymətə. O(n) keçiddən sonra hər range query iki oxuma və bir çıxmadır, range nə qədər uzun olsa da.',
  },
]

export const legend = [
  'fokusdakı index və ya range',
  'temps / stack-də gözləyən',
  'cavablanıb / prefix sums',
  'kvadratik qiymət',
  'çatılmayıb / hələ cavab yoxdur',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Hər iki pattern iç-içə loop-u düzgün şeyi yadda saxlayan bir keçidlə əvəz edir. <Term>Monotonic stack</Term>{' '}
          hələ cavab gözləyən günləri yadda saxlayır; daha isti gün altındakı hər soyuq günə cavab verdiyi üçün gözləyən
          temperaturlar aşağıdan yuxarı həmişə düşür. <Term>Prefix sums</Term> ardıcıl cəmləri yadda saxlayır, ona görə
          istənilən range-in cəmi onlardan ikisinin fərqidir.{' '}
          <LessonLink course="dsa" slug="two-pointers">
            Sürüşən pəncərə
          </LessonLink>{' '}
          kimi, hər biri "hər i üçün çoxlu j-yə bax"-ı hər element üçün barmaqla sayılacaq qədər işə çevirir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Monotonic stack">
            hər index-i bir dəfə push et; ilk daha böyük dəyər gələndə bir dəfə pop et. İçdəki <Code>while</Code> necə
            görünsə də, ən çoxu 2n əməliyyat.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Prefix sums">
            <Code>sums[k]</Code> ilk k elementin cəmidir, <Code>sums[0] = 0</Code> ilə. Onda{' '}
            <Code>sum(i, j) = sums[j + 1] - sums[i]</Code>.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Qaçdığın n²">
            hər elementdən irəli taramaq: ən pis halda n(n − 1) / 2 müqayisə, n = 1000 üçün 499 500.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'for-un içindəki while avtomatik O(n²) deyil. Hər elementin neçə dəfə girib çıxa bildiyini say: burada hərəsi bir dəfə, ona görə cəmi O(n) (amortised).',
            'Stack-də dəyərləri yox, index-ləri saxla: res-ə yazmaq üçün index lazımdır, a[index] isə dəyəri geri verir.',
            'Başqa suallar üçün müqayisəni çevir: növbəti kiçik üçün >, əvvəlki böyük üçün isə sağdan gəz. Stock span, gündəlik temperaturlar və histogramdakı ən böyük düzbucaqlı hamısı bunu işlədir.',
            'Prefix sums bir dəfə O(n), hər query üçün O(1) tutur; yalnız array query-lər arasında dəyişmirsə sərfəlidir. Update-lər varsa, Fenwick və ya segment tree işlət.',
            'Eyni üsul 2D-də də işləyir (summed-area table, şəkil blur-larında istifadə olunur) və təkcə cəmlər üçün yox, saylar üçün də.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Yavaş versiya asan input-da qalib gələ bilər">
            Artan array-də slowNext hər cavabı növbəti index-də tapır: n − 1 müqayisə, stack-in 2n − 1 əməliyyatından az
            (2-ci quiz). Big-O ən pis hal haqqındadır; bax:{' '}
            <LessonLink course="dsa" slug="big-o">
              Saymaqla Big-O
            </LessonLink>
            .
          </Trap>
          <Trap title="Prefix array-də bir vahid səhv">
            <Code>sums</Code>-da n + 1 element var, ona görə i..j range-i <Code>sums[j + 1] - sums[i]</Code>-dir.{' '}
            <Code>sums[j]</Code> yazmaq son elementi səssizcə atır (3-cü quiz). Başdakı 0-ı bilərəkdən əlavə et və
            düsturu bir dəfə adlandır.
          </Trap>
          <Trap title="Böyük cəmlər dəqiqliyi itirir">
            JavaScript ədədləri yalnız 2⁵³ − 1-ə qədər dəqiq tam ədəddir. Böyük dəyərlərdən uzun prefix array bu həddi
            keçə bilər; onda iki nəhəng cəmin fərqi səhv çıxır. Cəmlər o qədər böyüyə bilərsə, <Code>BigInt</Code>{' '}
            işlət.
          </Trap>
          <Trap title="< yoxsa <=: bərabər dəyərlərə nə olur">
            <Code>&lt;</Code> ilə gün ciddi şəkildə daha isti günü gözləyir və bərabər temperaturlar üst-üstə yığılır.{' '}
            <Code>&lt;=</Code> ilə bərabər gün onu pop edir: <Code>[2, 2, 3]</Code> üçün birinci cavab 3 yox, 2 olur.
            Sualın hansını nəzərdə tutduğuna qərar ver; hər ikisi O(n)-dir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Cavablar nədir və neçə push və pop var?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="7 2-yə cavab verir. 3 7-nin altında gözləyir; 5 onu pop edir. 4 gözləyir; 6 4-ü, sonra 5-i pop edir, amma 7-ni yox. 1 push olunur və loop 7, 6 və 1 cavabsız bitir: -1. Yeddi push və dörd pop: 11."
          />
          <Quiz
            question="Artan array. Hansı versiya az iş görür?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Hər yavaş tarama elə növbəti index-də dayanır: cəmi 4 müqayisə. Stack 5-in hamısını push edir və hər yeni dəyər əvvəlkini pop edir: 5 + 4 = 9. Burada hər ikisi O(n)-dir; yavaş versiyanı yalnız düşən input batırır."
          />
          <Quiz
            question="a[1..3]-ün hansı cəmi düzdür?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="a[1..3] 2 + 8 + 1 = 11-dir. sums[4] − sums[1] = 16 − 5 = 11. sums[3] − sums[1] = 15 − 5 = 10 yalnız a[1..2]-ni əhatə edir: a[3]-ü unudub."
          />
        </div>
      </Section>
    </Article>
  )
}
