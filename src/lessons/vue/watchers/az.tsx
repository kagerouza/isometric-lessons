import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Watchers". Technical terms (watch, watchEffect, watcher, callback, source, getter, deep, flush,
 * queue, cleanup, await, request, render, DOM…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'watch dəyişikliyi gözləyir',
    caption:
      'watch(q, cb) dəyərini yadda saxlamaq üçün q-nu indi oxuyur, amma cb-ni çağırmır. q dəyişəndə onu yeni və köhnə dəyərlə çağıracaq.',
  },
  {
    title: 'watchEffect dərhal işləyir',
    caption:
      'watchEffect-in source siyahısı yoxdur. O dərhal işləyir və nəyi oxuyursa, onu izləyir: burada q.value. effect a çap edir.',
  },
  {
    title: 'İki yazma, hələ heç nə',
    caption:
      'q iki dəfə dəyişir. Hər iki watcher növbəti render-dən əvvəl işləmək üçün bir dəfə queue-ya düşür və heç nə çap olunmur. Heç bir callback ab-ni görməyəcək.',
  },
  {
    title: 'Queue boşalır',
    caption:
      'Növbəti tick-də hər watcher bir dəfə işləyir. watch köhnə a və yeni abc alır; ab heç kim baxmamış üzərinə yazıldı. Watcher hər yazmanı yox, dəyərləri görür.',
  },
  {
    title: 'Getter shallow-dur',
    caption:
      'Hər iki watcher cart.items qaytaran getter işlədir. deep olmadan Vue yalnız cart.items-in oxunmasını izləyir: array-i əvəz etsən işləyir, dəyişsən yox.',
  },
  {
    title: 'push: yalnız deep işləyir',
    caption:
      'push array-i yerində dəyişir, cart.items isə hələ eyni array-dir. Shallow watcher heç nə görmür. deep: true array-in içinə girdi, ona görə işləyir.',
  },
  {
    title: 'immediate request 1-i başladır',
    caption:
      'immediate: true callback-i id 1 ilə indi işlədir. O cleanup qeyd edir, load(1)-i başladır və await-də gözləyir. Cavab hələ gəlməyib.',
  },
  {
    title: 'Yeni id köhnə run-ı təmizləyir',
    caption:
      'id 2 olur. Callback yenidən işləməzdən əvvəl Vue run 1-in qeyd etdiyi cleanup-ı çağırır, o da run 1-i stale işarələyir. Run 2 load(2)-ni başladır. Hər iki request yoldadır.',
  },
  {
    title: 'Yeni cavab birinci gəlir',
    caption:
      'id 2 üçün Ben gəlir. Run 2 stale deyil, ona görə await-i bir microtask sonra davam edəndə shown-u Ben edir.',
  },
  {
    title: 'Köhnə cavab atılır',
    caption:
      'id 1 üçün Ana gec gəlir. Cleanup olmasaydı, run 1 indi Ben-i Ana ilə əvəz edərdi. Onun stale bayrağı qalxıb, ona görə dropped Ana çap edir və qayıdır.',
  },
  {
    title: 'Ekran son id-yə uyğundur',
    caption:
      'shown Ben-dir, istifadəçinin son istədiyi id-nin cavabı. onWatcherCleanup ilk await-dən əvvəl çağırılmalıdır, yoxsa Vue onu bu run-a bağlaya bilmir.',
  },
]

