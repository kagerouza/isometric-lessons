import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "process.nextTick and microtasks". Technical terms (nextTick, microtask, queue,
 * promise, callback, phase, timer, event loop, main thread, drain…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'İki timer',
    caption: 'Hər iki callback timers phase-ində gözləyir. Main script bitənə qədər loop-dakı heç nə işləyə bilməz.',
  },
  {
    title: 'İki microtask',
    caption:
      'Resolve olunmuş promise-də .then və queueMicrotask ikisi də V8-in microtask queue-suna əlavə edir. O, first in, first out-dur: then 1 microtask 2-dən öndədir.',
  },
  {
    title: 'İki nextTick',
    caption:
      'process.nextTick-in ayrıca queue-su var və o, V8-ə yox, Node-a aiddir. Ən sonda yazılıb, amma bu queue-ya birinci xidmət olunur.',
  },
  {
    title: 'Script bitir',
    caption: 'sync çap olunur və script bitir. Hər callback-dən sonra olduğu kimi, Node loop tərpənməzdən əvvəl hər iki queue-nu boşaldır.',
  },
  {
    title: 'Əvvəl nextTick queue',
    caption: 'Node V8-ə hər hansı promise callback-i işlətməyə icazə verməzdən əvvəl nextTick queue-nu boşaldır. tick 1 işləyir.',
  },
  {
    title: 'Hamısı',
    caption: 'Boşaltmaq sona qədər boşaltmaq deməkdir: tick 2 də işləyir. Node yalnız indi növbəni V8-in microtask queue-suna verir.',
  },
  {
    title: 'Sonra promise queue',
    caption: 'then 1 işləyir. Hələ də heç bir phase yanmır: loop ilk dövrəsinə başlamayıb.',
  },
  {
    title: 'Promise-dən nextTick',
    caption: 'then 1 tick qoyur. nextTick queue artıq boş deyil, amma V8 öz queue-sunu boşaltmağın ortasındadır.',
  },
  {
    title: 'V8 öz queue-sunu bitirir',
    caption: 'V8 idarəni geri verməzdən əvvəl bütün microtask-ları işlədir, ona görə microtask 2 yeni tick-dən qabağa keçir.',
  },
  {
    title: 'Yenə tick-lərə',
    caption:
      'Node nextTick queue-nu yenidən yoxlayır, tick in then-i tapır və işlədir. Hər iki queue boşalana qədər belə növbələşir.',
  },
  {
    title: 'Phase: timers, timeout 1',
    caption: 'Hər iki queue boşdur, ona görə loop başlayır və timers-ə çatır. timeout 1 işləyir. timeout 2-nin də vaxtı çatıb, amma gözləməlidir.',
  },
  {
    title: 'timeout 1 üç callback qoyur',
    caption: 'Promise callback-i, tick və immediate. Hər biri öz queue-suna düşür: microtask-lar, nextTick və check phase.',
  },
  {
    title: 'İki timer arasında: tick-lər',
    caption:
      'Node 11-dən bəri hər iki queue hər bir callback-dən sonra boşalır, hətta eyni phase-dəki iki timer arasında da. tick in t1 timeout 2-dən əvvəl işləyir.',
  },
  {
    title: 'Sonra promise',
    caption: 'nextTick queue boşdur, ona görə V8 öz queue-sunu işlədir: then in t1.',
  },
  {
    title: 'İndi timeout 2',
    caption: 'Hər iki queue yenə boşdur və timers phase vaxtı çatmış növbəti timer ilə davam edir.',
  },
  {
    title: 'Phase: check',
    caption:
      'Loop poll-dan keçib check-ə çatır və immediate ən sonda işləyir. Ardıcıllıq: sync, tick-lər, promise-lər, sonra bir-bir phase-lər, hər callback-dən sonra hər iki queue boşaldılmaqla.',
  },
]

