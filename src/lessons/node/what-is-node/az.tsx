import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "What Node actually is". Technical terms (V8, libuv, binding, call stack,
 * main thread, threadpool, event loop, poll phase, callback, request, Buffer…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir process, iki engine',
    caption:
      'node bir process başladır. V8 main thread-ə və onun call stack-inə sahibdir. libuv event loop-a və dörd thread-lik pool-a sahibdir. Faylın funksiyaya bükülür və çağırılır.',
  },
  {
    title: 'V8 və libuv ayrı layihələrdir',
    caption:
      'process.versions Node-un içində gələn hər kitabxananı göstərir. Bu run Node 20.11 ilə idi; səndə versiyalar fərqli olacaq.',
  },
  {
    title: "log('A') işləyir",
    caption: 'Adi sinxron JavaScript. V8 onu main thread-də yuxarıdan aşağı işlədir.',
  },
  {
    title: 'fs.readFile də JavaScript-dir',
    caption:
      "fs.readFile Node-un öz lib/fs.js faylındadır. Arqumentləri yoxlayır, callback-ini kontekst obyektinə bükür və request qurur: hələ də JavaScript, hələ də stack-də.",
  },
  {
    title: 'C++-a keçid',
    caption:
      'readFile binding.open-u çağırır: V8-in JavaScript-ə açdığı C++ funksiyası. Request obyekti (FSReqCallback) onunla gedir. Hələ main thread-dir, indi C++ işləyir.',
  },
  {
    title: 'libuv request-i götürür',
    caption:
      'Binding uv_fs_open-u çağırır. libuv işi threadpool üçün queue-ya qoyur və dərhal qayıdır. binding.open qayıdır, readFile undefined qaytarır və stack yenə modulundadır.',
  },
  {
    title: 'Pool thread-i diski gözləyir',
    caption:
      'Pool thread-i bloklayan open() system call-u edir. O thread OS cavab verənə qədər ilişib qalır, amma main thread deyil.',
  },
  {
    title: "Bu arada log('B') işləyir",
    caption: 'Main thread heç gözləmədi. Fayl hələ açılarkən B çap olunur.',
  },
  {
    title: 'Script bitir, loop başlayır',
    caption:
      'Modulun qayıdır və stack boşalır. Bir request hələ gözləyir, ona görə process yaşayır: libuv loop-u fırladır və xəbər gözləyərək poll phase-də dayanır.',
  },
  {
    title: 'open bitir',
    caption:
      'OS file descriptor qaytarır. Pool thread-i request-i bitmiş kimi işarələyir və loop-u oyadır. Nəticə poll phase-də çatdırılır.',
  },
  {
    title: 'Daha üç gediş-gəliş',
    caption:
      'Bu hələ sənin callback-in deyildi. Node-un daxili callback-i main thread-də işləyir və növbəti request-i göndərir: fstat, sonra read, sonra close. Hər biri pool-dan eyni yolu keçir.',
  },
  {
    title: 'Son request qayıdır',
    caption: 'close poll phase-də tamamlanır. Byte-lar Buffer-dədir, fayl bağlanıb. Yalnız indi sənin callback-inin vaxtıdır.',
  },
  {
    title: 'Callback-in main thread-də işləyir',
    caption:
      "Poll phase callback-ini Buffer ilə çağırır: main thread-də, V8-in stack-ində. C ən sonda çap olunur, faylda ondan sonra gələn koddan da sonra.",
  },
  {
    title: 'Gözləyən heç nə yoxdur, Node çıxır',
    caption:
      'Nə request, nə timer, nə də açıq handle qalıb, ona görə loop-un gözləməyə heç nəyi yoxdur. Dayanır və process çıxır. Son ardıcıllıq: A, B, C.',
  },
]

