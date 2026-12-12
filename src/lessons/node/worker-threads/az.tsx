import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Worker threads". Technical terms (worker thread, main thread, isolate, heap,
 * event loop, message port, structured clone, transferList, ArrayBuffer…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Hələlik bir thread',
    caption: 'Hər Node proqramı kimi: bir V8 isolate işlədən bir thread, bir heap və bir event loop. Aşağıdakı hər şey o heap-də yaşayır.',
  },
  {
    title: 'Main tərəfdə global',
    caption: 'globalThis.who main isolate-in global obyektinin property-sidir. Yadda saxla: worker onu axtaracaq.',
  },
  {
    title: 'new Worker thread başladır',
    caption:
      'Öz V8 isolate-i, öz heap-i və öz event loop-u olan əsl OS thread-i. eval: true ilə string onun kodudur. Açılması bir neçə ms çəkir; main gözləmir.',
  },
  {
    title: 'Obyekt və buffer',
    caption: 'obj adi obyektdir. buf ArrayBuffer-dir: main thread-ə məxsus 1024 byte xam yaddaş.',
  },
  {
    title: 'postMessage: birini kopyala, birini köçür',
    caption:
      'Structured clone alqoritmi obj-u elə indi mesaja kopyalayır. buf transfer list-dədir, ona görə yaddaşı köçürülür: main-in ArrayBuffer-i detached qalır, uzunluğu 0 byte.',
  },
  {
    title: 'Göndərənin buffer-i boşdur',
    caption: 'postMessage-dən dərhal sonra buf.byteLength 0-dır. Ondan heç nə oxuya bilməzsən; byte-lar indi mesaja məxsusdur.',
  },
  {
    title: 'Main-də 50 ms-lik timer',
    caption: 'Bu timer main thread-in loop-una aiddir. Worker işləyərkən main-in boş qalıb-qalmadığını o göstərəcək.',
  },
  {
    title: 'Main script bitdi',
    caption:
      'Message listener qeydiyyatdan keçdi və script bitir. Main thread boşdur; loop-u fırlanır, timer-i və mesajları gözləyir.',
  },
  {
    title: 'Worker öz kopyasını alır',
    caption:
      'Açılandan sonra worker-in öz loop-u mesajı çatdırır. Onun heap-ində kopyadan qurulmuş təzə obj və buf-un 1024 byte-ı yaranır, indi bu thread-ə məxsus.',
  },
  {
    title: 'Kopyanı dəyişmək',
    caption: 'obj.n = 99 yalnız worker-in obyektini dəyişir. İki heap heç nə paylaşmır, ona görə main-in obj-u hələ də n: 1 deyir.',
  },
  {
    title: 'Worker hesablayır',
    caption:
      'Yarım milyard toplama, təxminən 400 ms CPU. Worker-in thread-i tam məşğuldur; main thread başqa nüvədə işləyir və toxunulmaz qalır.',
  },
  {
    title: 'Main cavab verməyə hazırdır',
    caption:
      '~50 ms-də timer vaxtında işləyir, worker isə hələ dövrünün içindədir. O dövr main-də işləsəydi, bu sətir ~400 ms gözləyərdi.',
  },
  {
    title: 'Worker cavab göndərir',
    caption:
      'Yenə structured clone, bu dəfə əks istiqamətdə. typeof who "undefined"-dır: worker-in öz global obyekti var. bytes 1024-dür, çünki buffer həqiqətən köçdü.',
  },
  {
    title: 'Main cavabı alır',
    caption: 'Main loop message listener-i cavabdan klonlanmış yeni obyektlə işlədir.',
  },
  {
    title: 'Original heç dəyişmədi',
    caption: 'main obj.n hələ də 1-dir. postMessage heç vaxt obyekt paylaşmır; ya kopya verir, ya da transferList-də göstərdiyin yaddaşı köçürür.',
  },
  {
    title: 'terminate() və exit',
    caption:
      'terminate() worker-in thread-ini dayandırır, isolate-ini və heap-ini azad edir. Onsuz worker-in açıq port-u process-i sağ saxlayardı. İndi heç nə qalmayıb, Node çıxır.',
  },
]

