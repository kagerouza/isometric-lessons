import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Lifecycle and shutdown". Technical terms (lifecycle hook, provider, signal, listener, pool,
 * server, request, orchestrator…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Qurulub, başlamayıb',
    caption:
      'NestFactory.create hər provider-i qurur, ona görə constructor işləyir. Hələ heç bir hook işləməyib: tətbiq bağlanıb, amma initialise olunmayıb və heç nəyə qoşulmayıb.',
  },
  {
    title: 'onModuleInit: burada qoşul',
    caption:
      'listen() əvvəlcə tətbiqi initialise edir. Hər provider-in onModuleInit-i işləyir və promise qaytarırsa Nest onu await edir. Pool açmaq və ya cache-i qızdırmaq üçün yer budur, constructor yox.',
  },
  {
    title: 'Bootstrap, sonra listen',
    caption:
      'Bütün modullar initialise olunanda onApplicationBootstrap işləyir və yalnız bundan sonra HTTP server dinləməyə başlayır. Heç bir request init-i bitməmiş provider-ə çata bilmir.',
  },
  {
    title: 'SIGTERM-i heç kim dinləmir',
    caption:
      'Default olaraq Nest heç bir signal handler qeydiyyata almır. Linux-da listener-i olmayan SIGTERM prosesi dərhal bitirir: heç bir hook işləmir, pool bağlanmır, yolda olan request-lər kəsilir.',
  },
  {
    title: 'enableShutdownHooks',
    caption:
      'enableShutdownHooks SIGTERM listener-i əlavə edir. useProcessExit: true Nest-i process.exit(0) ilə bitirməyə məcbur edir; onsuz Nest hook-lardan sonra signal-ı yenidən göndərir, bu da Linux-da 143 ilə çıxır.',
  },
  {
    title: 'Signal gəlir',
    caption:
      'Orchestrator SIGTERM göndərir (burada process.emit ilə, aşağıdakı tələyə bax). Nest-in handler-i async-dir, ona görə emit-dən sonrakı sətir əvvəl çap olunur və shutdown dərhal ondan sonra başlayır.',
  },
  {
    title: 'onModuleDestroy',
    caption: 'Əvvəlcə hər provider-in onModuleDestroy-u işləyir. O signal adını almır: app.close()-da da eyni cür işləyir.',
  },
  {
    title: 'beforeApplicationShutdown, sonra server bağlanır',
    caption:
      'beforeApplicationShutdown signal-ı alır. Dərhal sonra Nest HTTP server-i bağlayır: yeni connection-ları dayandırır və hələ işləyən request-ləri gözləyir. Pool onlar üçün açıq qalmalıdır.',
  },
  {
    title: 'onApplicationShutdown: pool-u bağla',
    caption:
      'onApplicationShutdown yalnız server bağlananda işləyir. Artıq heç nəyə database lazım ola bilməz, ona görə pool burada bağlanır.',
  },
  {
    title: 'Təmiz çıxış',
    caption:
      'Hər hook sırayla işlədi və proses 0 kodu ilə çıxır. Startup hər şeyi onModuleInit-də açdı; shutdown onları son request-dən sonra, onApplicationShutdown-da bağladı.',
  },
]

