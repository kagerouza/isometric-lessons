import type { StepCopy } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for the promises-internals lesson. Technical terms (promise, pending,
 * fulfilled, rejected, reaction, microtask, then/catch…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'Executor dərhal işləyir',
    caption:
      'new Promise executor-u sinxron çağırır. O, resolve-u 0 ms-lik timer-ə verir və qayıdır. p1 pending-dir, reaction siyahısı boşdur.',
  },
  {
    title: '.then reaction saxlayır',
    caption:
      'p1 hələ pending-dir, ona görə .then heç nə işlədə bilməz. O, p1-in siyahısına reaction əlavə edir və tamamilə yeni promise, p2 qaytarır.',
  },
  {
    title: 'Hər .then yeni promise yaradır',
    caption:
      'p2.then də eynisini edir: p2-də reaction və həmin callback nə edəcəksə onunla settle olacaq yeni promise, p3.',
  },
  {
    title: 'Error handler-i olmayan reaction',
    caption:
      'p3.then yalnız onFulfilled callback-i ötürür. Reaction yenə də var; onRejected-in olmaması “error-u ötür” deməkdir.',
  },
  {
    title: '.catch elə .then(undefined, fn)-dir',
    caption:
      'catch yalnız onRejected callback-i olan reaction qeydə alır və p5 qaytarır. Bütün zəncir artıq qurulub, amma heç nə işləməyib.',
  },
  {
    title: 'Əvvəlcə script bitir',
    caption:
      "'sync done' çap olunur. Beş promise var, hamısı pending-dir və hər biri bir reaction saxlayır. İndi yalnız timer nəyisə başlada bilər.",
  },
  {
    title: 'resolve(1) p1-i settle edir',
    caption:
      'Timer resolve(1)-i çağırır. p1 birdəfəlik 1 ilə fulfilled olur. Reaction-ları dərhal işləmir: hər biri microtask kimi növbəyə qoyulur və siyahı boşalır.',
  },
  {
    title: 'Reaction job işləyir',
    caption: "Stack boşdur, ona görə microtask p1-in callback-ini v = 1 ilə işlədir. 'p2 got 1' çap olunur.",
  },
  {
    title: 'Qaytarılan dəyər p2-ni fulfil edir',
    caption:
      'Callback 2 qaytarır, ona görə job p2-ni 2 ilə resolve edir. İndi p2 öz reaction-ını növbəyə qoyur. Settle olan hər promise zəncirdə növbətini hərəkətə gətirir.',
  },
  {
    title: 'throw p3-ü reject edir',
    caption:
      'Növbəti job p2-nin callback-ini işlədir və o, throw edir. Job error-u tutur və p3-ü onunla reject edir. p3-ün reaction-ı növbəyə qoyulur.',
  },
  {
    title: 'Error then-i ötüb keçir',
    caption:
      "p3-ün reaction-ının onRejected-i yoxdur, ona görə job p4-ü eyni error ilə reject edir. 'skipped' heç vaxt çap olunmur, amma yenə bir microtask-a başa gəldi.",
  },
  {
    title: 'catch onu tutur',
    caption:
      "catch callback-i error-u alır və 'caught bad 2' çap edir. O, throw etmədən undefined qaytarır, ona görə p5 rejected yox, fulfilled olur.",
  },
  {
    title: 'Hazırdır',
    caption:
      'Hər promise bir dəfə settle oldu və elə də qalır. Hər .then halqası bir reaction-dır və promise-i settle olanda bir microtask-a çevrilir.',
  },
]

