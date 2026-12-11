import type { StepCopy } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { quizzes } from './quizzes'
import { RACY } from './steps'

/*
 * Azerbaijani copy for the workers & Atomics lesson. Technical terms (worker, thread,
 * SharedArrayBuffer, Atomics, race condition, postMessage, structured clone, transfer,
 * wait/notify, COOP/COEP…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'Bir buffer, bir view',
    caption:
      'Main thread 8 baytlıq SharedArrayBuffer ayırır və ona iki 32-bitlik integer kimi baxır: counts[0] və counts[1], hər ikisi 0.',
  },
  {
    title: 'new Worker real thread başladır',
    caption:
      'Worker eyni faylı öz OS thread-ində, öz global-ları, heap-i, call stack-i və event loop-u ilə işlədir. Orada isMainThread false olur.',
  },
  {
    title: 'workerData: clone olunur, amma yaddaş ortaqdır',
    caption:
      'workerData structured clone ilə göndərilir, ona görə worker öz Int32Array obyektini alır. SharedArrayBuffer kopyalanmanın istisnasıdır: hər iki view eyni 8 bayta işarə edir.',
  },
  {
    title: 'main öz loop-una qayıdır',
    caption:
      'main exit handler-lərini qeydə alır və skripti bitir. Onun event loop-u fırlanmağa davam edir, worker-ləri gözləyir. Bu vaxt hər iki worker öz dövrlərini eyni anda işlədir.',
  },
  {
    title: 'counts[0]++ oxu, topla, yaz deməkdir',
    caption:
      'Tutaq ki, işin ortasında hər iki xanada 5 var. Yaddaşda ++ üç addımdır. Hər iki thread demək olar eyni anda oxuyur və hər ikisi 5 görür.',
  },
  {
    title: 'İtən update',
    caption: 'Hər biri öz kopyasına 1 əlavə edib 6 yazır. İki artırma işlədi, xana isə bir vahid artdı. Bu, data race-dir.',
  },
  {
    title: 'Atomics.add bölünməz bir addımdır',
    caption:
      'Atomics.add oxumanı, toplamanı və yazmanı başqa heç bir thread-in bölə bilmədiyi tək əməliyyat kimi edir. Hər ikisi eyni anda gəlsə, biri əvvəl gedir: 5 → 6, sonra 6 → 7.',
  },
  {
    title: 'Hər biri 100,000 dəfə',
    caption:
      'Hər worker hər iki artırmanı 100,000 dəfə təkrarlayır. Atomic xana hər çağırışda dəqiq bir artır. Adi xana isə thread-lər hər toqquşanda bir update itirir.',
  },
  {
    title: "Worker-lər çıxır",
    caption:
      "Görəcək iş qalmayanda hər worker-in event loop-u boşalır və thread çıxır. Bu, main-in loop-una 'exit' event-i qoyur. Birinci handler erkən qayıdır.",
  },
  {
    title: 'Adi ++ update-ləri itirdi',
    caption: `Bir işlətmə ${RACY} çap etdi. Səninki hər dəfə fərqli olacaq, demək olar həmişə 200000-dən az: çatışmayan miqdar üstündən yazılan artırmaların sayıdır.`,
  },
  {
    title: 'Atomics.add dəqiqdir',
    caption: '200000, hər işlətmədə. Heç bir artırma itmədi.',
  },
  {
    title: 'Hazırdır',
    caption:
      'Default olaraq thread-lər heç nə bölüşmür: mesajlar kopyalanır və ya transfer olunur. SharedArrayBuffer həqiqi ortaq yaddaşdır, ona görə onun üzərində hər read-modify-write Atomics-dən keçməlidir.',
  },
]

export const legend = ['işləyən', 'ortaq yaddaş', 'adi ++ (race)', 'Atomics (təhlükəsiz)', 'thread / boş']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Worker</Term> öz JavaScript dünyası olan ayrıca thread-dir: öz global-ları, heap-i, call stack-i və event
          loop-u var. Bir thread-dəki JavaScript digərinin dəyişənlərini heç vaxt görə bilməz. Default olaraq onları
          birləşdirən yeganə şey mesaj kanalıdır və mesajlar kopyalanır.
        </p>
        <p className="mt-4">
          <Term>SharedArrayBuffer</Term> yeganə qəsdən edilmiş istisnadır: bir neçə thread-in eyni anda oxuya və yaza
          biləcəyi xam baytlar bloku. Yaddaş ortaq olan kimi adi JavaScript əməliyyatları onun üzərində artıq təhlükəsiz
          deyil, təhlükəsiz olanları isə <Term>Atomics</Term> verir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-[#334155]" name="postMessage kopyalayır">
            dəyər structured clone alqoritmi ilə serialize olunur. Qəbul edən deep copy alır; hər iki tərəfdəki sonrakı
            dəyişiklikləri digəri görmür.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Transfer köçürür">
            <Code>ArrayBuffer</Code>-i transfer siyahısına yazmaq onun yaddaşını kopyalamadan təhvil verir. Göndərənin
            buffer-i detach olunur: onun <Code>byteLength</Code>-i 0 olur.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="SharedArrayBuffer bölüşür">
            onu göndərmək eyni yaddaşa handle göndərir. Hər iki tərəf tam giriş saxlayır, race-lərin mümkün olmasının
            səbəbi də məhz budur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Atomics">
            <Code>add</Code>, <Code>sub</Code>, <Code>compareExchange</Code>, <Code>load</Code>, <Code>store</Code> və
            digərləri bir bölünməz addım kimi işləyir, <Code>wait</Code>/<Code>notify</Code> isə thread-ə başqası onu
            oyadana qədər yatmağa imkan verir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər worker-in öz event loop-u var. Bir thread daxilindəki kod yenə də sona qədər işləyir; paralellik thread-lər arasındadır.',
            'Göndərdiyin obyektlər clone (və ya transfer) olunur. Yalnız SharedArrayBuffer yaddaşı həqiqətən ortaqdır.',
            'Ortaq yaddaşda x++, x += n və oxu-sonra-yaz pattern-ləri update-ləri itirə bilər. Atomics.add, Atomics.compareExchange və digərlərini işlət.',
            "Atomics.wait(arr, i, expected) yalnız arr[i] hələ expected-ə bərabərdirsə yatır; 'ok', 'not-equal' və ya 'timed-out' qaytarır. Atomics.notify yatanları oyadır və neçəsini oyatdığını qaytarır.",
            'Browser-lər SharedArrayBuffer-i yalnız cross-origin isolated səhifələrdə açır: Cross-Origin-Opener-Policy: same-origin və Cross-Origin-Embedder-Policy: require-corp ilə serve et (self.crossOriginIsolated-i yoxla).',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Race kiçik testlərdə gizlənir">
            Hər worker-ə 500 iterasiya olanda nümunə hər test işlətməsində dəqiq 1000 çap etdi: bir worker digəri heç
            başlamamış bitir. Bug yenə də oradadır; yük altında üzə çıxır. 100,000 iterasiyada thread-lər üst-üstə düşür və
            update-lər etibarlı şəkildə itir.
          </Trap>
          <Trap title="Atomics.wait bütün thread-i bloklayır">
            O, sinxrondur. Browser-lər onu main thread-də qadağan edir (orada <Code>Atomics.waitAsync</Code> işlət); Node
            icazə verir, amma bloklanmış main thread oyanana qədər heç bir callback, timer və ya I/O işlətmir.
          </Trap>
          <Trap title="Worker-lər pulsuz deyil">
            Birini başlatmaq yeni isolate, öz heap-i və yenidən module yükləmə deməkdir, bu da millisaniyələr çəkir. Hər iş
            üçün yeni worker yaratmaq əvəzinə uzunömürlü worker-lərdən ibarət pool saxla.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="postMessage və sonrakı dəyişiklik: nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="postMessage obj-u dərhal, n hələ 1 olanda clone edir. Qəbul edən başqa obyekt alır, ona görə sonrakı obj.n = 2 heç vaxt görünmür və m === obj false olur."
          />
          <Quiz
            question="Transfer ilə share: nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="ab transfer siyahısındadır, ona görə onun yaddaşı qəbul edənə köçür və göndərənin buffer-i detach olunur (uzunluq 0). sab köçürülmür, bölüşülür: göndərən 8 baytın hamısını saxlayır."
          />
          <Quiz
            question="Atomics.wait yatmazdan əvvəl yoxlayır. Üç sətir hansılardır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="i32[0] 1 yox, 0-dır, ona görə birinci wait dərhal qayıdır. İkincisi uyğun gəlir, yatır və 50 ms ərzində onu heç kim oyatmır. notify yatan thread tapmır və 0 qaytarır."
          />
        </div>
      </Section>
    </Article>
  )
}
