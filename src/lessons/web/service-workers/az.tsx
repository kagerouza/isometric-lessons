import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Service Workers". Technical terms (service worker, register, install, activate, controller,
 * fetch event, respondWith, waitUntil, cache, scope, origin, proxy…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İlk ziyarət control olunmur',
    caption:
      'İlk ziyarətdə bu origin üçün hələ heç bir service worker yoxdur, ona görə səhifə birbaşa şəbəkədən yükləndi. navigator.serviceWorker.controller null-dur.',
  },
  {
    title: 'register() sw.js-i gətirir',
    caption:
      'register /sw.js-i yükləyir və onu səhifədən ayrı, öz thread-ində işə salır. Onun ilk vəziyyəti installing-dir və install handler-i indi işləyir.',
  },
  {
    title: 'install cache-i doldurur',
    caption:
      'Install handler-i /note üçün response-u v1 cache-inə qoyur. waitUntil həmin promise settle olana qədər worker-i installing-də saxlayır; reject olsaydı, install uğursuz olardı.',
  },
  {
    title: 'installed',
    caption:
      'Install uğurlu oldu. Heç bir səhifəni köhnə worker control etmir, ona görə gözləməyə ehtiyac yoxdur və worker dərhal irəli keçir. Köhnəsi işləsəydi, burada gözləyərdi.',
  },
  {
    title: 'activating',
    caption: 'Sonra activate işləyir: köhnə cache-ləri silmək üçün yer. Bu handler isə əvəzində clients.claim() çağırır.',
  },
  {
    title: 'clients.claim() səhifəni götürür',
    caption:
      'Adətən səhifə yükləndiyi controller-i saxlayır: heç biri, növbəti reload-a qədər. claim() yeni worker-ə açıq səhifələri indi götürməyə imkan verir və hər biri controllerchange atır.',
  },
  {
    title: 'controlled: true',
    caption:
      'Worker hələ activating-də olsa da, səhifənin artıq controller-i var. Bundan sonra səhifənin etdiyi hər fetch əvvəlcə worker-dən keçir.',
  },
  {
    title: 'activated',
    caption: 'Activate handler-inin promise-i settle olur və worker son vəziyyətinə çatır. Yeni versiya onu əvəz edənə qədər fetch event-lərini emal edəcək.',
  },
  {
    title: '/hello şəbəkəyə heç vaxt çatmır',
    caption:
      'fetch("/hello") worker-də fetch event-ə çevrilir. respondWith worker-in özünün yaratdığı Response-u qaytarır. Server-də /hello yoxdur və ondan heç soruşulmur.',
  },
  {
    title: 'Səhifə sw-dən 200 alır',
    caption: 'Səhifə üçün bu adi response kimidir: status 200, body "from sw". Heç nə ona şəbəkənin ötürüldüyünü demir.',
  },
  {
    title: '/note cache-dən gəlir',
    caption:
      'Digər path-lər üçün worker əvvəlcə caches.match-ı yoxlayır. /note install zamanı saxlanmışdı, ona görə cache-dəki kopya qaytarılır. Səhifə offline belə işləyir.',
  },
  {
    title: '/nope server-ə ötürülür',
    caption:
      'Cache-də entry yoxdur, ona görə worker fetch-i özü çağırır və real şəbəkə response-unu ötürür: server-dən 404. Service worker istənilən şeyi cavablaya, dəyişə və ya ötürə bilər.',
  },
  {
    title: 'Brauzerdə yaşayan proxy',
    caption:
      'Register, install, activate, sonra control: bundan sonra worker öz scope-undakı hər request üçün səhifə ilə şəbəkə arasında dayanır, hətta səhifə bağlanıb yenidən açılanda da.',
  },
]

