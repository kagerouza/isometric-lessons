import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Request context". Technical terms (request, middleware, singleton, provider, async context,
 * store, AsyncLocalStorage, logger, controller…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bütün tətbiq üçün bir logger',
    caption:
      'Log adi singleton-dur: Nest onu startup-da bir dəfə qurur və onu istəyən hər class eyni instance-ı alır. Onun öz request id-si yoxdur, onu saxlamağa field-i də yoxdur.',
  },
  {
    title: 'Request-dən kənarda store yoxdur',
    caption:
      'als.getStore() cari async iş zəncirinin hansı store ilə başladığını qaytarır. Bu çağırışı heç nə als.run içində başlatmayıb, ona görə store yoxdur və Log tire çap edir.',
  },
  {
    title: 'Zənciri middleware başladır',
    caption:
      'Hər request əvvəlcə bu middleware-dən keçir. als.run(id, next) next-i store-u header dəyəri olan yeni context-in içində çağırır. Request-in bundan sonra etdiyi hər şey, sync və ya async, onun içində işləyir.',
  },
  {
    title: 'a1 öz id-si ilə log yazır',
    caption: 'Controller id-ni heç yerə ötürmür. Log onu özünü çağıran zəncirin store-undan oxuyur: a1.',
  },
  {
    title: 'a1 gözləyir',
    caption:
      'a1 indi gate-də gözləyir, real request-in database-i gözlədiyi kimi. Onun context-i də onunla dayanıb. Server növbəti request-i götürməkdə sərbəstdir.',
  },
  {
    title: 'b2 öz zəncirini alır',
    caption:
      'b2 a1 hələ davam edərkən gəlir. Middleware yenidən işləyir və ikinci, ayrı context başladır. b2-nin zəncirindən çağırılan eyni Log b2 çap edir.',
  },
  {
    title: 'b2 əvvəl bitir',
    caption: 'b2 gate-i açır və bitir. Onun context-i də onunla bitir. a1-in context-inə toxunulmayıb: o heç vaxt paylaşılmayıb.',
  },
  {
    title: 'a1 a1 kimi davam edir',
    caption:
      'await gate-dən sonra a1 başladığı context-də davam edir. Server-ə sonuncu toxunan b2 olsa da, Log b2 yox, a1 çap edir.',
  },
  {
    title: 'Eyni object, fərqli cavablar',
    caption:
      'Bir Log instance-ı dörd fərqli cavab verdi, hər biri soruşan request üçün düzgün. Id object-də yox, async iş ilə birlikdə yaşayır, ona görə heç nəyi request-scoped etmək lazım olmadı.',
  },
]