export const legend = ['main thread-də işləyir', 'phase-də gözləyir', 'nextTick / microtask']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Loop phase-ləri hekayənin hamısı deyil. Növbəni kəsən daha iki queue var və onlar <Term>hər</Term>{' '}
          callback-dən sonra yoxlanılır: main script-dən sonra, hər timer-dən sonra, hər I/O callback-indən sonra, hər
          immediate-dən sonra. Hər ikisi boşalmayınca loop növbəti callback-ə, növbəti phase-i demirik, keçə bilməz.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="nextTick queue">
            <Code>process.nextTick(fn)</Code>. Node-a aiddir. Birinci və tam boşaldılır, boşaldarkən əlavə olunan
            tick-lər də daxil.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Microtask queue">
            <Code>.then</Code> / <Code>await</Code> davamları və <Code>queueMicrotask</Code>. V8-ə aiddir. İkinci
            boşaldılır; V8 başlayandan sonra idarəni geri verməzdən əvvəl bütün microtask-ları işlədir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Phase-lər">
            timers, poll, check və qalanları, əvvəlki dərsdəki kimi. Bir dəfəyə bir callback, aralarında tam boşaltma
            ilə.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar, ardıcıllıqla">
        <Rules
          items={[
            'Callback (və ya main script) sona qədər işləyir.',
            'Node nextTick queue-nu boşalana qədər işlədir.',
            'V8 microtask queue-nu boşalana qədər işlədir. Burada qoyulan tick bu boşaltmanın sonunu gözləyir.',
            'Hər hansı queue-ya yeni element düşübsə, 2-ci qaydaya qayıt.',
            'Yalnız bundan sonra loop növbəti callback-i götürür: eyni phase-dəki növbətini və ya növbəti phase-in birincisini.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Rekursiv nextTick loop-u ac qoyur">
            nextTick queue boşalana qədər işlənir, ona görə başqa tick qoyan tick onun boşalmasına heç vaxt imkan
            vermir. Nə timer, nə I/O callback-i, nə də gələn request işləyir və heç nə səni xəbərdar etmir. Daim yeni
            promise-lər qoyan promise zənciri də eyni şeyi edir. İş hissələri arasında loop-a növbə vermək üçün{' '}
            <Code>setImmediate</Code> işlət.
          </Trap>
          <Trap title="Node 10 və köhnələri phase-ə görə boşaldırdı">
            Node 11-dən əvvəl queue-lar yalnız phase-lər arasında boşaldılırdı, ona görə vaxtı çatmış iki timer ard-arda
            işləyirdi, onların tick və promise-ləri isə hər ikisindən sonra. Node 11-dən bəri onlar hər callback-dən
            sonra boşalır, brauzerlərdəki kimi. Köhnə blog yazıları hələ də köhnə ardıcıllığı göstərir.
          </Trap>
          <Trap title="Top-level await-dən sonra promise-lər birinci gedir">
            Top-level <Code>await</Code> işlədən (və ya onu işlədən module-u import edən) ES module V8-in öz microtask
            emalının içində davam edir. Onun gövdəsi bitəndə V8 Node nextTick queue-suna çatmamış promise-ləri boşaltmağa
            davam edir, ona görə <Code>then</Code> <Code>tick</Code>-dən əvvəl çap olunur. <Code>await</Code> olmadan Node 26
            module-u CommonJS faylı kimi işlədir: əvvəl <Code>tick</Code>. Üçüncü quiz bunu göstərir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Tick qoyan tick: timer nə görür?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Timer-in vaxtı 1 ms sonra çatır, amma nextTick queue daim dolur və Node o boşalmayınca onu tərk etmir. 100 000 tick-in hamısı əvvəl işləyir. Limit olmasaydı, timer heç vaxt işləməzdi."
          />
          <Quiz
            question="Promise-lərin içində tick-lər, tick-lərin içində promise-lər: ardıcıllıq necədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="F sinxrondur. Əvvəl tick queue boşalır: A, o da B-ni (microtask) və C-ni (tick) qoyur; C eyni boşaltmada işləyir. Sonra V8 microtask-ları boşaldır: D (birinci qoyulub), sonra B. D E-ni qoyub, ona görə Node tick-lərə qayıdır: E."
          />
          <Quiz
            question="Eyni üç sətir ES module-da (order.mjs), top-level await-dən sonra: ardıcıllıq necədir?"
            code={quizzes[2].code}
            filename={quizzes[2].filename}
            answer={quizzes[2].answer}
            explanation="await-dən sonra module gövdəsinin qalanı V8-in microtask emalının bir hissəsi kimi işləyir. O bitəndə V8 öz queue-su ilə davam edir, ona görə then Node nextTick queue-nu boşaltmamış işləyir. await sətri olmadan (və ya CommonJS .js faylında) eyni kod sync, tick, then çap edir."
          />
        </div>
      </Section>
    </Article>
  )
}
