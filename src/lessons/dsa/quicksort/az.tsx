import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Quicksort". Technical terms (quicksort, pivot, partition, swap, in place, range,
 * recursion, call stack, stable, TimSort, O(n²)…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Yeddi dəyər, yerində sıralanır',
    caption: 'quicksort ona verilən array-i yenidən düzür; heç vaxt yenisini qurmur. Hər blokun hündürlüyü onun dəyəridir.',
  },
  {
    title: 'Sonuncu element pivot-dur',
    caption:
      'partition() pivot kimi a[hi]-ı, yəni 4-ü götürür. İşi: 4-dən kiçik hər şeyi soluna, qalanını sağına qoymaq. i növbəti kiçik elementin hara gedəcəyini göstərir.',
  },
  {
    title: '3 < 4: kiçik tərəf böyüyür',
    caption:
      'j pivot-dan əvvəlki hər elementi yoxlayır. 3 kiçikdir, ona görə i slot-una swap olunur (burada özü ilə) və i sağa keçir. i-dən əvvəlki slot-larda indi yalnız 4-dən kiçik elementlər var.',
  },
  {
    title: '7 qalır, 1 içəri swap olunur',
    caption: '7 kiçik deyil, ona görə j irəli gedir, i isə yerində qalır. Sonra 1 kiçikdir: 7 ilə swap olunur və 7 daha sağa düşür.',
  },
  {
    title: '6 qalır, 2 içəri swap olunur',
    caption: 'Yenə eyni: 6 ötürülür, 2 7 ilə swap olunur. 4-dən kiçik üç element indi 0-dan 2-yə qədər slot-lardadır.',
  },
  {
    title: 'Pivot öz yerinə düşür',
    caption:
      '5 ötürülür. Loop bitir və pivot i slot-una swap olunur. 4 indi sıralı array-də olmalı olduğu yerdədir və bir daha tərpənməyəcək. Altı müqayisə.',
  },
  {
    title: 'Sol hissə: pivot 2',
    caption:
      'quicksort 0-dan 2-yə qədər slot-larda recursion edir. Pivot 2: 3 ötürülür, 1 irəli swap olunur, 2 1-ci slot-a düşür. Qalan hissələrdə bir element var, ona görə onlar artıq yerindədir.',
  },
  {
    title: 'Sağ hissə: pivot 6',
    caption: '4-dən 6-ya qədər slot-lar, pivot 6: 7 ötürülür, 5 irəli swap olunur, 6 ortaya düşür. İki müqayisə.',
  },
  {
    title: 'Sıralandı, 10 müqayisə ilə',
    caption:
      'Hər partition öz range-ini təxminən yarıya böldü: 7 element, sonra 3 və 3. Quicksort-u orta hesabla n log n edən məhz bu yarıya bölmədir.',
  },
  {
    title: 'İndi ona sıralı input ver',
    caption: 'Eyni funksiya, eyni yeddi dəyər, amma artıq sırada. Pivot yenə sonuncu elementdir.',
  },
  {
    title: 'Pivot 7 heç nəyi ayırmır',
    caption:
      'Hər element 7-dən kiçikdir, ona görə hər element özü ilə swap olunur, 7 isə sonda qalır. Bir elementi yerləşdirmək üçün altı müqayisə, sol hissə isə altı elementlikdir.',
  },
  {
    title: 'Hər partition-a bir element',
    caption:
      'Pivot 6 yalnız 6-nı, pivot 5 yalnız 5-i yerləşdirir və s. Yarıya bölmək əvəzinə hər çağırış sondan bir element qoparır: 6 + 5 + 4 + 3 + 2 + 1 müqayisə.',
  },
  {
    title: '21 müqayisə: n² halı',
    caption:
      '7 element üçün n(n − 1) / 2 = 21; 10 000 element üçün təxminən 50 milyon. Təsadüfi və ya orta pivot seçmək bu halı demək olar ki, mümkünsüz edir.',
  },
]