export const legend = ['indi işləyir', 'gözləyir, saxlanılıb, sakit', 'bitib, düzgün oxunub', 'səhv və ya itkin', 'store yoxdur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Bir Node process-ində eyni vaxtda çoxlu request davam edir, provider-lərin isə hamısının paylaşdığı
          singleton-lardır. Ona görə request id provider-in field-ində yaşaya bilməz. O, <Term>async context</Term>-də
          yaşaya bilər: <Code>AsyncLocalStorage.run(store, fn)</Code> iş zənciri başladır və ondan böyüyən hər
          callback, promise və <Code>await</Code> həmin store-u özü ilə aparır. Zəncirin istənilən yerində{' '}
          <Code>getStore()</Code> onu qaytarır. Node kursunun{' '}
          <LessonLink course="node" slug="async-local-storage">AsyncLocalStorage dərsi</LessonLink> onun async işi necə
          izlədiyini göstərir; bu dərs isə Nest tətbiqində onu harada başlatmağı göstərir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Bir dəfə, kənarda başlat">
            <Code>als.run(id, next)</Code> çağıran middleware request-in ondan sonra etdiyi hər şeyi bükür: guard-lar,
            pipe-lar, handler, onun çağırdığı service-lər.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="İstənilən yerdə oxu">
            singleton logger, repository və ya HTTP client <Code>als.getStore()</Code>-u oxuyur və onu hansı request
            çağırıbsa, onun store-unu alır. Parametr ötürmək yox, scope dəyişmək yox.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Üst-üstə düşmək təhlükəsizdir">
            gözləyən request öz context-ini saxlayır. Bu arada başlayan başqa request öz context-ini alır.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Request-dən kənarda: heç nə">
            startup-da, boot zamanı başladılan timer-də və ya queue worker-də işləyən kodun, kimsə ona store
            başlatmayınca, store-u yoxdur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Request-ə aid data-nı heç vaxt singleton provider-in field-ində saxlama. Üst-üstə düşən iki request bir-birinin üzərinə yazacaq.',
            'Request id-ni (və user-i, tenant-ı) bir middleware-dən AsyncLocalStorage-ə qoy və lazım olan yerdə oxu.',
            'Scope.REQUEST-ə yalnız provider-in həqiqətən hər request üçün qurulması lazım olanda müraciət et və bil ki, onu inject edən hər şey də hər request üçün qurulacaq.',
            'Store-un olmamasını nəzərə al: background job-lar və startup kodu istənilən request-dən kənarda işləyir. Tire çap et və ya job üçün yeni context başlat.',
            'Context-i mümkün qədər tez, heç nə await etməzdən əvvəl başlat ki, request-in hər log sətri id-ni daşısın.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Request scope yayılır">
            Request-scoped provider hər request üçün yenidən qurulur, onu inject edən hər provider də, onları inject edən
            hər controller də. Bir request-scoped logger tətbiqin yarısını request-ə görə yaranan object-lərə çevirə
            bilər. <LessonLink course="nest" slug="injection-scopes">Injection scope-lar</LessonLink> dərsi bu zənciri
            göstərir.
          </Trap>
          <Trap title="Əvvəl başlayan context əvvəldə qalır">
            Request başlamazdan əvvəl növbəyə qoyulmuş iş, məsələn library-nin boot zamanı qeydə aldığı event listener
            və ya hər request-in gözlədiyi paylaşılan promise, sənin context-ində yox, yarandığı context-də işləyir. Log
            sətri səhv id göstərirsə, bir dəfə başladılıb təkrar işlədilən işi axtar.
          </Trap>
          <Trap title="nestjs-cls">
            Community paketi <Code>nestjs-cls</Code> bu pattern-i bükür: middleware-i quran module və store-u oxumaq üçün
            inject olunan <Code>ClsService</Code>. Altında, burada olduğu kimi, AsyncLocalStorage durur.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real NestJS 12 ilə 127.0.0.1-də işləyir və özünü <Code>fetch</Code> ilə çağırır. İki promise gate
            rolunu oynayır ki, a1 həmişə əvvəl başlasın və sonda bitsin; real request-lər şəbəkənin çatdırdığı istənilən
            ardıcıllıqla üst-üstə düşür, id-lər isə eyni cür ayrı qalır. Quiz-lər import-ları və <Code>opts</Code>-u
            buraxır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.ts"
            question="Bu dəyişikliyi approve edərdinmi? Üç request-dən sonra neçə constructor işləyib?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. ReqLog hər request üçün yenidən qurulur, Orders onu inject edir, ona görə Orders da request-scoped olur və o da yenidən qurulur: hər request-ə iki constructor. AsyncLocalStorage oxuyan singleton logger id-ni bunların heç biri olmadan alır."
          />
          <Quiz
            filename="predict.ts"
            question="log-a hər çağırış nə çap edir, hansı ardıcıllıqla?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Sonuncu sətir əvvəl və istənilən context-dən kənarda işləyir: tire. Promise callback-i və timer als.run içində yaradılıb, ona görə r1-i özləri ilə aparırlar, əvvəl microtask."
          />
          <Quiz
            filename="predict.ts"
            question="a request-i əvvəl başlayır və gözləyir; o gözləyərkən b işləyir. Hər request nə qaytarır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Ctx hər iki request-in paylaşdığı singleton-dur. a gözləyərkən b id-nin üzərinə yazdı, ona görə a b-nin id-sini qaytarır. AsyncLocalStorage-in qarşısını aldığı səhv budur: store hər request-in öz zənciri ilə gedir."
          />
        </div>
      </Section>
    </Article>
  )
}
