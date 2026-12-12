import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Errors in Node". Technical terms (error, callback, promise, rejection,
 * listener, stack, frame, try/catch, exit code, microtask, libuv…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Üç process listener-i',
    caption:
      'process bir EventEmitter-dir. Bu listener-lər hələlik sadəcə gözləyir: biri heç kimin tutmadığı rejection-lar üçün, biri heç nəyin catch etmədiyi exception-lar üçün, biri də Node çıxmağa hazırlaşdığı an üçün.',
  },
  {
    title: 'try bloka gir',
    caption: 'try yalnız onun içində, bu call stack-də, elə indi işləyən kodu qoruyur. Bu "elə indi"-ni yadda saxla.',
  },
  {
    title: 'readFile işi ötürür',
    caption:
      'fs.readFile libuv-dən faylı açmağı xahiş edir və dərhal undefined qaytarır. Hələ heç nə alınmayıb: faylın olmadığını hələ heç kim bilmir.',
  },
  {
    title: 'try bitir, heç nə throw olunmayıb',
    caption: 'try bloku işləyərkən heç nə throw etmədi, ona görə catch keçilir və onun frame-i yox olur. "caught:" heç vaxt çap olunmayacaq.',
  },
  {
    title: 'Promise reject olur',
    caption:
      'Promise.reject artıq reject olunmuş promise yaradır. Nə .catch var, nə await: onu tutacaq heç nə bağlanmayıb. Node onu gözləyən unhandled rejection kimi qeyd edir.',
  },
  {
    title: 'Script bitir',
    caption: 'Son sinxron sətir çap olunur. script frame-i çıxır; fs işi hələ libuv-dədir.',
  },
  {
    title: "'unhandledRejection' işə düşür",
    caption:
      'Microtask-lar boşalandan sonra Node yoxlayır: həmin promise-in hələ də handler-i yoxdur. unhandledRejection emit olunur. Listener olduğu üçün Node sadəcə onu çağırır; listener olmasa, Node 15+ exit code 1 ilə çökür.',
  },
  {
    title: 'OS ENOENT deyir',
    caption:
      'Faylı açmaq alınmır: belə fayl yoxdur. libuv callback-i code-u ENOENT olan Error ilə queue-ya qoyur. Error indi dəyərdir və callback-ə daşınır.',
  },
  {
    title: 'Error-first callback',
    caption:
      'Node callback-i birinci arqument kimi error, data-nı isə undefined ilə çağırır. Müqavilə belədir: data-ya toxunmazdan əvvəl err-i yoxla.',
  },
  {
    title: 'throw err: altında try yoxdur',
    caption:
      'Callback error-u yenidən throw edir. Stack-də onun altına bax: nə try frame-i var, nə script frame-i, heç nə. try bloku çoxdan bitib, ona görə throw-un düşəcəyi yer yoxdur.',
  },
  {
    title: "'uncaughtException' işə düşür",
    caption:
      'Exception stack-in ən üstünə çatdı. Node uncaughtException emit edir. Listener olmasaydı, stack trace-i stderr-ə yazıb exit code 1 ilə çıxardı.',
  },
  {
    title: 'Uğursuzluğu qeyd et',
    caption:
      'Listener çöküşü uddu, ona görə Node 0 ilə çıxardı. process.exitCode = 1 uğursuzluğu çıxışı kəsmədən shell-ə və ya supervisor-a görünən saxlayır.',
  },
  {
    title: "Heç nə qalmayıb: 'exit'",
    caption:
      'Nə timer var, nə I/O, nə də queue-da callback. Node istifadə edəcəyi code ilə exit emit edir. exit listener-ləri sinxron işləyir; burada başlayan async iş heç vaxt işləmir.',
  },
  {
    title: 'Process 1 ilə bitir',
    caption:
      'Shell status 1 görür. Proqram sona qədər yalnız hər uğursuzluğun listener-i olduğu üçün getdi; birini sil, Node həmin error-da dayanacaq.',
  },
]