export const legend = ['pivot / i', 'swap olundu', 'son slot-unda', 'range-də', 'range-dən kənar / j']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Quicksort</Term> işini aşağı enərkən görür, merge sort isə yuxarı qalxarkən. Hər çağırış bir{' '}
          <Term>pivot</Term> seçir və öz range-ini <Term>partition</Term> edir: kiçik elementlər sola, qalanı sağa, pivot
          ortaya. Bu bir keçiddən sonra pivot öz son slot-undadır və iki tərəfi bir-biri ilə bir daha müqayisə etmək
          lazım deyil. Hər iki tərəfdə recursion et və array sıralanır, özü də yerində.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Pivot">
            range-dəki hər şeyin müqayisə olunduğu dəyər. Onun son slot-u partition bitən an məlum olur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Swap">
            elementin kiçik tərəfə necə keçdiyi: kiçik olmayan ilk elementlə yer dəyişir. Əlavə array lazım deyil.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Balans">
            ortaya yaxın pivot range-i yarıya bölür və log₂ n səviyyə verir. Hər hansı kənardakı pivot hər səviyyədə bir
            element çıxarır və n səviyyə verir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Orta hesabla O(n log n) müqayisə və praktikada sürətlidir: yaddaşı ardıcıl oxuyur və heç nə ayırmır.',
            'Ən pis hal O(n²)-dir: hər pivot öz range-inin ən kiçik və ya ən böyük elementi olanda.',
            'Pivot sonuncu element olanda həm sıralı, həm tərs sıralı input ən pis hala düşür.',
            'Stable deyil: swap elementi eyni key-li başqa elementin yanından keçirə bilər.',
            'Əlavə yaddaş yalnız recursion-dır: balanslı olanda O(log n) dərinlik, ən pis halda O(n).',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Sıralı data adi haldır">
            Artıq sıralı və ya demək olar sıralı gələn data normaldır (id-lər, timestamp-lər). Birinci və ya sonuncu
            pivot bu adi halı ən yavaş hala çevirir. Ortadakı elementi, təsadüfi birini və ya üçün median-ını istifadə et.
          </Trap>
          <Trap title="Çoxlu bərabər key">
            Bu partition bərabər elementləri yalnız bir tərəfə göndərir, ona görə eyni dəyərlərdən ibarət array də n²
            olur. Üç yollu partition (kiçik, bərabər, böyük) dublikatları bir keçiddə həll edir.
          </Trap>
          <Trap title="Dərin recursion">
            n² halı həm də n səviyyə dərinlikdir. Böyük array-də bu call stack-i daşdıra bilər. Əvvəl kiçik tərəfdə
            recursion edib böyük tərəfdə loop qurmaq dərinliyi O(log n)-də saxlayır.
          </Trap>
          <Trap title="JavaScript-in sort-u quicksort deyil">
            V8 uzun array-lər üçün 7.0 versiyasına qədər quicksort istifadə edirdi, sonra stable olan TimSort-a keçdi.
            Obyektlər üçün öz quicksort-unu yazsan, bərabər key-lər yer dəyişə bilər.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Tərs sıralı input üçün və yeddi bərabər dəyər üçün neçə müqayisə?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Tərs sıralı input ən kiçik elementi sona qoyur, ona görə hər pivot öz range-inin bir ucunda qalır: 6 + 5 + 4 + 3 + 2 + 1. Bütün dəyərlər bərabər olanda pivot-dan kiçik heç nə yoxdur, ona görə pivot yerində qalır və yenə hər çağırışda bir element qoparılır."
          />
          <Quiz
            question="Bu quicksort insanları age üzrə sıralayır. Adlar hansı sıra ilə çıxır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Age-lər sıralıdır, amma Bob input-da birinci olsa da, indi Di ondan əvvəl gəlir. Swap Di-ni onun yanından keçirdi. Quicksort stable deyil."
          />
          <Quiz
            question="Ortadakı element sona swap olunur və pivot kimi istifadə olunur. Sıralı input üçün indi neçə müqayisə?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Sıralı input-da ortadakı element median-dır, ona görə hər partition öz range-ini yarıya bölür, dərsdəki qarışıq array kimi. 21 müqayisə 10-a düşür."
          />
        </div>
      </Section>
    </Article>
  )
}