export const legend = ['indi işləyir', 'gözləyir, qeydiyyatdadır', 'bitib, açıqdır, təmiz bağlanıb', 'atlanıb və ya öldürülüb', 'hələ yox, və ya getdi']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Nest provider-lərində sabit nöqtələrdə <Term>lifecycle hook</Term>-ları çağırır: hər instance-da axtardığı
          məlum adlı method-lar. Başlanğıc: constructor (graph qurulanda), <Code>onModuleInit</Code>,{' '}
          <Code>onApplicationBootstrap</Code>, sonra server dinləyir. Bağlanma: <Code>onModuleDestroy</Code>,{' '}
          <Code>beforeApplicationShutdown</Code>, server bağlanır və yolda olan request-ləri gözləyir, sonra{' '}
          <Code>onApplicationShutdown</Code>. Bağlanma yarısı <Code>app.close()</Code>-da işləyir, signal-da isə yalnız{' '}
          <Code>enableShutdownHooks()</Code> çağırsan. Node kursunun{' '}
          <LessonLink course="node" slug="graceful-shutdown">graceful shutdown</LessonLink> dərsi eyni ideyanı
          framework-süz göstərir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="onModuleInit-də aç">
            constructor await edə bilmir. <Code>onModuleInit</Code>-də qoşul: Nest onu hər şeydən və ilk request-dən əvvəl
            await edir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Hook yoxdursa, signal da emal olunmur">
            <Code>enableShutdownHooks()</Code> olmadan SIGTERM-i heç nə dinləmir. Linux-da proses sadəcə bitir: hook
            işləmir, connection-lar kəsilir, yolda olan request-lər fail olur.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Server ortada bağlanır">
            <Code>beforeApplicationShutdown</Code>-dan sonra Nest HTTP server-i bağlayır və hələ işləyən request-ləri
            gözləyir. Onlara hələ database lazım ola bilər.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="onApplicationShutdown-da bağla">
            o sonuncu işləyir, server bağlandıqdan sonra. Pool-ları bağlamaq, log-ları flush etmək və broker-lərdən
            ayrılmaq üçün təhlükəsiz yer budur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Container-də və ya process manager altında işləyən hər şeyin main.ts-ində app.enableShutdownHooks() çağır.',
            'Async setup-ı (qoşulma, migration, cache-i qızdırmaq) onModuleInit-də et, constructor-da await olunmayan promise kimi heç vaxt.',
            'Paylaşılan resursları onModuleDestroy-da yox, onApplicationShutdown-da bağla: yolda olan request-lər ikisinin arasında işləyir.',
            'Shutdown hook-larını sürətli saxla. Orchestrator-lar grace period gözləyir (Kubernetes-də default 30 s), sonra heç nəyin tuta bilmədiyi SIGKILL göndərir.',
            'Hook-lar signal-sız app.close()-da da işləyir, ona görə tətbiqi bağlayan testlər eyni kodu yoxlayır. Signal arqumenti onda undefined olur.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Default signal-ı yenidən göndərir">
            Default olaraq hook-lardan sonra Nest listener-ini silir və signal-ı özünə yenidən göndərir, beləcə proses
            signal-ın bitirdiyi kimi bitir: Linux-da SIGTERM üçün exit code 143. <Code>useProcessExit: true</Code> bunun
            əvəzinə <Code>process.exit(0)</Code> ilə bitirir, bu da async logger-lərə <Code>exit</Code> event-ində flush
            etməyə imkan verir.
          </Trap>
          <Trap title="Shutdown hook-ları hər app-a bir listener-dir">
            <Code>enableShutdownHooks</Code> process listener-ləri əlavə edir. Çox app yaradıb hər birində hook-ları
            yandıran testlər Node-un max-listeners xəbərdarlığına çata bilər; onları yalnız <Code>main.ts</Code>-də yandır.
          </Trap>
          <Trap title="npm signal-ları yaxşı ötürmür">
            Tətbiqi container-in içində <Code>npm start</Code> kimi işlətmək npm-i əsas proses kimi önə qoyur və o
            SIGTERM-i ötürməyə bilər. Node-u birbaşa başlat (<Code>CMD ["node", "dist/main.js"]</Code>). Səbəbini{' '}
            <LessonLink course="ship" slug="containers">containers</LessonLink> dərsi göstərir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real NestJS 12 ilə işləyir. Windows-da Node SIGTERM handler-ini heç vaxt işlətmir, ona görə nümunə
            signal-ı <Code>process.emit('SIGTERM', 'SIGTERM')</Code> ilə çatdırır, bu da Nest-in qeydiyyata aldığı
            handler-i işlədir; Linux-da onu orchestrator göndərir (<Code>docker stop</Code>, Kubernetes rollout). Quiz-lər
            import-ları və <Code>opts</Code>-u buraxır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.ts"
            question="Bu dəyişikliyi approve edərdinmi? Deploy tətbiqi bağlayanda yavaş report hələ işləyir. O hansı status alır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. onModuleDestroy server yolda olan request-ləri gözləməzdən əvvəl işləyir, ona görə report bağlanmış pool-a qayıdır və 500 ilə fail olur. Pool-u server boşaldıqdan sonra işləyən onApplicationShutdown-da bağla; onda report 200 alır."
          />
          <Quiz
            filename="predict.ts"
            question="İki provider, hərəsində constructor və onModuleInit. Dörd sətir hansı sırayla çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Hər constructor graph qurularkən işləyir, əvvəlcə dependency-lər. Yalnız sonra init başlayır və onModuleInit eyni sıranı izləyir: Cache, ondan asılı olan Api-dən əvvəl."
          />
          <Quiz
            filename="predict.ts"
            question="Shutdown hook-ları yandırılmayıb və tətbiq app.close() ilə bağlanır. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="app.close() shutdown hook-larını həmişə işlədir; enableShutdownHooks yalnız signal listener-lərini əlavə edir. Signal olmadı, ona görə onApplicationShutdown undefined alır."
          />
        </div>
      </Section>
    </Article>
  )
}
