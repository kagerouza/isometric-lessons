import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "External stores and tearing". Technical terms (store, subscribe, snapshot,
 * listener, render, commit, tearing, component, hook, effect, lane…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'React-dən kənar store',
    caption:
      'count və listeners adi module dəyişənləridir. React onların dəyişdiyini görə bilmir, ona görə store iki şey təqdim edir: dəyişiklikdən xəbər tutmaq üçün subscribe, cari value-nu oxumaq üçün getSnapshot.',
  },
  {
    title: 'App render olur',
    caption: 'App store-u oxumur. O, birbaşa store.inc-ə bağlı button və iki Badge component-i render edir.',
  },
  {
    title: 'Cart snapshot oxuyur',
    caption: 'useSyncExternalStore render zamanı getSnapshot-u çağırır və 0 alır. React bu value-nu sonra müqayisə etmək üçün yadda saxlayır.',
  },
  {
    title: 'Menu snapshot oxuyur',
    caption: 'İkinci Badge də eyni şeyi edir və 0 oxuyur. Hər iki render store-un eyni value-sunu gördü.',
  },
  {
    title: 'Commit, hələ subscribe yoxdur',
    caption: 'React DOM-u yazır. Hələ heç kim subscribe olmayıb: render side effect-siz qalmalıdır, ona görə subscribe commit-dən sonraya qalır.',
  },
  {
    title: 'Cart subscribe olur',
    caption:
      'Commit-dən sonra effect-də React Cart üçün listener ilə store.subscribe-u çağırır. Arada store dəyişibsə deyə getSnapshot-u bir daha yoxlayır.',
  },
  {
    title: 'Menu subscribe olur',
    caption: 'Hook-u çağıran hər component öz listener-ini alır. Set-də indi iki funksiya var. App-in listener-i yoxdur: o, store-u heç oxumayıb.',
  },
  {
    title: 'Klik: count++',
    caption: 'Klik store.inc-i işə salır. count 1 olur. Bu adi JavaScript-dir: setState yoxdur, ona görə React hələ heç nə bilmir.',
  },
  {
    title: 'Store xəbər verir',
    caption:
      'inc hər listener-i çağırır. Hər biri getSnapshot-dan yeni value-nu alır, render olduğu value ilə Object.is ilə müqayisə edir (0 və 1) və öz component-inin re-render-ini planlaşdırır.',
  },
  {
    title: 'Cart yenidən render olur',
    caption: 'Yalnız subscribe olmuş component-lər işləyir; React onlardan yuxarıdakı hər şeyi keçir. Cart getSnapshot-u yenidən çağırır və 1 oxuyur.',
  },
  {
    title: 'Menu yenidən render olur',
    caption: 'Menu də 1 oxuyur. Hər iki update eyni synchronous lane-də planlaşdırıldı, ona görə bir keçiddə render olurlar.',
  },
  {
    title: 'Commit: yalnız subscriber-lər render oldu',
    caption: 'Hər iki <b> 1 göstərir. App yenidən render olmadı: store dəyişikliyi subscribe olan component-lərə və onların child-larına çatır, yuxarıya yox.',
  },
  {
    title: 'Tearing yoxdur',
    caption:
      'Concurrent render Cart ilə Menu arasında dayana bilər. Store o boşluqda dəyişsəydi, Cart 0, Menu isə 1 göstərərdi: tearing. Bu hook dəyişikliyi görür və render-i synchronous təkrarlayır.',
  },
]

