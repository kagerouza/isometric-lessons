import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Backpressure". Technical terms (stream, Writable, buffer, chunk, highWaterMark,
 * write, drain, finish, producer, callback, event loop, timer…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Yavaş Writable',
    caption:
      'Hər sink bir chunk-a 10 ms sərf edir, məşğul disk kimi. highWaterMark: 3 o deməkdir ki, 3 byte gözləyəndə buffer dolu sayılır. Burada hər chunk bir byte-dır.',
  },
  {
    title: 'İlk write birbaşa gedir',
    caption:
      'Buffer boş idi, ona görə chunk birbaşa _write-a gedir və disk onunla işləməyə başlayır. done() çağırılana qədər o, writableLength-də sayılmağa davam edir.',
  },
  {
    title: 'İkincisi gözləyir',
    caption: 'Disk məşğuldur, ona görə chunk 2 onun arxasında növbəyə durur. Uzunluq 2-dir, 3-dən azdır, ona görə write() true qaytarır.',
  },
  {
    title: 'false: buffer doludur',
    caption:
      'Uzunluq highWaterMark-a çatır, write() false qaytarır. Bu, dayanmaq xahişidir, imtina deyil: chunk 3 də digərləri kimi qəbul olundu.',
  },
  {
    title: 'Acgöz loop davam edir',
    caption:
      'Loop-u heç nə dayandırmır, ona görə 4-dən 6-ya qədər chunk-lar da yığılır: uzunluq 6, limitin iki qatı. Milyon iterasiya olsaydı, yaddaşda milyon chunk olardı.',
  },
  {
    title: 'Nəzakətli producer başlayır',
    caption: 'Eyni sink, eyni chunk-lar. produce() while loop-unda yazır və hər return dəyərini yoxlayır. İlk ikisi true qaytarır.',
  },
  {
    title: 'false: return et və gözlə',
    caption:
      'Üçüncü write buffer-i doldurur və false qaytarır, produce() return edir. Onun öz loop-u və ya timer-i qalmır: onu drain listener-i yenidən çağıracaq.',
  },
  {
    title: 'Disklər işləyir',
    caption:
      'Stack boşdur, ona görə event loop timer-ləri işlədir. Hər 10 ms-dən bir disk done() çağırır və növbəti chunk _write-a keçir. Hər iki sink eyni sürətlə kiçilir.',
  },
  {
    title: "'drain' sıfırda gəlir",
    caption:
      "Təxminən 30 ms-də sink b boşalır və 'drain' emit edir. Bunu yalnız əvvəl bir write false qaytardığı üçün edir. Sink a-da hələ 3 chunk var.",
  },
  {
    title: 'Dayandığı yerdən davam et',
    caption: 'Listener produce()-u yenidən çağırır. n hələ 3-dür, ona görə loop chunk 4 ilə davam edir və write() yenə true deyir.',
  },
  {
    title: 'Yenə dolu, yenə gözlə',
    caption: 'Chunk 6 uzunluğu yenidən 3-ə çatdırır. Nəzakətli producer heç vaxt eyni anda highWaterMark-dan çox chunk saxlamır.',
  },
  {
    title: 'İkinci drain',
    caption:
      "Təxminən 60 ms-də hər iki sink boşdur və sink b yenə 'drain' emit edir. produce() işləyir, n-in 6 olduğunu görür, loop-u keçir və b.end() çağırır.",
  },
  {
    title: 'finish',
    caption:
      'end() son write-ın bitməsini gözləyir, sonra callback finish-də işləyir. Acgöz variantla eyni altı chunk və eyni ümumi vaxt, amma buffer heç vaxt 3-ü keçmədi.',
  },
]