export const legend = ['main thread-də indi işləyir', 'gözləyir', 'listener işlədi', 'libuv / OS', 'Error daşıyır', 'boş']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>throw</Code> call stack boyunca aşağı enib <Code>try</Code> axtarır. Bu yalnız throw edən kod və{' '}
          <Code>try</Code> eyni stack-də olanda işləyir. Asinxron iş sonra, boş stack-də bitir, ona görə Node error-lara iki
          başqa yol verir: callback-ə ötürülən və ya reject olunmuş promise-də saxlanan <Term>dəyər</Term> kimi, o dəyəri
          heç kim götürməyəndə isə process-in ölüb-ölməyəcəyini həll edən <Term>process event-i</Term> kimi.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Error-first callback">
            Node-un callback API-ləri səni <Code>(err, result)</Code> ilə çağırır. Olmayan fayl kimi uğursuzluq{' '}
            <Code>'ENOENT'</Code> kimi <Code>code</Code>-u olan <Code>err</Code> kimi gəlir; heç nə throw olunmur.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Reject olunmuş promise">
            eyni dəyərin promise versiyası. Microtask-lar boşalana qədər ona <Code>.catch</Code> və ya{' '}
            <Code>await</Code> bağlanmayıbsa, o unhandled sayılır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="process listener-ləri">
            <Code>unhandledRejection</Code> və <Code>uncaughtException</Code> son dayanacaqdır. Listener yoxdursa, Node
            error-u stderr-ə yazır və exit code 1 ilə çıxır.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Exit code">
            0 uğur deməkdir. <Code>process.exitCode</Code> heç nəyi dayandırmadan code-u təyin edir;{' '}
            <Code>process.exit(n)</Code> isə dərhal dayandırır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'try/catch yalnız try bloku stack-də olarkən throw olunanı tutur. Sonra işləyən callback-in içinə əli çatmır.',
            'Error-first callback-də hər şeydən əvvəl err-i yoxla və ya onu idarə et, ya da ötür. Oradan throw etsən, uncaught olur.',
            'await rejection-u yenidən throw-a çevirir, ona görə async funksiyanın içində await-in ətrafında try/catch yenə işləyir.',
            'Node 15-dən bəri unhandled rejection da uncaught exception kimi process-i exit code 1 ilə çökdürür.',
            'uncaughtException son çarədir: log yaz, process.exitCode = 1 təyin et və ya process.exit(1) çağır, supervisor səni yenidən başlatsın. Ondan sonra process-in vəziyyətinə güvənmək olmaz.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Gec .catch çox gecdir">
            Node rejection-un unhandled olduğuna microtask queue boşalan kimi qərar verir. <Code>.catch</Code>-i{' '}
            <Code>setTimeout</Code>-un içində və ya başqa promise-in <Code>await</Code>-indən sonra bağlamaq bu yoxlamadan
            sonra gəlir və default olaraq process artıq ölüb.
          </Trap>
          <Trap title="Sınıq process-i diri saxlamaq">
            <Code>uncaughtException</Code> listener-i çöküşü dayandırır və process yarımçıq işlə davam edir: açıq handle-lar,
            heç vaxt cavab almayan request, buraxılmayan lock. Ondan davam etmək üçün yox, log yazıb çıxmaq üçün istifadə et.
          </Trap>
          <Trap title="exit listener-ləri sinxrondur">
            <Code>'exit'</Code> işə düşəndə loop artıq bitib. Orada başlayan <Code>setTimeout</Code>, promise və ya async
            yazma heç vaxt tamamlanmır. Log-ları exit listener-ində yox, ondan əvvəl flush et.
          </Trap>
          <Trap title="--unhandled-rejections default-u dəyişir">
            <Code>node --unhandled-rejections=warn</Code> köhnə, yalnız xəbərdarlıq edən davranışı qaytarır,{' '}
            <Code>strict</Code> isə rejection-u uncaught exception kimi qaldırır. Başqasının deployment-ində rejection-un
            nə edəcəyinə güvənməzdən əvvəl bu flag-i yoxla.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Timer-in ətrafında try/catch: nə baş verir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="setTimeout callback-i yalnız planlaşdırır, ona görə try bloku error-suz bitir və 'after' çap olunur. Timer işə düşəndə throw boş stack-də baş verir. Heç bir listener qeydiyyatda deyil, ona görə Node stack trace-i çap edib 1 ilə çıxır."
          />
          <Quiz
            question="Bir az sonra bağlanan .catch: process-i xilas edirmi?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Unhandled rejection yoxlaması əsas script-dən və onun microtask-larından sonra işləyir. O anda p-nin hələ handler-i yoxdur, ona görə Node 15+ timer-ə növbə çatmamış çökür."
          />
          <Quiz
            question="uncaughtException listener-i: nə çap olunur və hansı exit code ilə?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="throw əsas script-i bitirir, ona görə 'unreachable?' heç vaxt çap olunmur. Listener onu tutur və heç nə exit code təyin etmir, ona görə process işləməyə davam edir: timer işə düşür və exception qaçsa da exit code 0 olur."
          />
        </div>
      </Section>
    </Article>
  )
}