export const legend = ['main thread, işləyir', 'libuv thread-i / OS', 'cari loop phase-i', 'bitmiş request', 'boş']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Node dil deyil və tək proqram deyil. O, <Term>V8</Term> (Chrome-un JavaScript engine-i), <Term>libuv</Term>{' '}
          (event loop və asinxron I/O üçün C kitabxanası) və JavaScript-in hər ikisini çağırmasına imkan verən{' '}
          <Term>C++ binding</Term> qatıdır. Sənin kodun həmişə bir thread-də işləyir. Yavaş olan hər şey libuv-a ötürülür,
          cavab isə növbəsini gözləyən callback kimi qayıdır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="V8 və main thread">
            sənin JavaScript-ini və Node-un <Code>lib/</Code>-dəki öz JavaScript-ini işlədir. Bir call stack, eyni anda
            bir iş.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="C++ binding-lər">
            V8-in JavaScript-ə açdığı <Code>binding.open</Code> kimi funksiyalar. JS çağırışını libuv request-inə
            çevirir, sonra qayıdırlar.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="libuv threadpool və OS">
            fayl sistemi, <Code>dns.lookup</Code>, crypto və zlib üçün bloklayan çağırışları edən dörd thread (default).
            Şəbəkə socket-ləri pool-dan keçmir: OS onları birbaşa loop-a bildirir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Event loop">
            libuv-un loop-u. Phase-lərini gəzir, poll phase-də bitmiş request-ləri toplayır və callback-lərini main
            thread-də çağırır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Asinxron Node API-si request libuv-a ötürülən kimi qayıdır. İş başqa yerdə görülür.',
            'Fayl sistemi çağırışları main thread-i yox, pool thread-ini bloklayır. Socket I/O pool-dan heç istifadə etmir.',
            'Bitmiş request loop-u gözləyir. Onun callback-i yalnız cari JavaScript, modulunun qalanı da daxil, bitəndən sonra işləyir.',
            'Callback-lər həmişə main thread-də, bir-bir işləyir. Lock yoxdur, çünki paylaşılan heç nə yoxdur.',
            'Loop-da heç nə qalmayanda Node çıxır: nə gözləyən request, nə timer, nə də açıq handle.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Node tək thread-li deyil">
            Sənin JavaScript-in təkdir. Altda threadpool, V8-in garbage collector-u və compiler thread-ləri paralel
            işləyir. Sənin obyektlərinə yalnız main thread toxunur.
          </Trap>
          <Trap title="Bir readFile bir neçə gedişdir">
            <Code>fs.readFile</Code> open, fstat, read və close-dur: dörd request, hər biri pool-dan keçib poll
            phase-dən qayıdır. Böyük fayllar üçün <Code>fs.createReadStream</Code> bütün faylı saxlamaq əvəzinə hissə-hissə
            oxuyur.
          </Trap>
          <Trap title="Məşğul main thread hər callback-i gecikdirir">
            Pool oxumanı bir millisaniyədə bitirə bilər, amma JavaScript uzun dövrdədirsə nəticə sadəcə gözləyir. İşləyən
            JavaScript-i heç nə kəsə bilməz.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="readFile, setImmediate, nextTick: ardıcıllıq necədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Əvvəl sync işləyir, script bitən kimi nextTick queue. setImmediate ilk check phase-də işləyir. readFile-a pool-dan dörd gediş-gəliş lazımdır, ona görə onun callback-i sonra gəlir."
          />
          <Quiz
            question="Main thread 200 ms məşğuldur. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Pool thread-i oxumanı 200 ms-dən çox əvvəl bitirir, amma callback yalnız main thread boşalanda işləyə bilər. Məşğul dövr bitir, script bitir, sonra loop nəticəni çatdırır."
          />
          <Quiz
            question="Oxuma pool thread-ində oldu. Callback harada işləyir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="threadId 0 main thread-dir. libuv-un pool thread-ləri JavaScript-ə görünmür: system call-u edib nəticəni geri verirlər, callback-in isə həmişə main thread-də işləyir."
          />
        </div>
      </Section>
    </Article>
  )
}
