import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Big-O by counting". Technical terms (Big-O, O(1), O(n), O(n²), loop, array, step,
 * counter, input…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Saniyəni yox, addımı say',
    caption:
      'Saniyəölçən kodunla yanaşı kompüterini də ölçür. Bu nümunə isə sayır: hər steps++ bir iş vahididir, count() isə funksiyanın n ədədlik array üçün neçə addım atdığını deyir.',
  },
  {
    title: 'first(): bir addım',
    caption: 'first arr[0]-ı oxuyur və qayıdır. Bir addım, array-in qalanına heç baxmır.',
  },
  {
    title: 'sum(): hər element üçün bir addım',
    caption: 'sum hər elementə bir dəfə baş çəkməlidir, ona görə loop-un gövdəsi n dəfə işləyir. Dörd element, dörd addım.',
  },
  {
    title: 'hasDuplicate(): hər cüt',
    caption:
      'İç-içə iki loop hər i < j cütünü bir dəfə müqayisə edir: index 0-dan 3 cüt başlayır, 1-dən 2, 2-dən 1. Cəmi 6 addım, hər cüt üçün bir xana.',
  },
  {
    title: 'n = 4',
    caption: '1, 4 və 6. Bu ölçüdə üçü bir-birinə yaxındır. Kiçik input fərqi gizlədir, ona görə n-i böyüt.',
  },
  {
    title: 'n-i ikiqat et: first yenə 1-dir',
    caption: 'n 8-ə qalxır. first-ün vecinə deyil: yenə bir addım atır. n-dən asılı olmayan qiymət O(1)-dir.',
  },
  {
    title: 'sum n ilə birlikdə ikiqat artır',
    caption: 'İki dəfə çox element, iki dəfə çox addım: 8. Say n ilə addım-addım artırsa, qiymət O(n)-dir.',
  },
  {
    title: 'dup 6-dan 28-ə sıçrayır',
    caption: 'Cütlər üçbucağı eyni anda iki istiqamətdə böyüyür. İki dəfə böyük n dörd dəfədən çox addım verdi.',
  },
  {
    title: 'n = 8',
    caption: '1, 8, 28. İç-içə loop artıq tək loop-dan uzaqlaşıb.',
  },
  {
    title: 'n = 16: first 1, sum 16',
    caption: 'Yenə ikiqat. first 1-də qalır, sum isə düz n ilə birlikdə 16-ya qalxır.',
  },
  {
    title: 'dup: 120',
    caption: '16 × 15 / 2 = 120 cüt. Üçbucaq indi 16 × 16 kvadratın çoxunu örtür, kvadrat isə n²-dir.',
  },
  {
    title: 'n = 16',
    caption: 'Son sətir: 1, 16, 120. Eyni üç funksiya, üç tamam fərqli əyri.',
  },
  {
    title: 'Big-O sayın necə böyüməsidir',
    caption:
      'n-i ikiqat et: first yerində qalır, O(1). sum ikiqat artır, O(n). dup təxminən dörd dəfə artır, O(n²). Big-O n(n−1)/2-dəki ½-i və −n-i atır, çünki n böyüyəndə hər şeyi n² hissəsi həll edir.',
  },
]

export const legend = ['indi sayılan addımlar', 'əvvəl sayılan addımlar', 'O(1)', 'O(n²)']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Big-O</Term> bir suala cavab verir: input böyüdükcə iş nə qədər sürətlə artır? İşin baş verdiyi yerə
          counter qoy, kodu n, 2n və 4n üçün işlət və saylara bax. Dəqiq rəqəmlər detallardan asılıdır; artımın{' '}
          <em>forması</em> isə yox, Big-O da həmin formadır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="O(1)">
            n böyüyəndə say yerindən tərpənmir: <Code>arr[0]</Code>-ı oxumaq, <Code>map.get(key)</Code>,{' '}
            <Code>arr.push(x)</Code>.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="O(n)">
            input üzərindən bir keçid. n-i ikiqat et, say da ikiqat olur: <Code>sum</Code>, <Code>indexOf</Code>,{' '}
            <Code>includes</Code>, <Code>map</Code>, <Code>filter</Code>.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="O(n²)">
            keçidin içində keçid. n-i ikiqat et, say dörd dəfə artır: hər cütü müqayisə etmək və ya loop-un içində{' '}
            <Code>includes</Code> çağırmaq.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Ardıcıl gələn loop-ların sayları toplanır: n + n yenə O(n)-dir.',
            'Bir-birinin içindəki loop-lar vurulur: n × n O(n²)-dir.',
            'Sabitləri və kiçik həddləri at: n(n−1)/2 də, 3n² + 5n də O(n²)-dir.',
            'Counter-ini hər dəfə yarıya bölən (və ya ikiqat edən) loop təxminən log₂ n dəfə işləyir: O(log n).',
            'Big-O adətən ən pis haldır. Orta halı nəzərdə tutursansa, məsələn hash map-lərdə, bunu açıq de.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Built-in-lərin içində loop var">
            <Code>includes</Code>, <Code>indexOf</Code>, <Code>find</Code>, <Code>splice</Code> və{' '}
            <Code>shift</Code> hər biri array-i gəzir. Onlardan biri <Code>for</Code> loop-un içində O(n²)-dir, sən
            bircə loop yazsan da.
          </Trap>
          <Trap title="Kiçik n hər şeyi gizlədir">
            n = 4 olanda buradakı üç funksiya 1, 4 və 6 addım atır. Real ölçülərlə yoxla; O(n²) bug-ı çox vaxt yalnız
            production data-sında üzə çıxır.
          </Trap>
          <Trap title="Praktikada sabitlər yenə vacibdir">
            Big-O sabit əmsalları nəzərə almır, CPU-n isə alır. Hər element üçün obyekt yaradan O(n) keçid, görəcəyin
            istənilən n üçün typed array üzərində O(n log n) sort-a uduza bilər.
          </Trap>
          <Trap title="Niyə vaxt yox, say">
            Vaxt maşından, JIT-in qızmasından və garbage collection-dan asılı olaraq dəyişir. Step counter hər
            işlədəndə eyni rəqəmləri verir, bu kursdakı hər nümunənin saymasının səbəbi budur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Hər n üçün loop neçə dəfə işləyir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="i hər dövrdə ikiqat olur: 1, 2, 4… 512 — 1024-dən kiçik 10 dəyər. n-i ikiqat etmək bircə dövr əlavə edir, milyon üçün isə cəmi 20 lazımdır. Bu, O(log n)-dir."
          />
          <Quiz
            question="a və b nəyə bərabərdir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Ardıcıl iki loop toplanır: 100 + 100 = 200, yəni O(n). İç-içə iki loop vurulur: 100 × 100 = 10000, yəni O(n²)."
          />
          <Quiz
            question="Görünən bircə loop var. some() cəmi neçə yoxlama aparır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="some() də loop-dur. k-cı id üçün o, artıq görülən k id-nin hamısını gəzir və heç nə tapmır, ona görə cəm 0 + 1 + … + 999 = 499500 olur. Set ilə hər id üçün bir axtarış olardı."
          />
        </div>
      </Section>
    </Article>
  )
}
