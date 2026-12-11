import type { StepCopy } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for the event-loop lesson. Technical terms (event loop, call stack, task,
 * microtask, macrotask, queue, promise, callback, Web APIs, render, frame…) stay in English, as do
 * code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'Script başlayır',
    caption:
      'Bütün fayl bir task kimi işləyir. Onun frame-i call stack-ə düşür və o frame getməyənə qədər başqa heç nə işləyə bilməz.',
  },
  {
    title: "log('A') işləyir",
    caption: 'Adi sinxron kod: console.log push olunur, A çap olunur, pop olunur. Heç nə təxirə salınmır.',
  },
  {
    title: 'setTimeout işi ötürür',
    caption:
      'setTimeout JS engine-ə yox, host-a (brauzer və ya Node) aiddir. Engine callback-i timer-ə verir və dərhal davam edir.',
  },
  {
    title: 'Timer işə düşür',
    caption:
      '0 ms sonra timer bitir və callback-ini macrotask kimi queue-ya qoyur. "0 ms" "indi" yox, "mümkün qədər tez" deməkdir: yenə də stack-i və microtask-ları gözləyir.',
  },
  {
    title: '.then() microtask queue-ya qoyur',
    caption:
      'Promise artıq resolve olunub, ona görə .then() callback-ini dərhal microtask queue-ya qoyur. Hələ işləmir: script hələ stack-dədir.',
  },
  {
    title: 'queueMicrotask',
    caption: 'queueMicrotask eyni işi birbaşa görür. D queue-da C-nin arxasına düşür; microtask-lar sıralarını saxlayır.',
  },
  {
    title: 'Async funksiya çağırılır',
    caption: 'Async funksiyanı çağıranda onun gövdəsi ilk await-ə qədər dərhal, sinxron işləyir.',
  },
  {
    title: "Onun içində log('E') işləyir",
    caption: 'Ona görə E indi, queue-ya qoyulan hər şeydən əvvəl çap olunur.',
  },
  {
    title: 'await funksiyanı dayandırır',
    caption:
      'await async frame-i stack-dən götürür. Gözlənilən dəyər settle olanda (null dərhal settle olur), funksiyanın qalanı C və D-nin arxasınca microtask kimi queue-ya düşür.',
  },
  {
    title: "log('G') işləyir",
    caption: 'Script-ə qayıdırıq, son sətir sinxron işləyir. G queue-dakı bütün callback-lərdən öndə gedir.',
  },
  {
    title: 'Stack boşdur',
    caption:
      'Script task-ı bitdi. Başqa hər hansı task-dan əvvəl event loop microtask queue-nu tam boşaldır, hər elementi, boşaldarkən əlavə olunanlar da daxil.',
  },
  {
    title: 'Microtask: C',
    caption: 'Birinci microtask stack-ə keçir və işləyir. C çap olunur.',
  },
  {
    title: 'Microtask: D',
    caption: 'Queue hələ boş deyil, ona görə loop növbətisini götürür. D çap olunur.',
  },
  {
    title: 'Microtask: async funksiya davam edir',
    caption: 'Dayanmış async funksiya stack-ə qayıdır və await-dən sonrakı yerdən davam edir. F çap olunur.',
  },
  {
    title: 'Microtask-lar boşaldıldı',
    caption:
      'Microtask queue boşdur. Brauzer burada frame render edə bilər. Sonra loop növbəti macrotask-ı götürür, cəmi birini.',
  },
  {
    title: 'Macrotask: B',
    caption: 'Timer callback-i nəhayət işləyir. Gecikməsi 0 olsa da, B ən sonda çap olunur.',
  },
  {
    title: 'Hazırdır',
    caption:
      'Son ardıcıllıq: A E G C D F B. Əvvəl sinxron kod, sonra bütün microtask-lar, sonra bir macrotask, və loop təkrarlanır.',
  },
]

export const legend = ['stack frame', 'host API', 'microtask', 'macrotask']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          JavaScript bir thread-də, bir call stack ilə işləyir. Başqa funksiyanı işlətmək üçün heç vaxt funksiyanı yarı
          yolda kəsmir. Asinxron hər şey (timer-lər, şəbəkə, promise callback-ləri) stack yenidən boşalana qədər queue-da
          gözləyən callback-dir. Növbəti hansı queue-ya xidmət olunacağını <Term>event loop</Term> həll edir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Call stack">
            hazırda işləyən funksiyalar. Yalnız ən üstdəki frame icra olunur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Web APIs">
            timer-lər, fetch, DOM event-ləri. Bu işi host engine-dən kənarda görür və bitəndə callback-i queue-ya qoyur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Microtask queue">
            promise reaksiyaları (<Code>.then</Code>, <Code>await</Code> davamları), <Code>queueMicrotask</Code>,{' '}
            <Code>MutationObserver</Code>.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Macrotask queue">
            <Code>setTimeout</Code>, <Code>setInterval</Code>, I/O, UI event-ləri, <Code>MessageChannel</Code>.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar, ardıcıllıqla">
        <Rules
          items={[
            'Cari task-ı (birincisi script-in özüdür) stack boşalana qədər işlət.',
            'Microtask queue-nu tam boşalt. Bu addım zamanı queue-ya qoyulan microtask-lar da eyni boşaltmada işləyir.',
            'Vaxtı çatıbsa, brauzerə frame render etməyə imkan ver (requestAnimationFrame callback-ləri burada işləyir).',
            'Queue-dan düz bir macrotask götür və 1-ci qaydaya qayıt.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title={<>setTimeout(fn, 0) "indi" demək deyil</>}>
            Bu, "cari task-dan, bütün microtask-lardan və hər hansı render-dən sonra" deməkdir. Brauzerlər iç-içə
            timer-ləri də ən azı 4 ms-ə qaldırır.
          </Trap>
          <Trap title="Microtask-lar səhifəni dondura bilər">
            Daim yeni promise-lər queue-ya qoyan promise zənciri loop-un render-ə və input-a çatmasına heç vaxt imkan
            vermir. Heç bir funksiya uzun işləməsə də, tab donur.
          </Trap>
          <Trap title="await həmişə növbəni ötürür">
            Adi dəyər üzərində <Code>await</Code> belə funksiyanı dayandırır və onu microtask-da davam etdirir. Call
            site-dan sonrakı kod əvvəl işləyir, yuxarıda E, G, sonra F-in göstərdiyi kimi.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Bu nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="5 sinxrondur. Boşaltma 2-ni işlədir, o da 4-ü microtask kimi (eyni boşaltmada işləyir), 3-ü isə 1-in arxasınca macrotask kimi queue-ya qoyur. Sonra macrotask-lar sırayla işləyir: 1, 3."
          />
          <Quiz
            question="Çağırış zəncirində await: ardıcıllıq necədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="a sinxron işləyir və b-ni çağırır, b də sinxron işləyib 3 çap edir. Yalnız await-dən sonrakı kod təxirə salınır, ona görə 4 2-dən əvvəl çap olunur."
          />
          <Quiz
            question="Macrotask-lar arasında microtask-lar: ardıcıllıq necədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Hər macrotask-dan sonra loop növbətisini götürməzdən əvvəl microtask-ları boşaldır. p-ni t2 queue-ya qoyub, ona görə o t3-dən əvvəl işləyir."
          />
        </div>
      </Section>
    </Article>
  )
}
