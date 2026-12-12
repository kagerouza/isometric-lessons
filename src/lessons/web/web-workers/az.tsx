import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps, LessonLink } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Web Workers and messages". Technical terms (worker, thread, postMessage, structured clone,
 * transfer, buffer, ArrayBuffer, event loop, prototype, DataCloneError…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İkinci thread',
    caption:
      'new Worker worker.js-i öz global scope-u və event loop-u olan ayrıca thread-də işə salır. O, səhifənin dəyişənlərini görə bilmir. Keçməyin yeganə yolu mesajdır.',
  },
  {
    title: 'Mesaj qur',
    caption:
      'Səhifə içində Date, Map, öz Point class-ının instance-ı və 8 byte-lıq ArrayBuffer olan obyekt qurur. Dördü də main thread-in yaddaşında yaşayır.',
  },
  {
    title: 'Funksiya keçə bilməz',
    caption:
      'postMessage heç nə göndərməzdən əvvəl argument-ini structured clone ilə serialize edir. Funksiyanın clone oluna bilən forması yoxdur, ona görə çağırış dərhal DataCloneError atır və worker-ə heç nə çatmır.',
  },
  {
    title: 'postMessage(msg) onu kopyalayır',
    caption:
      'Bu dəfə hər dəyər clone oluna biləndir. Structured clone obyekti gəzir və worker üçün dərin kopya qurur: yeni Date, yeni Map, yeni buffer. Heç nə paylaşılmır.',
  },
  {
    title: 'Göndərən öz buffer-ini saxlayır',
    caption:
      'Kopyadan sonra səhifənin hələ də öz 8 byte-ı var. Kopyalamaq təhlükəsizdir, amma vaxt və yaddaş data ilə mütənasibdir: 100 MB-lıq buffer-i clone etmək 100 MB kopyalayır.',
  },
  {
    title: 'Transfer buffer-i köçürür',
    caption:
      'İkinci argument transferable-ları sadalayır. Digər dəyərlər yenə clone olunur, amma buf özü təhvil verilir: worker eyni yaddaşı alır, bir byte belə kopyalanmadan.',
  },
  {
    title: 'Səhifənin buffer-i indi boşdur',
    caption:
      'Transfer olunmuş buffer göndərən tərəfdə detach olunur: byteLength 0-dır və onun üzərində view yaratmaq xəta atır. Yaddaşa bir anda bir thread sahibdir, ona görə race üçün heç nə qalmır.',
  },
  {
    title: 'Cavablar sonra gəlir',
    caption:
      'Əvvəlcə səhifənin script-i bitir. Yalnız bundan sonra onun event loop-u worker-in cavablarını message event-ləri kimi çatdırır. Birinci cavab clone olunmuş kopyanı təsvir edir.',
  },
  {
    title: 'Date və Map salamat qalır',
    caption:
      'instanceof Date true-dur və Map hələ də a-nı 1-ə bağlayır. Structured clone built-in tipləri tanıyır: Date, Map, Set, RegExp, typed array-lər, Blob, hətta dövri reference-lar.',
  },
  {
    title: 'Point adi Object kimi gəlir',
    caption:
      'Class instance-ları adi obyekt kimi clone olunur: yalnız öz field-ləri, prototype yox. Worker { x: 1 } alır və onun constructor-u Object-dir. Method-lar da yox olardı.',
  },
  {
    title: 'İkinci cavab: köçürülmüş buffer',
    caption:
      'İkinci mesaj transfer olunmuş buffer-i daşıyırdı və worker bütün 8 byte-ı görür. Səhifə 0 görür. Eyni yaddaş, yeni sahib.',
  },
  {
    title: 'Default olaraq kopyala, istəsən köçür',
    caption:
      'postMessage structured clone ilə kopyalayır, funksiyaları rədd edir və prototype-ları atır. Böyük buffer-ləri köçürmək üçün transferable kimi sadala. Yaddaşı həqiqətən paylaşmaq üçün SharedArrayBuffer istifadə et.',
  },
]