export const legend = ['main thread işləyir', 'worker thread işləyir', 'gözləyən mesaj və ya timer', 'təzə çatdırılıb', 'boş / saxlanılır']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Worker thread</Term> eyni process-in içində ikinci JavaScript runtime-dır: öz V8 isolate-i, öz heap-i,
          öz global-ları və öz event loop-u olan əsl OS thread-i. İki tərəf heç bir obyekt paylaşmır. Onlar{' '}
          <Term>message port</Term> vasitəsilə danışır və hər mesaj ya structured clone alqoritmi ilə kopyalanır, ya da{' '}
          <Code>transferList</Code>-də göstərdiyin buffer-lər üçün köçürülür.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Main thread">
            adi proqramın. Worker hesablayarkən timer-ləri və I/O callback-lərini işlətməkdə sərbəst qalır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Worker thread">
            fayldan və ya <Code>{'{ eval: true }'}</Code> ilə string-dən başlayır. İçəridə <Code>parentPort</Code>{' '}
            kanalın o biri ucudur.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Message port">
            bir tərəfdəki <Code>postMessage</Code> o biri tərəfin loop-unda <Code>'message'</Code> event-inə çevrilir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            <>
              <Code>new Worker(file)</Code> və ya <Code>new Worker(code, {'{ eval: true }'})</Code> thread-i başladır. Bir
              faylı hər iki tərəf üçün işlətmək istəsən, <Code>__filename</Code>-ə yenidən gir və{' '}
              <Code>isMainThread</Code> ilə budaqlan.
            </>,
            'postMessage dəyəri çağırdığın anda klonlayır. Sonrakı dəyişikliklər o biri tərəfə görünmür.',
            'Klon data-nı saxlayır (obyektlər, array-lər, Map, Set, Date, typed array-lər, error-lar), amma prototype-ları və class kimliyini atır, funksiyalarda isə DataCloneError throw edir.',
            <>
              <Code>transferList</Code>-dəki <Code>ArrayBuffer</Code> kopyalanmır, köçürülür: alan byte-ları alır,
              göndərənin buffer-i detached olur, <Code>byteLength</Code> 0.
            </>,
            'Worker-dəki CPU işi başqa nüvədə gedir. Main loop timer və request-lərə xidmət etməyə davam edir; bütün məqsəd budur.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Worker-lər pulsuz deyil">
            Hər biri yeni isolate açır: bir neçə millisaniyə və bir neçə megabyte. Hər request üçün bir worker yox,
            başlanğıcda kiçik sabit pool qur və ona iş göndər. I/O üçün worker kömək etmir: event loop bunu onsuz da
            edir.
          </Trap>
          <Trap title="Açıq port process-i sağ saxlayır">
            Worker <Code>parentPort</Code>-u dinlədikcə heç bir tərəf çıxa bilmir. Bu nümunə{' '}
            <Code>w.terminate()</Code> olmadan sonsuza qədər asılı qalır. Port-u bağla, <Code>terminate()</Code> çağır və
            ya worker-ə <Code>unref()</Code> et.
          </Trap>
          <Trap title="Böyük data-nı kopyalamaq yavaşdır">
            Böyük obyekti klonlamaq hər iki thread-də vaxt aparır. Əvəzində <Code>ArrayBuffer</Code>-i transfer et və ya
            yaddaşı paylaşmaq üçün <Code>SharedArrayBuffer</Code> işlət; paylaşmanın gətirdiyi race-ləri JavaScript
            kursunun Workers və Atomics dərsi izah edir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Port-dan class instance-ı: nə gəlib çatır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Structured clone prototype-u yox, öz data property-lərini kopyalayır. Alan tərəf x və y olan adi obyekt alır, ona görə instanceof Point false-dur. Thread-lər arasında da eyni şey olur."
          />
          <Quiz
            question="Method-u olan mesaj: nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Funksiyalar klonlana bilmir. postMessage heç nə göndərilməmiş sinxron throw edir, ona görə 'sent' heç vaxt çap olunmur, catch isə DataCloneError yazır."
          />
          <Quiz
            question="Typed array-in buffer-ini transfer etmək: iki uzunluq nədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Buffer transfer list-dədir, ona görə dərhal mesaja köçür və göndərənin view-u 0 uzunluqla qalır. Çatdırılma asinxrondur, ona görə əvvəl 'sent' çap olunur; sonra alan tərəf 4 byte-ın hamısını görür."
          />
        </div>
      </Section>
    </Article>
  )
}
