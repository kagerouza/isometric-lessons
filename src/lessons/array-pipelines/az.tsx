import { CodePanel } from '../../components/CodePanel'
import type { StepCopy } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { quizzes, syntaxSample } from './quizzes'

/*
 * Azerbaijani copy for the array pipelines lesson. Technical terms (array, filter, map, reduce,
 * callback, accumulator, destructuring, spread, optional chaining…) stay in English, as do code
 * and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'Dörd sifariş',
    caption:
      'orders dörd obyektdən ibarət array-dir. Ödənilmiş sifarişlər yaşıl, ödənilməmiş olan mərcanıdır. Aşağıdakı heç nə bu array-i dəyişməyəcək.',
  },
  {
    title: 'filter A1-i yoxlayır',
    caption: 'filter callback-i hər element üçün bir dəfə çağırır. A1 üçün o.paid true-dur, ona görə A1 yeni array-ə düşür.',
  },
  {
    title: 'B2 atılır',
    caption:
      'B2 üçün callback false qaytarır, ona görə filter onu çıxarır. B2 hələ də orders-dadır; filter öz input-undan heç nə silmir.',
  },
  {
    title: 'C3 və D4 keçir',
    caption:
      'İkisi də ödənilib, ona görə ikisi də saxlanır. map başlamazdan əvvəl filter bütün input-u gəzib: hər metod tam yeni array qurur.',
  },
  {
    title: 'map sifarişləri ədədlərə çevirir',
    caption:
      'map qty * price-ı hər element üçün bir dəfə hesablayır və hər nəticəni eyni uzunluqda yeni array-ə qoyur. Həmin array totals-da saxlanır.',
  },
  {
    title: 'reduce 0-dan başlayır',
    caption:
      'filter-in yaratdığı ara array heç yerdə saxlanmayıb, ona görə artıq zibildir. reduce accumulator-u başlanğıc dəyərdən, 0-dan başladır.',
  },
  {
    title: 'sum + 30',
    caption:
      'Callback accumulator-u və növbəti elementi alır, nə qaytarırsa, yeni accumulator o olur: 0 + 30 = 30.',
  },
  {
    title: 'sum + 15',
    caption: '30 + 15 = 45. İçəri çox dəyər girir, çölə bir dəyər çıxır.',
  },
  {
    title: 'sum + 25, revenue = 70',
    caption: 'Sonuncu elementdən sonra reduce accumulator-u qaytarır. 45 + 25 = 70 revenue-da saxlanır.',
  },
  {
    title: 'Çap olundu: totals',
    caption: 'totals map-in qurduğu array-dir: hər ödənilmiş sifariş üçün bir ədəd.',
  },
  {
    title: 'Çap olundu: revenue',
    caption: 'revenue reduce-un çıxardığı tək ədəddir.',
  },
  {
    title: 'orders toxunulmaz qalıb',
    caption:
      'Yenə dörd sifariş, B2 də daxil. filter, map və reduce input-u oxuyur və yeni nəsə qaytarır; heç biri array-i mutasiya etmir.',
  },
  {
    title: 'Hazırdır',
    caption:
      'filter bəzi elementləri saxlayır, map hər elementi çevirir, reduce onları bir dəyərə yığır. Zəncirdə hər addım növbətiyə yeni array ötürür.',
  },
]

export const legend = ['ödənilmiş sifariş', 'ödənilməmiş sifariş', 'map olunmuş ədəd', 'accumulator / ötürmə']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Array metodlarının zəncirini stansiyaları olan konveyer kimi təsəvvür et. Hər stansiya bütün array-i götürür,
          sənin callback-ini hər element üçün bir dəfə çağırır və növbəti stansiyaya <Term>yeni array</Term> ötürür.
          Input heç vaxt dəyişmir. Ortadakıları özün saxlamasan, yalnız sonuncu stansiyanın nəticəsi qalır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="filter">
            callback-i truthy nəsə qaytaran elementləri saxlayır. Output-un uzunluğu 0-dan input-un uzunluğuna qədər ola
            bilər. Saxlanan elementlər kopya yox, həmin obyektlərin özüdür.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="map">
            hər elementi callback-in qaytardığı ilə əvəz edir. Output-un uzunluğu həmişə input-un uzunluğuna bərabərdir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="reduce">
            bir accumulator-u array boyu daşıyır. Callback <Code>(acc, element)</Code> alır və növbəti accumulator-u
            qaytarır; sonuncusu nəticədir. Bu ədəd, obyekt və ya başqa bir array ola bilər.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Destructuring, spread və ?.">
        <p>
          Bu üçü pipeline-ların içində tez-tez rast gəlinir. <Term>Destructuring</Term> obyekt və ya array-dən sahələri
          birbaşa parametr siyahısında binding-lərə çıxarır. <Term>Spread</Term> (<Code>...</Code>) obyektin öz
          sahələrini və ya iterable-ın elementlərini yeni birinə kopyalayır; pattern-də isə həmin nöqtələr qalanını
          toplayır. <Term>Optional chaining</Term> (<Code>?.</Code>) sol tərəf <Code>null</Code> və ya{' '}
          <Code>undefined</Code> olanda dayanır və <Code>undefined</Code> qaytarır; ehtiyat dəyər üçün <Code>??</Code> ilə
          yaxşı işləyir.
        </p>
        <div className="my-6">
          <CodePanel code={syntaxSample} title="syntax.js" />
        </div>
        <p>
          Node əvvəlcə <Code>{"[ { id: 'A1', total: 30, name: 'Ada' }, { id: 'B2', total: 40, name: 'guest' } ]"}</Code>,
          sonra <Code>{"30 1 { id: 'A1', total: 0, name: 'Ada' }"}</Code> çap edir. B2-nin customer-i yoxdur, ona görə{' '}
          <Code>customer?.name</Code> TypeError əvəzinə <Code>undefined</Code> olur və <Code>??</Code> onun yerinə{' '}
          <Code>'guest'</Code> qoyur. <Code>{'{ ...first, total: 0 }'}</Code>-da sonrakı key-lər qalib gəlir: orijinala
          toxunmadan bir sahəni belə əvəz edirsən.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'filter, map və reduce yeni dəyər qaytarır və input array-ə toxunmur. (sort, reverse və splice mutasiya edir; toSorted və toReversed etmir.)',
            'Zəncir eager-dir: hər metod növbəti başlamazdan əvvəl bütün array üzərindən keçir və tam ara array qurur.',
            'reduce-a həmişə başlanğıc dəyər ver. O olmasa, birinci elementi götürür, boş array isə xəta atır.',
            <>
              Destructuring default-ları yalnız dəyər <Code>undefined</Code> olanda tətbiq olunur, <Code>null</Code> olanda
              yox.
            </>,
            'Spread bir səviyyə kopyalayır. İç-içə obyektlər kopya ilə orijinal arasında bölüşülür.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="map üç arqument ötürür">
            Callback <Code>(element, index, array)</Code> alır. <Code>{"['1', '2', '3'].map(parseInt)"}</Code>{' '}
            <Code>[ 1, NaN, NaN ]</Code> verir, çünki index parseInt-in radix-i olur. Onu ayrıca funksiyaya bük:{' '}
            <Code>{'s => parseInt(s, 10)'}</Code>.
          </Trap>
          <Trap title="sort default olaraq string kimi müqayisə edir">
            <Code>[10, 9, 1].sort()</Code> <Code>[ 1, 10, 9 ]</Code> verir və array-i yerindəcə yenidən düzür. Comparator
            ver, <Code>(a, b) =&gt; a - b</Code>, orijinalın qalması lazımdırsa, <Code>toSorted</Code> işlət.
          </Trap>
          <Trap title="map-in içində mutasiya">
            filter və map eyni obyektləri ötürdüyü üçün <Code>{'o => { o.total = 0; return o; }'}</Code> orijinal
            array-dəki obyektləri də dəyişir. Bunun əvəzinə spread ilə yeni obyekt qaytar.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Boş array-də reduce: nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Başlanğıc dəyər olmayanda reduce-a başlamaq üçün birinci element lazımdır, amma o yoxdur, ona görə TypeError atır. Başlanğıc dəyər 0 olanda sadəcə 0 qaytarır."
          />
          <Quiz
            question="Spread səthidir: a indi necə görünür?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="b öz id-sini aldı, amma tags reference kimi kopyalandı. Hər iki obyekt bir array-ə yönəlib, ona görə push a vasitəsilə də görünür."
          />
          <Quiz
            question="Default-lar və optional chaining: nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="qty yoxdur (undefined), ona görə default 1 tətbiq olunur. note null-dur, bu isə default-u işə salmır. customer null-dur, ona görə ?. undefined qaytarır və ?? 'guest'-ə keçir."
          />
        </div>
      </Section>
    </Article>
  )
}