export const legend = [
  'indi işləyir',
  'source, queue-dakı job, yolda olan request',
  'lazım olduğu kimi işlədi və ya tətbiq olundu',
  'qaçırıldı, stale və ya atıldı',
  'hələ işləməyib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Computed dəyər çıxarır; <Term>watcher</Term> isə data dəyişəndə nəsə edir: fetch, save, log, DOM-a toxunmaq.{' '}
          <Code>watch(source, cb)</Code> yalnız öz source-unu izləyir və səni yeni və köhnə dəyərlə çağırır.{' '}
          <Code>watchEffect(fn)</Code> <Code>fn</Code>-i indi işlədir və render kimi nəyi oxuyubsa, onu izləyir. Hər ikisi
          yerindəcə çağırılmır, queue-ya düşür: default olaraq növbəti komponent update-indən əvvəl, son dəyərlə bir dəfə
          işləyir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-neutral" name="Lazy və ya dərhal">
            <Code>watch</Code> <Code>immediate: true</Code> verməsən ilk dəyişikliyi gözləyir; <Code>watchEffect</Code>{' '}
            həmişə dərhal işləyir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Shallow və ya deep">
            getter source <Code>Object.is</Code> ilə müqayisə olunur, ona görə qaytardığı array-i mutate etmək heç nəyi
            işlətmir. <Code>deep: true</Code> ver və ya reactive object-in özünü watch et, o default olaraq deep-dir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Nə vaxt işləyir">
            <Code>flush: 'pre'</Code> (default) komponent update-indən əvvəl, DOM köhnədir; <Code>'post'</Code> sonra,
            yeni DOM ilə; <Code>'sync'</Code> düz yazmanın içində, hər dəfə.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Hər run-a cleanup">
            <Code>onWatcherCleanup(fn)</Code> <Code>fn</Code>-i növbəti run-dan əvvəl və watcher dayananda işlədir, ona
            görə async run əvəz olunduğunu bilə bilir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Dəyəri computed ilə çıxar; yalnız side effect üçün watch et.',
            'Hər async watcher-in stale nəticəni nəzərə almamaq yolu olmalıdır: bayraqlı onWatcherCleanup və ya abort etdiyi AbortController.',
            'onWatcherCleanup-ı ilk await-dən əvvəl çağır, və ya callback-in üçüncü arqumenti onCleanup-ı işlət.',
            'Bir key üçün getter watch et (() => state.key); deep: true-nu yalnız iç dəyişikliklər həqiqətən vacib olanda əlavə et, o bütün dəyəri gəzir.',
            'Callback DOM-u oxuyursa flush: post işlət; hər bir yazma lazım deyilsə sync-dən qaç.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Source yox, dəyər watch etmək">
            <Code>watch(state.count, cb)</Code> Vue-nun izləyə biləcəyi şeyi yox, 0 rəqəmini ötürür. Vue{' '}
            <Code>Invalid watch source</Code> xəbərdarlığı edir və səni heç vaxt çağırmır.{' '}
            <Code>{'() => state.count'}</Code> ötür.
          </Trap>
          <Trap title="Son yazma qalib gəlir, əvvəlkilər itir">
            Flush-dan əvvəl iki yazma son dəyərlə bir callback deməkdir. Hər dəyər lazımdırsa (undo tarixçəsi),{' '}
            <Code>flush: 'sync'</Code> işlət və ya yazdığın yerdə list-ə əlavə et.
          </Trap>
          <Trap title="Sonradan yaratdığın watcher-lər">
            <Code>setup</Code> daxilində yaradılan watcher komponent unmount olanda dayanır. <Code>await</Code>-dən sonra
            və ya timeout-da yaradılan heç bir komponentə məxsus deyil və işləməyə davam edir: qaytardığı stop funksiyasını
            saxla və çağır.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node-da real Vue 3.5 ilə işləyir. <Code>load</Code> resolve funksiyası <Code>pending</Code>-də saxlanan
            saxta request-dir, ona görə cavabların gəlmə ardıcıllığını nümunə özü seçir; real şəbəkədə bu təsadüfidir.
            Quiz-lər <Code>import</Code> sətrini buraxır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu search watcher-i approve edərdinmi? İstifadəçi an, sonra ben yazdı. Ekranda nə qalır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. an üçün cavab sonuncu gəlir və Ben-in üstünə yazır, ona görə ekran ben sorğusu üçün Ana göstərir. await-dən əvvəl onWatcherCleanup qeyd et və run stale olanda yazmanı burax, və ya köhnə request-i abort et."
          />
          <Quiz
            filename="predict.js"
            question="Fərqli flush vaxtı olan üç watcher paraqrafı oxuyur. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="sync yazmanın içində, set çap olunmazdan əvvəl işləyir və köhnə DOM-u görür. pre növbəti tick-də komponent update olmazdan əvvəl işləyir: hələ 1. post update-dən sonra işləyir və 2 görür."
          />
          <Quiz
            filename="predict.js"
            question="Eyni state üzərində üç watcher, iki dəyişiklik. Hansılar işləyir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Reactive object-i watch etmək deep-dir, ona görə A hər iki dəfə işləyir. Adı dəyişmək eyni user object-ini saxlayır, ona görə B (shallow getter) işləmir; C işləyir. user-i əvəz etmək B-ni işlədir, amma ad hələ Ben-dir, ona görə C susur."
          />
        </div>
      </Section>
    </Article>
  )
}