export const legend = ['cari vəziyyət / request', 'worker və onun cache-i', 'hazırdır / cavablandı', 'tapılmadı', 'səhifə, server, hələ yox']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Service worker</Term> brauzerin bir origin və path scope-u üçün, hər hansı səhifədən kənarda, öz
          thread-ində işlətdiyi script-dir. O, səhifəni <Term>control</Term> etməyə başlayanda həmin səhifənin etdiyi hər
          request əvvəlcə worker-də <Code>fetch</Code> event-inə çevrilir. Worker onu özü cavablaya, <Term>cache</Term>-dən
          cavablaya və ya şəbəkəyə ötürə bilər. Bu, brauzerə quraşdırdığın proxy-dir və səhifə bağlanandan sonra da
          növbəti ziyarətlər üçün işləməyə davam edir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Lifecycle">
            installing → installed → activating → activated. <Code>install</Code> hazırlayır (cache-ləri doldurur),{' '}
            <Code>activate</Code> təmizləyir (köhnə cache-ləri silir). Uğursuz install yeni worker-i atır.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Control">
            səhifə yükləndiyi controller-i saxlayır. İlk ziyarətdə heç biri yoxdur; o, reload-da, worker isə{' '}
            <Code>clients.claim()</Code> çağırsa, dərhal alır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="fetch">
            <Code>event.respondWith(promise)</Code> response-u öz üzərinə götürür. Onsuz request elə şəbəkəyə gedir ki,
            sanki worker yoxdur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Service worker-lərə secure context lazımdır: HTTPS və ya development zamanı http://localhost.',
            'Yeni versiya köhnəsinin yanında install olur və heç bir səhifə köhnəni istifadə etməyənə qədər gözləyir, əgər self.skipWaiting() çağırmırsa.',
            'respondWith fetch event-inin dispatch-i zamanı çağırılmalıdır. Microtask-lar hələ sayılır; timer və ya şəbəkə await-i yox.',
            'waitUntil promise settle olana qədər worker-i canlı və cari vəziyyətində saxlayır.',
            'Worker-in DOM-u və localStorage-i yoxdur. O, səhifələrlə postMessage ilə danışır, data-nı isə Cache API və ya IndexedDB-də saxlayır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Register olunmaq control etmək deyil">
            İlk <Code>register()</Code>-dən sonra, hətta <Code>navigator.serviceWorker.ready</Code> resolve olanda belə,
            səhifə control olunmur. Onun öz fetch-ləri reload-a və ya <Code>clients.claim()</Code>-ə qədər worker-dən
            yan keçir.
          </Trap>
          <Trap title="İlişib qalan yeni versiya">
            Deploy yeni <Code>sw.js</Code> göndərir, amma istifadəçilər köhnəsini saxlayır: hansısa tab hələ köhnəni
            istifadə etdikcə yeni worker waiting-də oturur. Bütün tab-ları bağlamaq və ya <Code>skipWaiting()</Code> onun
            activate olmasına imkan verir.
          </Trap>
          <Trap title="Cache key-lərinə query string daxildir">
            <Code>caches.match('/a?v=2')</Code> <Code>/a</Code>-nı tapmır. <Code>{'{ ignoreSearch: true }'}</Code> ötür
            və ya request edəcəyin dəqiq URL-ləri saxla.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            Səhifə headless Edge-də təzə profil ilə işləyir və yalnız <Code>/</Code> və <Code>/sw.js</Code>-i tanıyan
            local server tərəfindən verilir; worker cavablamasa, istənilən digər path 404-dür. Log-ların sırası hər dəfə
            eyni idi.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="Worker hər fetch-i cavablayır. ready resolve olandan sonra səhifə control olunurmu və fetch('/x') nə qaytarır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="ready worker active olanda resolve olur, amma bu səhifə heç bir worker olmamışdan əvvəl yükləndi və heç kim clients.claim() çağırmadı. Səhifə control olunmamış qalır, ona görə fetch('/x') birbaşa server-ə gedir, orada isə /x yoxdur."
          />
          <Quiz
            filename="predict.html"
            question="Worker /now üçün respondWith-i dərhal, /late üçün isə timer-dən sonra çağırır. Səhifə nə alır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Timer işləyəndə fetch event-inin dispatch-i artıq bitib və brauzer request-i şəbəkəyə göndərib. Gecikmiş respondWith worker-in içində xəta atır və /late server-in 404-ü olur."
          />
          <Quiz
            filename="predict.html"
            question="/a-nı cache et, sonra /a?v=2-ni ignoreSearch ilə və onsuz axtar."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Cache axtarışı query string daxil olmaqla bütün URL-i müqayisə edir, ona görə ciddi uyğunluq undefined-dir. ignoreSearch query-ni müqayisədən çıxarır və A response-unu tapır."
          />
        </div>
      </Section>
    </Article>
  )
}
