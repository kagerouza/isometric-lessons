import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "The libuv threadpool". Technical terms (threadpool, thread, main thread,
 * event loop, callback, queue, timer, libuv…), code and console output stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Qəsdən yavaş hash',
    caption:
      'SHA-512-in 500,000 raundu ilə pbkdf2 bir neçə yüz millisaniyəlik təmiz CPU işidir. Async versiya bunu heç vaxt main thread-də işlətmir.',
  },
  {
    title: '#1 pool-a gedir',
    caption:
      'Node arqumentləri work request-ə yığıb libuv-a verir. Boş pool thread-i onu dərhal götürür. Main thread gözləmir, dövrün növbəti turuna keçir.',
  },
  {
    title: '#2, #3, #4 pool-u doldurur',
    caption:
      'Daha üç çağırış, daha üç boş thread. Pool-da default olaraq dörd thread var (UV_THREADPOOL_SIZE=4), indi hamısı hash hesablayır.',
  },
  {
    title: '#5-in thread-i yoxdur',
    caption:
      'Beşinci request libuv-un work queue-suna düşür. Heç nə səhv deyil, heç nə throw olunmur: sadəcə dörd thread-dən biri boşalana qədər gözləyir.',
  },
  {
    title: 'Main loop-da timer',
    caption: 'Timer-lər pool-a toxunmur. libuv onları loop-un özündə saxlayır, 100 ms sonra main thread-də işləməyə hazır.',
  },
  {
    title: 'Script bitir',
    caption: 'Beş hash başladı, amma ilk log yenə dərhal çap olunur. Bütün dövr bir millisaniyədən xeyli az çəkdi.',
  },
  {
    title: 'Main gözləyir, dörd nüvə işləyir',
    caption:
      'Main thread-də işləyəcək JavaScript qalmayıb, ona görə loop-da event gözləyir. Bu vaxt dörd pool thread-i dörd CPU nüvəsini məşğul saxlayır.',
  },
  {
    title: 'Timer vaxtında işləyir',
    caption:
      '~100 ms-də timer callback-i main thread-də işləyir. Məşğul pool loop-u bloklamır: timer-lər, socket-lər və digər callback-lər axmağa davam edir.',
  },
  {
    title: 'Dörd hash birlikdə bitir',
    caption: 'Təxminən ~200 ms-də dörd thread bir-birindən bir neçə ms fərqlə bitir. Hansının birinci olduğu hər run-da dəyişir.',
  },
  {
    title: '#5 nəhayət thread alır',
    caption:
      'Bitən hər request loop-a completion kimi qaytarılır. İlk boşalan thread #5-i queue-dan çəkir və hash-ə başlayır.',
  },
  {
    title: 'Callback-lər main-də işləyir',
    caption:
      'Loop dörd callback-i main thread-də bir-birinin ardınca işlədir. Bu run-da sıra 1, 4, 2, 3 oldu; yenidən işlət, fərqli olacaq.',
  },
  {
    title: '#5 tək işləyir',
    caption:
      '#5 yalnız thread boşalanda, ~200 ms-də başladı. İndi üç thread boş dayanır. Onun nəticəsi digərlərindən təxminən bir iş uzunluğu sonra gəlir.',
  },
  {
    title: '#5 bitir',
    caption:
      '~350 ms-də, ilk dördünün vaxtının təxminən iki qatı. Tək hash dördü birlikdə olandan bir az sürətli işləyir, ona görə dəqiq 2× deyil.',
  },
  {
    title: 'Son callback',
    caption: 'Onun callback-i də digərləri kimi main thread-də işləyir, closure-un tutduğu eyni i ilə.',
  },
  {
    title: 'Heç nə qalmayıb: exit',
    caption:
      'Timer yoxdur, gözləyən iş yoxdur, açıq handle yoxdur. Loop-un gözləyəcəyi heç nə qalmır, process çıxır. Buradakı vaxtlar yuvarlaqlaşdırılıb; səninkilər CPU-dan asılıdır.',
  },
]

