import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "AsyncLocalStorage". Technical terms (store, context, continuation,
 * await, callback, timer, promise, listener, request, run, getStore…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir storage, hələ store yoxdur',
    caption:
      'AsyncLocalStorage hər async context-in görə bildiyi bir yuvadır. Hələ heç kim run() çağırmayıb, ona görə getStore() undefined qaytarardı.',
  },
  {
    title: 'run() request A-nı başladır',
    caption:
      "als.run({ id: 'A' }, fn) fn-i dərhal həmin obyekt store kimi olmaqla çağırır. fn-in indi və ya sonra başlatdığı hər şey eyni store-u miras alır.",
  },
  {
    title: 'Dərindəki funksiya A-nı tapır',
    caption:
      'handle log-u çağırır, log isə heç vaxt id almır. O, getStore()-dan soruşur və hazırda kim işləyirsə, onun store-unu alır: request A.',
  },
  {
    title: 'A await-də dayanır',
    caption:
      'await sleep(30) timer qurur və handle-ı dayandırır. Continuation onu yaradan context ilə, altında A plate-i ilə park olunur. run() qayıdır.',
  },
  {
    title: 'run() request B-ni başladır',
    caption: "{ id: 'B' } ilə ikinci run(). Eyni funksiya, eyni log, fərqli store. log [B] start çap edir.",
  },
  {
    title: 'B də dayanır',
    caption: 'B 20 ms, A 30 ms gözləyir. İndi iki request eyni vaxtda davam edir, hər continuation öz plate-ini daşıyır.',
  },
  {
    title: 'run()-dan kənarda: undefined',
    caption:
      'Bu log heç bir run()-ın içində yox, əsas script-də işləyir. Store yoxdur, ona görə store?.id undefined-dır. Storage təxmin etmir.',
  },
  {
    title: 'Əvvəl B oyanır',
    caption:
      "B-nin timer-i qısadır, ona görə B birinci, 20 ms-də davam edir. Sıranı run() çağırışları yox, timer-lər müəyyən edir. getStore() B qaytarır.",
  },
  {
    title: 'B adi timer qurur',
    caption: 'B-nin içindəki setTimeout da B-ni tutur. Callback üslublu API context-i await kimi saxlayır.',
  },
  {
    title: 'A 30 ms-də oyanır',
    caption: 'A-nın continuation-u altında yenə A plate-i ilə qayıdır. B-nin iki sətri arasında A işləyir və heç nə qarışmır.',
  },
  {
    title: 'A öz timer-ini qurur',
    caption: "A daha 30 ms üçün timer qurur. B-ninki əvvəl, 40 ms-də işə düşür; A-nınkı 60 ms-də.",
  },
  {
    title: 'B-nin timer-i: yenə B',
    caption: 'run()-dan iki addım: bir await, sonra bir timer. getStore() hələ də B qaytarır. Request B bitdi.',
  },
  {
    title: 'A-nın timer-i: yenə A',
    caption:
      'Son callback [A] çap edir. Hər request öz id-sini hər await və callback boyunca saxladı və heç bir funksiyanın id parametri yox idi.',
  },
]

