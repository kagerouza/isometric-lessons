import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Fixing leaks for good". Technical terms (garbage collector, gc, root, leak, retainer path,
 * heap snapshot, Map, WeakMap, WeakRef, listener, closure, callback, interval, cleanup…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İki cache, hər birində bir key',
    caption:
      'Map key a-nı adi, güclü reference ilə saxlayır. WeakMap isə key b-ni zəif saxlayır: onun entry-si yalnız b-ni başqa nəsə yaşatdıqca yaşayır. a və b dəyişənləri hələ də hər ikisinə işarə edir.',
  },
  {
    title: 'Proqram buraxır',
    caption:
      'a = b = null dəyişənləri atır. Proqramın hər iki obyektlə işi bitib, ona görə onlara işarə edən yeganə şey cache-dir.',
  },
  {
    title: 'Map key-lərini saxlayır',
    caption:
      'gc() işləyir. Collector Map-dən a-ya hələ də çata bilir, ona görə a qalır. Leak budur: heç kimin bir daha oxumayacağı, əbədi saxlanan cache entry-si.',
  },
  {
    title: 'WeakMap key-lərini buraxır',
    caption:
      'Zəif reference sayılmır. b-yə heç bir güclü yol çatmır, ona görə o toplanır və WeakMap entry-si də onunla gedir. WeakRef indi undefined qaytarır.',
  },
  {
    title: 'mount() view-u subscribe edir',
    caption:
      'mount view və onu oxuyan onTick listener-i yaradır, onTick-i uzunömürlü bus-a qoyur. Bus indi listener-in closure-u vasitəsilə view-a çatır.',
  },
  {
    title: 'Retainer path',
    caption:
      'mount qayıdıb və view-u başqa heç nə saxlamır, amma gc onu saxlayır: bus → onTick → view. Heap snapshot-da Retainers paneli məhz bu zənciri göstərir.',
  },
  {
    title: 'unmount() ilk link-i kəsir',
    caption:
      'unmount mount-un qeyd etdiyi cleanup-ı işlədir: bus.off onTick-i silir. Yalnız bus-dan gələn edge kəsilir və bu kifayətdir: indi onTick-ə və view-a heç nə çatmır.',
  },
  {
    title: 'Sübut et: collected, 0 listener',
    caption:
      'Əvvəlki yoxlama indi collected deyir və bus-da 0 tick listener var. Düzəliş diff-i oxumaqla yox, leak-i göstərən ölçmənin özü ilə sübut olunur.',
  },
  {
    title: 'setInterval callback-ini saxlayır',
    caption:
      'poll callback-i data-nı oxuyan interval başladır. Node-un timer siyahısı aktiv interval-ı, interval callback-ini, callback-in closure-u isə data-nı saxlayır.',
  },
  {
    title: 'Interval özü-özünə bitmir',
    caption:
      'gc data-nı saxlayır: timers → interval cb → data. Timeout-dan fərqli olaraq interval heç vaxt bitmir, ona görə callback-in çata bildiyi hər şey kimsə clearInterval çağırana qədər qalır.',
  },
  {
    title: 'clearInterval link-i kəsir',
    caption:
      'clearInterval interval-ı timer siyahısından silir. Callback və data indi əlçatmazdır və növbəti toplanmanı gözləyir.',
  },
  {
    title: 'Yenə sübut et',
    caption: 'gc işləyir və data toplanır. Eyni ölçmə, əks cavab: düzəlişin işlədiyinin sübutu budur.',
  },
  {
    title: 'Hər düzəliş bir edge kəsir',
    caption:
      'Leak root-dan işin bitdiyi bir şeyə gedən yoldur. Yolu tap, onun sənə aid ilk link-ini kəs (zəif key, off(), clearInterval), sonra yenidən ölç. Key a hələ də leak edir.',
  },
]