export const legend = ['bu addımda diqqətdə', 'worker-də', 'salamat çatdı', 'rədd olundu / dəyişdi', 'main thread']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Worker</Term> öz heap-i, global-ları və event loop-u olan ikinci JavaScript thread-idir. İki thread heç bir
          dəyişəni paylaşmır. <Code>postMessage</Code> yeganə qapıdır və default olaraq dəyərin özünü ötürmür: o,{' '}
          <Term>structured clone</Term> işlədir, dəyəri bir tərəfdə serialize edir və digər tərəfdə təzə kopya qurur.{' '}
          <Term>Transfer</Term> istisnadır: sadalanan buffer-lər kopyalanmır, sahibini dəyişir. Thread-lər arasında
          yaddaşı həqiqətən paylaşmaq üçün JavaScript kursundakı{' '}
          <LessonLink course="js" slug="workers-atomics">Worker-lər, SharedArrayBuffer və Atomics</LessonLink> dərsinə bax.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Salamat clone olunur">
            primitive-lər, adi obyekt və array-lər, <Code>Date</Code>, <Code>RegExp</Code>, <Code>Map</Code>,{' '}
            <Code>Set</Code>, <Code>ArrayBuffer</Code> və typed array-lər, <Code>Blob</Code> və <Code>File</Code>,
            error-lar və dövri reference-lar.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Rədd olunur və ya dəyişir">
            funksiyalar <Code>DataCloneError</Code> atır, object literal-dakı method da daxil olmaqla. Class
            instance-ları adi obyekt kimi gəlir: yalnız öz field-ləri, prototype yox, method yox, getter yox.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Transfer olunur">
            <Code>ArrayBuffer</Code>, <Code>MessagePort</Code>, <Code>ImageBitmap</Code>, <Code>OffscreenCanvas</Code>{' '}
            və stream-lər. Qəbul edən orijinalı alır; göndərəndəki detach olunur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'postMessage qayıtmazdan əvvəl, sinxron şəkildə clone edir. DataCloneError elə orada atılır və heç nə göndərilmir.',
            'Hər mesaj ayrıca clone olunur: eyni obyekti daşıyan iki mesaj iki əlaqəsiz kopya yaradır.',
            'Clone-un qiyməti data ilə böyüyür. Böyük binary data üçün buffer-i transfer et: o, sabit vaxtda köçür.',
            'Transfer olunmuş ArrayBuffer detach olunur: byteLength 0-dır və onun üzərində view yaratmaq TypeError atır.',
            'Cavablar message event-ləridir, ona görə yalnız cari script və onun microtask-ları bitəndən sonra işləyir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Method-lar səssizcə yox olur">
            Object literal-dakı method <Code>DataCloneError</Code> atır, amma class-ın method-u prototype-da yaşayır, o
            isə clone olunmur. Mesaj keçir və worker-də <Code>user.hi</Code> sadəcə <Code>undefined</Code> olur.
          </Trap>
          <Trap title="Buffer-i yox, view-u transfer etmək">
            Transfer list-i view-ları yox, buffer-ləri qəbul edir. <Code>[view.buffer]</Code> ötür; bütün buffer köçür,
            göndərəndəki digər view-ların istifadə etdiyi hissələr də daxil olmaqla.
          </Trap>
          <Trap title="structuredClone eyni alqoritmdir">
            <Code>structuredClone(value)</Code> postMessage-in istifadə etdiyi eyni clone-u eyni thread-də işlədir.
            Mesajın o biri tərəfdə necə görünəcəyini yoxlamağın ən tez yolu budur.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            Worker script-i <Code>data-file</Code> blokudur, səhifə ilə eyni local server tərəfindən{' '}
            <Code>/worker.js</Code> ünvanında verilir. Nümunə headless Edge-də işləyir; çıxışı hər dəfə eynidir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="Özünə işarə edən obyekti structuredClone et. Nə log olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Structured clone qrafın formasını saxlayır, ona görə b.self a-ya yox, kopyaya, b-yə işarə edir. Hər şey yenidir: b a deyil, b.when isə eyni vaxtlı, 0, yeni Date-dir."
          />
          <Quiz
            filename="predict.html"
            question="Buffer-i transfer ilə clone et, sonra orijinalı oxumağa çalış."
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="transfer 4 byte-ı yeni buffer-ə köçürür və köhnəni detach edir, onun byteLength-i 0-a düşür. Detach olunmuş buffer üzərində Uint8Array yaratmaq TypeError atır."
          />
          <Quiz
            filename="predict.html"
            question="Əvvəlcə method-u olan object literal, sonra class instance-ı göndər. Səhifə nə log edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Literal-ın hi-si funksiya saxlayan öz property-sidir, ona görə postMessage DataCloneError atır. User-in hi-si User.prototype-da yaşayır, clone isə onu nəzərə almır: mesaj keçir və worker-də typeof data.hi undefined olur."
          />
        </div>
      </Section>
    </Article>
  )
}
