import type { StepCopy } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for the garbage-collection lesson. Technical terms (garbage collector, root,
 * heap, call stack, frame, reference, mark, sweep, WeakMap, WeakRef…) stay in English, as do
 * code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'Root-lar',
    caption:
      'Collector root-lardan başlayır: global dəyişənlər və call stack-dəki hər dəyişən. current bir root-dur və heap-dəki Ada obyektini göstərir.',
  },
  {
    title: 'Map və WeakMap',
    caption: 'Daha iki root, hər biri heap-dəki bir kolleksiyanı göstərir. history Map-dir, meta isə WeakMap.',
  },
  {
    title: 'Çağırış frame əlavə edir',
    caption:
      'open(current) frame push edir. Onun dəyişənləri də root-dur: user Ada-nı, draft isə başqa heç nəyin bilmədiyi yeni obyekti göstərir.',
  },
  {
    title: 'Map key-lərini strong saxlayır',
    caption:
      'history.set(user, ...) Map-dən Ada-ya strong reference yazır. Map-ə çatmaq mümkün olduqca Ada-ya da çatmaq olur.',
  },
  {
    title: 'WeakMap key-lərini weak saxlayır',
    caption:
      'meta.set(user, { seen: 1 }) qırıq xətlə çəkilmiş entry əlavə edir. WeakMap Ada-nı yaşatmır, dəyəri də yalnız Ada yaşadıqca saxlayır.',
  },
  {
    title: 'Frame pop olunur',
    caption:
      "open 'Ada' qaytarır və frame-i stack-dən çıxır. İndi draft-a çatmaq olmur, amma collector həqiqətən işləyənə qədər yaddaşda qalır.",
  },
  {
    title: 'Bob yalnız WeakMap-ə düşür',
    caption: 'next yeni Bob obyektini göstərir, meta da onun üçün ikinci weak entry alır. Heç bir Map Bob-u saxlamır.',
  },
  {
    title: 'Hər iki dəyişən təmizlənir',
    caption:
      'current və next indi null saxlayır. Dəyişənə null yazmaq bir reference-ı silir, obyekti azad etmir. Nəyinsə azad olunması ona başqa nəyin işarə etdiyindən asılıdır.',
  },
  {
    title: 'Mark: root-lardan başla',
    caption: 'Collection başlayır. Marker hər canlı root-a baxır və onun göstərdiyini mark edir: Map və WeakMap.',
  },
  {
    title: 'Mark: strong reference-ları izlə',
    caption:
      "Map-dən Ada-ya çatır və onu mark edir. Ada-nın key-i artıq mark olunub, ona görə onun WeakMap dəyəri də mark olunur. Təkcə weak link-lər heç nəyi mark etmir: Bob mark-sız qalır.",
  },
  {
    title: 'Sweep: mark yoxdursa, garbage-dir',
    caption:
      'İzləniləcək heç nə qalmayıb. Mark-ı olmayan hər obyekt əlçatmazdır: draft, Bob və onun { seen } dəyəri. Aralarında cycle olsaydı, bu da onları xilas etməzdi.',
  },
  {
    title: 'Sweep olundu',
    caption: 'Garbage azad olunur və WeakMap-in Bob üçün entry-si onunla birlikdə yox olur. Növbəti dövr üçün mark-lar silinir.',
  },
  {
    title: 'Sızma',
    caption:
      'history hələ də Ada-nı saxlayır, ona görə 18-ci sətir onu geri oxuya bilir. Ada heç kimə lazım deyil, amma yalnız əlavə olunan uzunömürlü Map hər key-i yaşadır. Bu, sızmadır.',
  },
  {
    title: 'Hazırdır',
    caption:
      'Yaddaş ona heç bir əlçatan şey işarə etmədikdə azad olunur. history WeakMap olsaydı, Ada da Bob ilə birlikdə sweep olunardı. Bədəli: WeakMap-i iterate etmək və saymaq olmur.',
  },
]