export const legend = ['main thread-də indi işləyir', 'timer-də park olunub', 'qaytarılan store / bitib', 'context plate-i (A / B)']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Node-da hər async iş (promise continuation-u, timer, I/O callback-i) başqa bir iş tərəfindən yaradılır. Node bu
          valideyn-övlad xəttini izləyir. <Code>AsyncLocalStorage</Code> həmin xəttə dəyər asır:{' '}
          <Code>run(store, fn)</Code> store-u <Code>fn</Code> və <Code>fn</Code>-in planlaşdırdığı hər şey üçün təyin edir,
          hər nəsil də onu <Code>getStore()</Code> ilə geri oxuya bilər. Bu, hər request üçün ayrıca thread olan dillərdəki
          thread-local-ın request üzrə qarşılığıdır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-neutral" name="Store">
            <Code>run()</Code>-a verdiyin istənilən obyekt. Hər request-in özününkü olur, ona görə iki request-in
            continuation-ları bir-birinə qarışsa da, onlar bir-birinin id-sini görmür.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Continuation">
            <Code>await</Code>-dən sonrakı kod, timer callback-i, I/O callback-i. O, <Term>yaradıldığı</Term> anda aktiv
            olan store-u tutur və işləyəndə onu geri alır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="getStore()">
            cari store-u, istənilən <Code>run()</Code>-dan kənarda isə <Code>undefined</Code> qaytarır. Dərindəki
            funksiyalar <Code>requestId</Code> parametri almaq əvəzinə onu çağırır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'run(store, fn) fn-i sinxron çağırır; store fn-in içində və fn-in başlatdığı bütün async işdə aktivdir.',
            'Context yaradılmanı izləyir: timer və ya continuation işə düşdüyü anda yox, planlaşdırıldığı anda aktiv olan store-u saxlayır.',
            'Promise-lərdə continuation promise-i yaradana yox, .then və ya await çağırana aiddir.',
            'Bütün run()-lardan kənarda getStore() undefined qaytarır. İç-içə run() çağırışları xarici store-u gizlədir və qayıdanda onu bərpa edir.',
            'Tipik istifadə: log-larda request id, tracing span-ları, cari user və ya transaction, hər funksiyadan parametr keçirmədən.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="EventEmitter listener-ləri emit edənin context-ində işləyir">
            <Code>emit()</Code> adi sinxron çağırışdır, ona görə listener onu qeydiyyata alan kodun yox, emit edən kodun
            store-unu görür. Listener-i əlavə olunduğu context-ə bağlamaq üçün onu <Code>AsyncResource.bind(fn)</Code> ilə
            sar.
          </Trap>
          <Trap title="Pool-lanmış bağlantılar və öz queue-ları context-i itirir">
            Callback-ləri öz array-ində toplayıb sonra çağıran kitabxana (connection pool, batching queue) onları queue-nu
            boşaldan context-dən işlədir. Belə kodun düzgün store-u daşıması üçün <Code>AsyncResource</Code> və ya{' '}
            <Code>AsyncLocalStorage.bind</Code> lazımdır.
          </Trap>
          <Trap title="Store-u dəyişmək hamıya təsir edir">
            Store obyekt reference-idir. Bir async branch-də property-ni dəyişsən, eyni request-in bütün digər
            branch-ləri üçün də dəyişir. Branch-ə öz dəyəri lazımdırsa, <Code>run()</Code>-ı yeni obyektlə yenidən çağır.
          </Trap>
          <Trap title="enterWith sızdırır">
            <Code>als.enterWith(store)</Code> store-u cari sinxron icranın qalanı və onun planlaşdırdığı hər şey üçün
            təyin edir və bitən scope yoxdur. <Code>fn</Code> qayıdanda əvvəlki store-u bərpa edən <Code>run()</Code>-ı
            seç.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="İç-içə run(): hər sətir nə çap edir və hansı sıra ilə?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Daxili run() 'after inner' log olunmamış qayıdır, ona görə xarici store yenidən aktivdir. Əsas script-in store-u yoxdur. Timer daxili run()-ın içində yaradılıb, ona görə hər iki run() qayıtdıqdan sonra işə düşsə də, 'inner'-i saxlayır."
          />
          <Quiz
            question="A-da əlavə olunan listener, B-dən emit: hansı id?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="emit() listener-ləri elə oradaca, sinxron, adi funksiya çağırışı kimi çağırır. Heç bir async keçid yoxdur, ona görə tutulmuş context də yoxdur: listener emit edən kodun store-unu, yəni B-ni görür."
          />
          <Quiz
            question="A-da yaradılan, B-də await olunan promise: .then və await nə görür?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Context promise-lə yox, reaction ilə gedir. .then əsas script-də, heç bir run()-dan kənarda çağırılır, ona görə onun callback-i undefined görür. await run B-nin içində baş verir, ona görə ondan sonrakı kod B-də davam edir."
          />
        </div>
      </Section>
    </Article>
  )
}