export const legend = ['işləyən producer', 'buffer-də gözləyir', '_write-ın içində (disk)', 'drain / bitdi', 'buffer dolu']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Writable sürətli producer ilə yavaş təyinat arasında dayanır. <Code>write()</Code>-a verdiyin hər chunk{' '}
          <Code>_write</Code> öz <Code>done</Code> callback-ini çağırana qədər daxili buffer-də saxlanır.{' '}
          <Code>writableLength</Code> nə qədərinin gözlədiyini göstərir, yazılmaqda olan chunk da daxil olmaqla. O,{' '}
          <Term>highWaterMark</Term>-a çatanda <Code>write()</Code> <Code>false</Code> qaytarır. Bu return dəyəri
          yeganə əyləcdir: stream heç vaxt chunk-dan imtina etmir. <Term>Backpressure</Term> producer-in buna qulaq
          asması, dayanması və <Code>'drain'</Code>-də davam etməsidir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Producer">
            <Code>write()</Code> çağıran loop və ya handler-in. Onun işi return dəyərinə baxmaqdır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Buffer">
            qəbul olunmuş, amma hələ yazılmamış chunk-lar. Onlar yaddaşda yaşayır; heç kim qulaq asmayanda böyüyən
            budur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="_write">
            yavaş hissə: disk, socket, burada isə 10 ms-lik timer. Eyni anda bir chunk; növbəti <Code>done()</Code>-u
            gözləyir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="'drain'">
            bir <Code>write()</Code> false qaytarandan sonra buffer boşalanda emit olunur. Davam etmək üçün siqnalın.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            <>
              <Code>write()</Code> chunk əlavə olunandan sonra yoxlanan <Code>writableLength &lt; highWaterMark</Code>{' '}
              qaytarır. Limitə bərabər olmaq artıq false deməkdir.
            </>,
            'false məsləhətdir. Chunk qəbul olundu və yazılacaq; yalnız növbətilər sənin seçimindir.',
            <>
              highWaterMark byte-ları sayır (Node 20-də default 16 KiB, Node 22-dən 64 KiB), <Code>objectMode</Code>-da isə obyektləri (default 16).
            </>,
            <>
              <Code>'drain'</Code> yalnız bir <Code>write()</Code> false qaytarandan sonra, buffer yenidən boşalanda
              gəlir. Limitə heç çatmasan, heç gəlmir.
            </>,
            <>
              <Code>pipe()</Code> və <Code>pipeline()</Code> bunu sənin yerinə edir: false-da source-u pause edir,
              drain-də resume edir.
            </>,
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="false-a məhəl qoymamaq işləyir, işləməyənə qədər">
            Acgöz loop nəzakətli ilə eyni output verir. Fərq yalnız yaddaşda görünür: sürətli source və yavaş təyinatla
            buffer process-in heap-i bitənə qədər böyüyür.
          </Trap>
          <Trap title="Heç gəlməyən drain-i gözləmək">
            true qaytaran write-dan sonra <Code>await once(w, 'drain')</Code> həmişəlik asılı qalır, çünki drain yalnız
            false-dan sonra gəlir. Yalnız <Code>write()</Code> belə deyəndə gözlə.
          </Trap>
          <Trap title="Hər write üçün yox, bir listener">
            Loop-un içində <Code>w.on('drain', …)</Code> əlavə etmək listener-ləri yığır və MaxListenersExceededWarning
            verir. Bir dəfə qeydiyyatdan keçir və ya hər dayananda <Code>once</Code> işlət.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="highWaterMark 5 byte-dır. Hər sətir nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="İlk chunk _write-a gedir, amma yenə sayılır, ona görə uzunluq əvvəl 2, sonra 4 olur. Üçüncü write onu 6 edir, bu 5-dən az deyil: false. String-lər byte ilə sayılır, burada hər chunk-da iki."
          />
          <Quiz
            question="'drain' heç çap olunurmu?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Altı byte 10-luq limitə çatmır, ona görə write() heç vaxt false qaytarmır və stream heç kimə drain borclu qalmır. end() hər iki write-ı gözləyir, sonra finish gəlir."
          />
          <Quiz
            question="events.once ilə async producer: nə log olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Hər write 2 byte əlavə edir. İkincisi 4-ə çatır, false qaytarır və loop drain-i await edir. Drain-dən sonra uzunluq 0-dır, üçüncü write true qaytarır, dördüncü yenə 4-ə çatır. Son drain done-dan əvvəl onu boşaldır."
          />
        </div>
      </Section>
    </Article>
  )
}