export const legend = ['render / snapshot oxunur', 'render olub / subscribe olub', 'store dəyişib / re-render növbədə', 'boşda']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>External store</Term> React-in sahib olmadığı istənilən state-dir: module dəyişəni, Redux və ya Zustand
          store-u, <Code>navigator.onLine</Code>, WebSocket cache-i. React onun dəyişdiyini görə bilmir, ona görə{' '}
          <Code>useSyncExternalStore</Code> store-dan iki funksiya istəyir:
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="getSnapshot()">
            cari value-nu qaytarır. React onu hər render-də çağırır və nəticələri <Code>Object.is</Code> ilə müqayisə
            edir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="subscribe(listener)">
            callback qeydə alır və unsubscribe funksiyası qaytarır. React onu commit-dən sonra, hook-u işlədən hər
            component üçün bir dəfə çağırır.
          </KeyItem>
        </KeyList>
        <p>
          Store listener-i çağıranda React təzə snapshot oxuyur. Fərqlidirsə, həmin component child-ları ilə birlikdə
          yenidən render olur, yuxarıdakı component-lər isə yox. Heç vaxt subscribe olmayan component-lər boşda qalır.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Store dəyişməyibsə getSnapshot eyni value-nu qaytarmalıdır. Saxlanmış primitive və ya cache olunmuş obyekt qaytar, heç vaxt yenisini yox.',
            'Store hər dəyişiklikdən sonra listener-lərini çağırmalıdır. Xəbər vermədən mutate etmək ekranı köhnə saxlayır.',
            'subscribe-u sabit saxla (component-dən kənarda təyin et). Hər render-də yeni funksiya React-i unsubscribe və yenidən subscribe etməyə məcbur edir.',
            'Re-render yalnız snapshot Object.is ilə fərqlənəndə olur, ona görə kiçik hissə seçmək kimin yeniləndiyini daraldır.',
            'Store-un yaratdığı update-lər synchronous render olur, heç vaxt time-slice olunmur; hook tearing-dən belə qaçır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="getSnapshot-dan təzə obyekt sonsuz dövrə salır">
            <Code>{'() => ({ count })'}</Code> hər çağırışda yeni obyektdir, ona görə React həmişə dəyişiklik görür və
            render edir, sonra yenə oxuyur, yenə. Development-də React "The result of getSnapshot should be cached"
            xəbərdarlığı verir, sonra "Maximum update depth exceeded" ilə dayanır. Saxlanmış obyektin özünü qaytar və ya
            törəmə obyekti cache et.
          </Trap>
          <Trap title="Tearing və useEffect + useState-in niyə yetmədiyi">
            Concurrent render-də React component-lər arasında dayana bilər. External store həmin fasilədə dəyişsə,
            ondan əvvəl render olan component-lər köhnə, sonrakılar isə yeni value göstərir: UI <Term>tearing</Term>-ə
            uğrayır. useSyncExternalStore commit-dən əvvəl oxuduğu hər snapshot-u yoxlayır; biri dəyişibsə, render-i atır
            və synchronous təkrarlayır, ona görə bir commit heç vaxt store-un iki versiyasını qarışdırmır.
          </Trap>
          <Trap title="Transition-lardan imtina edir">
            Store update-ləri synchronous olduğu üçün store dəyişikliyini <Code>startTransition</Code>-a bükmək onu
            dayandırıla bilən etmir. Store-un idarə etdiyi render yavaşdırsa, yavaş hissəni{' '}
            <Code>useDeferredValue</Code> arxasında saxla və ya value-nu React state-inə köçür.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Heç vaxt eyni olmayan snapshot: mount-da nə olur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Hər getSnapshot çağırışı yeni obyekt qaytarır, ona görə React-in render etdiyi value növbəti oxunuşla heç vaxt uyğun gəlmir. React nəticənin cache olunmalı olduğunu xəbərdar edir, re-render-ləri məcbur etməyə davam edir və 'Maximum update depth exceeded' ilə dayanır."
          />
          <Quiz
            question="Bir sahəni seçmək: klikdə kim yenidən render olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Hər iki component subscribe olub, ona görə hər iki listener işləyir. Amma User-in snapshot-u hələ də 'Ada' string-idir, Object.is ilə bərabərdir, ona görə React onu keçir. Yalnız Theme-in snapshot-u dəyişdi."
          />
          <Quiz
            question="Xəbər vermədən mutate: nə log olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Klik count-u dəyişir, amma listener-ləri heç vaxt çağırmır və React-dən render istəyən başqa heç nə yoxdur. Snapshot yalnız render zamanı oxunur, ona görə ekran başqa bir şey render yaradana qədər 0 göstərir."
          />
        </div>
      </Section>
    </Article>
  )
}