export const legend = ['root', 'stack frame', 'marked', 'garbage']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          JavaScript-də <Code>free()</Code> yoxdur. Engine obyekti işləyən heç bir kod ona bir daha çata bilməyəndə azad
          edir. "Çatmaq"ın dəqiq mənası var: <Term>root</Term>-dan başlayıb obyektə gedən reference zənciri mövcuddur.
          Səhnədəki qırıq oxlar weak reference-lardır və heç vaxt zəncir sayılmır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Root-lar">
            global dəyişənlər, call stack-dəki hər frame-in dəyişənləri və host-un saxladığı şeylər, məsələn qeydiyyatdan
            keçmiş event listener-lər və gözləyən timer-lər.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Mark">
            root-lardan başlayıb hər strong reference-ı izlə və çatdığın hər obyekti mark et. WeakMap dəyəri yalnız onun
            key-i mark olunubsa izlənir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Sweep">
            mark-ı olmayan hər obyekt əlçatmazdır, ona görə yaddaşı geri alınır. Əlçatmaz obyektlər arasındakı cycle-lar
            onları yaşatmır.
          </KeyItem>
        </KeyList>
        <p className="mt-6">
          Real engine-lər nə vaxt və nə qədər toplamaq məsələsində daha ağıllıdır (V8 heap-i young və old generation-lara
          bölür və concurrent mark edir), amma tətbiq etdikləri qayda eynidir: əlçatan qalır, əlçatmaz gedir. Nə vaxt
          işləyəcəyini engine həll edir, ona görə nümunə həmin yeri şərhlə göstərir. Səhnədə sweep olunan obyektlər Node{' '}
          <Code>--expose-gc</Code> və <Code>FinalizationRegistry</Code> ilə işlədiləndə həqiqətən topladığı obyektlərdir.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Root-dan obyektə aparan hər hansı strong reference zənciri olduqca obyekt yaşayır.',
            'Dəyişənə null yazmaq bir reference-ı silir. Obyekt yalnız bu ona gedən son yol idisə azad olunur.',
            'JavaScript-də sızma (leak) hələ də əlçatan olan, amma artıq lazım olmayan yaddaşdır: böyüyən Map, heç vaxt silinməyən listener, heç vaxt təmizlənməyən timer.',
            'WeakMap və WeakSet key-lərini yaşatmır, WeakMap dəyəri isə yalnız key-i yaşadıqca yaşayır.',
            'WeakRef.deref() obyekti və ya undefined qaytarır. Bir sinxron job daxilində deref() nəticəsi yaşayır, ona görə job bitənə qədər onu rahat işlədə bilərsən.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Unudulmuş listener və timer-lər">
            <Code>addEventListener</Code> və <Code>setInterval</Code> host-u callback-ini saxlamağa məcbur edir, callback
            isə closure-unun gördüyü hər şeyi saxlayır. Unsubscribe funksiyasını (və ya <Code>AbortController</Code>-i)
            saxla və komponent yox olanda onu çağır.
          </Trap>
          <Trap title="Closure-lar bütün scope-u saxlayır">
            Öz funksiyasından çox yaşayan kiçik callback həmin funksiyanın böyük lokal dəyişənlərini yaşada bilər, çünki
            onlar bir environment record-u bölüşür. Artıq lazım olmayan böyük lokalları null et və ya callback-i kənara
            çıxar.
          </Trap>
          <Trap title="Weak kolleksiyalar ölçülü cache deyil">
            WeakMap-də <Code>size</Code>, <Code>keys()</Code> və iterasiya yoxdur, key-lər isə obyekt (və ya qeydiyyatsız
            symbol) olmalıdır. Limitli LRU cache lazımdırsa, sənə Map və öz eviction məntiqin lazımdır.
          </Trap>
          <Trap title="Məntiqi finalizer-lər üzərində qurma">
            <Code>FinalizationRegistry</Code> callback-ləri gec işləyə və ya heç işləməyə bilər. Onları diaqnostika və ya
            təmizlik üçün ehtiyat vasitə kimi işlət, vacib nəyisə azad etməyin yeganə yolu kimi heç vaxt.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="İtirilmiş unsubscribe: nə çap olunur və nə sızır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="İkinci mount-un unsubscribe funksiyası atılıb, ona görə onun onPing-ini heç vaxt silmək olmayacaq. Set həmin closure-a, onun vasitəsilə də big array-inə root-dan çatan zəncirdir."
          />
          <Quiz
            question="WeakMap-dən nə soruşa bilərsən?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="WeakMap-də size və iterasiya yoxdur, çünki collector işləyəndə entry-lər istənilən an yox ola bilər. Key-lər obyekt (və ya qeydiyyatsız symbol) olmalıdır; string key TypeError atır."
          />
          <Quiz
            question="Eyni job-da WeakRef: nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="WeakRef yaratmaq onun hədəfini cari sinxron job bitənə qədər yaşadır, collection işləsə belə (--expose-gc və gc() ilə yoxlanılıb). deref() yalnız sonrakı job-da undefined qaytara bilər."
          />
        </div>
      </Section>
    </Article>
  )
}