export const legend = ['bu addımda yaradılıb və ya dəyişib', 'yaddaşda', 'leak: gc-dən sonra da yaşayır', 'toplanıb (collected)', 'root və ya uzunömürlü saxlayıcı']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Garbage collector <Term>root</Term>-dan çata bildiyi hər şeyi saxlayır: module scope, cari stack, aktiv
          timer-lər və handle-lar, onlardan asılan uzunömürlü obyektlər. JavaScript-də <Term>leak</Term> heç vaxt
          “azad etməyi unutdum” deyil: root-dan proqramın işi bitmiş bir şeyə gedən yoldur. Heap snapshot-dakı{' '}
          <Term>retainer path</Term> məhz bu yoldur. Düzəliş onun bir link-ini silir, sübut isə leak-i göstərən eyni
          yoxlama ilə yenidən ölçür.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Güclü saxlayıcılar">
            <Code>Map</Code> və <Code>Set</Code> entry-ləri, səndən uzun yaşayan emitter və ya element üzərindəki
            listener-lər, aktiv <Code>setInterval</Code> callback-ləri, uzunömürlü bir yerdə saxlanan closure-lar.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Buraxmağın yolları">
            sahibi olmadığın obyektlərə bağlı data üçün <Code>WeakMap</Code> / <Code>WeakSet</Code>; əlavə etdiyin eyni
            funksiya ilə <Code>off</Code> / <Code>removeEventListener</Code>, adətən mount zamanı qeyd olunan cleanup-dan;{' '}
            <Code>clearInterval</Code>; string key-li cache-lərə ölçü limiti.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Sübut etməyin yolları">
            obyektə <Code>WeakRef</Code>, sonra məcburi gc; listener sayı; heap snapshot müqayisəsi; production-da isə
            eyni yük altında artmağı dayandıran heap istifadəsi.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Əvvəlcə retainer path-i tap. Düzəliş kodunun sahib olduğu ilk link-ə aiddir.',
            'Hər subscribe-ın həmin anda, eyni funksiya ilə qeyd olunmuş unsubscribe-ı olmalıdır.',
            'WeakMap key-ləri obyekt olmalıdır. String key-lər üçün cache-ə ölçü limiti və ya expiry lazımdır.',
            'Interval clearInterval-a qədər yaşayır. Timeout işə düşənə qədər yaşayır.',
            'Düzəliş leak-i tapan ölçmə ilə sübut olunur: WeakRef üstəgəl gc, listener sayı və ya snapshot diff-i.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="bind() yeni funksiya yaradır">
            <Code>off(&apos;x&apos;, this.fn.bind(this))</Code> heç nə silmir: hər <Code>bind</Code> yeni funksiya
            qaytarır. Bir dəfə bind et, saxla və saxlanmış funksiyanı hər iki çağırışa ötür.
          </Trap>
          <Trap title="WeakRef hədəfini job bitənə qədər saxlayır">
            <Code>new WeakRef(obj)</Code> və ya <Code>deref()</Code>-dən dərhal sonra hədəf cari job bitənə qədər
            yaşayır. Nümunənin <Code>gc()</Code>-dən əvvəl və sonra bir növbə gözləməsinin səbəbi budur.
          </Trap>
          <Trap title="Suspended async funksiyalar temporary-lərini saxlayır">
            Async funksiya <Code>await</Code>-də gözləyərkən onun local-ları və temporary-ləri yaşayır. Top level-də
            inline işlədiləndə cleanup loop-u listener-i əlçatan saxladı (<Code>view: alive 0</Code>);{' '}
            <Code>unmount()</Code>-a köçürüləndə isə toplandı.
          </Trap>
          <Trap title="Nümunədə gc-ni məcbur etmək">
            Nümunə <Code>gc()</Code>-ni <Code>v8.setFlagsFromString(&apos;--expose-gc&apos;)</Code> və{' '}
            <Code>vm.runInNewContext(&apos;gc&apos;)</Code> ilə açır. Bunu test üçün istifadə et, production kodunda
            heç vaxt. Node 26.15 ilə işlət.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.mjs"
            question="WeakMap-in value-su öz key-inə geri işarə edir. gc-dən sonra document alive-dır, yoxsa collected?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="WeakMap entry-si ephemeron-dur: value yalnız key başqa yerdən əlçatan olduqca saxlanır. Value-nun key-ə geri işarə etməsi sayılmır, ona görə key və value birlikdə toplanır."
          />
          <Quiz
            filename="predict.js"
            question="Bu leak düzəlişini təsdiqləyərdinmi? getUser('u1') işləyəndə nə baş verir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="WeakMap key-ləri obyekt (və ya qeydiyyatsız symbol) olmalıdır, ona görə set() string üzərində throw edir. Rədd et: id-lərlə key-lənən cache-ə ölçü limiti və ya expiry lazımdır. has() throw etmədi, ona görə bug yalnız nəsə saxlananda görünür."
          />
          <Quiz
            filename="predict.js"
            question="Hər chart yaradılıb məhv edilir. Sonda bus-da neçə listener var?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="destroy() off()-a yeni bound funksiya ötürür, o heç nəyə uyğun gəlmir, ona görə üç listener-in hamısı qalır və hər biri öz Chart-ını yaşadır. Bound funksiyanı constructor-da bir dəfə saxla və həm on()-a, həm off()-a onu ötür."
          />
        </div>
      </Section>
    </Article>
  )
}