export const legend = ['main-də işləyir', 'gözləyir', 'pool thread-i işləyir', 'bitib, callback gözləyir', 'boş']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          JavaScript-in bir thread-də işləyir, amma Node tək thread-li deyil. libuv kiçik bir <Term>threadpool</Term>{' '}
          saxlayır (başqa cür deməsən, dörd thread): OS-in async edə bilmədiyi və ya təmiz CPU olan işlər üçün.{' '}
          <Code>crypto.pbkdf2</Code> kimi async çağırış work request-ə çevrilir; boş pool thread-i onu işlədir;
          callback isə event loop vasitəsilə main thread-ə qayıdır. Dörd thread-in hamısı məşğuldursa, növbəti request
          queue-da gözləyir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Main thread">
            JavaScript-inin hər sətrini və hər callback-i bir-bir işlədir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Work queue">
            hələ thread-i olmayan request-lər. Gəliş sırası ilə götürülürlər.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Pool thread-ləri">
            default dörd, <Code>UV_THREADPOOL_SIZE</Code> ilə dəyişir (1024-ə qədər). Heç vaxt JavaScript işlətmirlər.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Bitmiş">
            loop-un callback-ini main thread-də işlətməsini gözləyən hazır iş.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            <>
              Pool bunları işlədir: <Code>fs</Code> çağırışlarının çoxu, <Code>dns.lookup</Code>, async{' '}
              <Code>crypto</Code> funksiyaları (<Code>pbkdf2</Code>, <Code>scrypt</Code>, <Code>randomBytes</Code>…) və
              async <Code>zlib</Code>.
            </>,
            <>
              Network socket-ləri (TCP, HTTP, pipe-lar) və <Code>dns.resolve*</Code> pool-dan keçmir. libuv onları OS-də
              qeydiyyata salır (Linux-da epoll, macOS-da kqueue, Windows-da IOCP), hazır olanda loop-a xəbər gəlir.
            </>,
            'N thread varsa, N+1-ci request ilk bitən thread-i gözləyir. Dörd thread-də beş eyni iş təxminən iki iş uzunluğu çəkir.',
            'Pool məşğul olanda da timer və socket callback-ləri işləməyə davam edir: pool dolu ola bilər, main thread isə boş.',
            'Callback-lər həmişə main thread-ə qayıdır. Sıraları hansı thread-in birinci bitdiyindən asılıdır, ona görə run-dan run-a dəyişə bilər.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="fs və crypto bir-birinin arxasında növbəyə durur">
            Eyni dörd thread-i paylaşırlar. Password hash-lərinin selində adi <Code>fs.readFile</Code> də boş thread
            gözləyir, ikinci quiz bunu göstərir. Yavaş <Code>dns.lookup</Code> çağırışları (<Code>http.get</Code>{' '}
            host adları üçün məhz onu işlədir) fayl oxumalarına eyni şeyi edə bilər.
          </Trap>
          <Trap title="UV_THREADPOOL_SIZE-ı Node başlamazdan əvvəl ver">
            Onu process-i başladan environment-ə yaz (<Code>UV_THREADPOOL_SIZE=8 node app.js</Code>). Script-in içində{' '}
            <Code>process.env.UV_THREADPOOL_SIZE</Code> mənimsətmək yalnız pool-dan istifadə olunmamış işləsə kömək edir:
            Node 26-da ilk sətir işləyir, Windows-da Node 20-də isə heç təsiri olmadı. CPU işi üçün əlavə thread-lər yalnız nüvə sayına qədər kömək edir.
          </Trap>
          <Trap title="Sync versiyalar pool-u tamam keçir">
            <Code>pbkdf2Sync</Code>, <Code>readFileSync</Code> və s. main thread-də işləyir və hər şeyi, timer-lər
            daxil, bloklayır. Bu dərsdəki vaxtlar sabit dəyərlərə yuvarlaqlaşdırılıb (~200 ms); səninkilər CPU-dan
            asılıdır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="İki thread, dörd hash: hər biri nə vaxt bitir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="UV_THREADPOOL_SIZE=2 ilə a və b iki thread-i tutur, c və d queue-da gözləyir. Onlar yalnız a və b bitəndə başlayır, ona görə təxminən bir iş uzunluğu sonra gəlirlər. Hər cütün içində sıra dəyişə bilər."
          />
          <Quiz
            question="Dörd hash, sonra kiçik fayl oxuma: readFile nə vaxt çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="readFile də pool-da işləyir (open, stat, read, close). Dörd thread-in hamısı hash hesablayır, ona görə onun addımları təxminən 400 ms-də thread boşalana qədər gözləyir; sonra bir neçə ms-ə bitir, hash sətirlərinin arasında."
          />
          <Quiz
            question="Async hash, sync hash və 0 ms-lik timer: sıra necədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="pbkdf2Sync main thread-i bloklayır, async hash isə eyni vaxtda pool-da işləyir. Sync qayıdanda 'sync hash' çap olunur; sonra loop timers phase-i ilə başlayır ('timer') və yalnız ondan sonra pool completion-ını işlədir ('async hash')."
          />
        </div>
      </Section>
    </Article>
  )
}