export const legend = ['pending', 'fulfilled', 'rejected', 'reaction', 'işləyən']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Promise iki slotu olan kiçik obyektdir: <Term>state</Term> və <Term>reaction</Term>-lar siyahısı. State pending
          kimi başlayır və düz bir dəfə dəyişir: ya fulfilled (dəyərlə), ya da rejected (səbəblə). <Code>.then</Code>{' '}
          çağırmaq özü heç nə işlətmir. O, siyahıya reaction əlavə edir və həmin reaction-ın sonra settle edəcəyi yeni
          promise qaytarır. Event loop dərsində gördün ki, <Code>.then</Code> callback-ləri microtask kimi işləyir; o
          microtask-lar buradan gəlir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-[#334155]" name="Pending">
            hələ dəyər yoxdur. Reaction-lar siyahıda yığılır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Fulfilled">
            dəyərlə settle olub. Siyahıdakı hər reaction microtask kimi növbəyə qoyulur və siyahı təmizlənir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Rejected">
            səbəblə settle olub. Növbəyə qoyma eynidir; hər reaction öz onRejected callback-ini seçir, yoxdursa səbəbi
            irəli ötürür.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Reaction">
            bir cüt callback üstəgəl <Code>.then</Code>-in qaytardığı promise. Job-u işləyəndə callback-in nəticəsi həmin
            promise-i settle edir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            <>
              <Code>.then(f, r)</Code> həmişə yeni promise qaytarır. Mənbə hələ pending-dirsə, reaction saxlayır; mənbə
              artıq settle olubsa, job-u dərhal növbəyə qoyur.
            </>,
            'Promise-i settle etmək hər reaction üçün bir microtask-ı, əlavə olunma sırası ilə növbəyə qoyur. Yenidən settle etmək heç nə etmir.',
            'Reaction job işləyəndə: qaytarılan dəyər yeni promise-i fulfil edir, throw isə onu reject edir.',
            'Olmayan callback ötürücüdür: onFulfilled yoxdursa dəyər, onRejected yoxdursa səbəb irəli ötürülür. Error növbəti catch-ə məhz belə tullanır.',
            <>
              Callback-dən promise (istənilən thenable) qaytarmaq yeni promise-in onu mənimsəməsinə səbəb olur. Bu
              mənimsəmə iki əlavə microtask-a başa gəlir: biri onun <Code>.then</Code>-ini çağırmaq, biri də həmin
              reaction-ın işə düşməsi üçün.
            </>,
          ]}
        />
      </Section>

      <Section title="all, race və allSettled">
        <p>
          Kombinatorlar elə həmin reaction-lar üzərində qurulmuş adi koddur. Hər biri hər input-da <Code>.then</Code>{' '}
          çağırır və öz qaydası ilə settle etdiyi yeni promise qaytarır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Promise.all">
            bütün input-lar fulfilled olandan sonra input sırası ilə dəyərlər array-i ilə fulfil olur. İlk rejection ilə
            reject olur, qalanlarına məhəl qoymur.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Promise.race">
            hansı input birinci settle olursa, fulfilled və ya rejected, eyni cür settle olur.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Promise.allSettled">
            heç vaxt reject olmur. Hamısını gözləyir və hər input üçün{' '}
            <Code>{"{ status: 'fulfilled', value }"}</Code> və ya <Code>{"{ status: 'rejected', reason }"}</Code> ilə
            fulfil olur.
          </KeyItem>
        </KeyList>
        <p className="mt-6">
          Heç biri uduzanları ləğv etmir. <Code>Promise.race</Code>-in məhəl qoymadığı yavaş sorğu hələ də işləyir; onu
          ləğv etmək <Code>AbortController</Code>-in işidir.
        </p>
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="then(f, r) ilə then(f).catch(r) eyni deyil">
            <Code>then(f, r)</Code>-də <Code>r</Code> <Code>f</Code> ilə eyni reaction-a aiddir, ona görə yalnız ondan
            əvvəlki promise-in error-larını görür. <Code>f</Code>-in içində atılan error növbəti promise-i reject edir və
            daha aşağıda handler tələb edir.
          </Trap>
          <Trap title="return-u unutmaq">
            Async iş başladıb onun promise-ini qaytarmayan callback növbəti promise-i dərhal <Code>undefined</Code> ilə
            fulfil edir. Zəncir gözləməyi dayandırır və həmin işin error-ları tutulmamış qalır.
          </Trap>
          <Trap title="Hər halqa bir tick-dir">
            Error ötürülən hər <Code>.then</Code>-dən bir microtask-la keçir, promise qaytarmaq isə daha ikisini əlavə
            edir. Zəncirlər arasında dəqiq tick sayına güvənən kod kövrəkdir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question=".then-dən promise qaytarmaq: A harada çıxır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Qaytarılan promise-i mənimsəmək iki əlavə microtask aparır (biri onun .then-ini çağırmaq, biri reaction-ının işə düşməsi üçün), ona görə A adi dəyərdən iki tick gec çap olunur."
          />
          <Quiz
            question="Eyni input-lar, üç kombinator. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="all bir input reject olan kimi (10 ms-də) reject olur. race birinci settle olanı götürür, o da rejection-dır. allSettled 30 ms-də 'slow'-u gözləyir və hər ikisini bildirir."
          />
          <Quiz
            question="Hansı handler-lər işləyir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Birinci onRejected yalnız ondan əvvəlki promise-i əhatə edir, o isə fulfilled oldu, ona görə A heç vaxt işləmir. throw növbəti promise-i reject edir, C onu tutur və undefined qaytarır, bu da sonuncunu fulfil edir."
          />
        </div>
      </Section>
    </Article>
  )
}
