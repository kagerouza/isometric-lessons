import type { StepCopy } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  LessonLink,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Health checks that lie". Technical terms (health check, liveness, readiness, probe,
 * orchestrator, load balancer, instance, endpoint, restart, timeout, cache, pool, query…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Çata bilmədiyi database',
    caption:
      'Bu instance-da hələ köhnə database port-u var, ona görə hər query rədd olunur. Process-in özü qaydasındadır: başlayır, listen edir və cavab verir.',
  },
  {
    title: 'Heç nə soruşmayan check',
    caption:
      '/health heç nəyə baxmadan 200 qaytarır. O, process-in HTTP-yə cavab verdiyini sübut edir, bunu isə load balancer qoşulanda onsuz da bilirdi.',
  },
  {
    title: 'Check keçir',
    caption:
      'Probe /health-dən soruşur və 200 alır. Orchestrator-un bildiyinə görə bu instance sağlamdır və traffic-dən öz payını almalıdır.',
  },
  {
    title: 'Müştərilər 500 alır',
    caption:
      'Əsl request-ə database lazımdır və uğursuz olur. Health check və istifadəçilər iki fərqli servis görür: biri işləyir, digəri sınıqdır.',
  },
  {
    title: 'Liveness: işləyə bilirmi?',
    caption:
      '/live bir suala cavab verir: bu process ümumiyyətlə işləyirmi, yoxsa elə ilişib ki, yalnız restart kömək edər? Process-dən kənarda heç nəyi yoxlamır, ona görə 200 qalır.',
  },
  {
    title: 'Readiness: indi iş görə bilirmi?',
    caption:
      '/ready bu instance-ın indi əsl request-lərə xidmət edə bildiyini soruşur. Ucuz query işlədir, rədd alır və 503 cavab verir: dürüst “yox”.',
  },
  {
    title: 'Yazıldığı kimi: serve',
    caption:
      'Hər iki probe /health olanda orchestrator hər sifarişi uğursuz edən instance-a traffic göndərməyə davam edir. Heç bir alert işə düşmür, çünki hər check yaşıldır.',
  },
  {
    title: 'Düzəldilmiş: traffic yox',
    caption:
      'Liveness keçir, ona görə instance restart olunmur; readiness uğursuzdur, ona görə load balancer onu ötürür. Sağlam instance-lar traffic-i götürür, bu isə database cavab verəndə geri qayıdır.',
  },
  {
    title: 'Liveness-də database',
    caption:
      'Geniş yayılmış səhv liveness-i /ready-yə yönəldir. İndi database problemi restart deməkdir, amma restart database-i düzəldə bilməz: yeni process eyni rədd olunan port-u tapır.',
  },
  {
    title: 'Hər instance birdən',
    caption:
      'Bütün instance-lar eyni database-i paylaşır, ona görə hamısı liveness-dən birlikdə keçmir və hamısı restart olur. On saniyəlik database qırılması hər instance soyuq başlayarkən tam outage-ə çevrilir.',
  },
]

export const legend = [
  'yolda olan probe',
  'hələ soruşulmamış endpoint',
  'sağlam / düzgün qərar',
  'uğursuz / səhv qərar',
  'səhvin baş verdiyi yer',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Orchestrator hər instance-a iki sual verir və hər cavabla fərqli iş görür. <Term>Liveness</Term>: bu process
          elə sınıqdır ki, yalnız restart kömək edər? <Term>Readiness</Term>: indi əsl request-ə xidmət edə bilirmi?
          Uğursuz liveness probe process-i öldürür; uğursuz readiness probe isə onu yalnız yenidən keçənə qədər load
          balancer-dən çıxarır. Health check cavabı problemi düzəldən hərəkətə aparanda faydalıdır, ona görə iki suala
          fərqli şeyləri yoxlayan iki endpoint lazımdır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Yalan">
            heç nəyi yoxlamadan 200 qaytaran <Code>/health</Code> hər əsl request uğursuz olarkən “işləyir” deyir.
            Traffic gəlməyə davam edir və heç bir alert işə düşmür.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Liveness">
            yalnız process-i yoxlayır: event loop cavab verir, ölümcül vəziyyətə çatılmayıb. Database yox, başqa servis
            yox: restart onları düzəldə bilməz.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Readiness">
            bu instance-a işini görmək üçün lazım olanı yoxlayır: database pool-unda ucuz query, isti cache, bitmiş
            startup. Startup, shutdown və outage zamanı uğursuz olması normaldır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Orchestrator">
            Kubernetes hər iki probe-u timer ilə, timeout və failure threshold ilə işlədir və 200-dən 399-a qədər hər
            status-u keçid sayır. Load balancer-lərin readiness kimi işləyən öz health check-ləri var.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Liveness-i process-in içində saxla. Restart onu düzəltməzsə, liveness-ə aid deyil.',
            'Readiness bu instance-ın onsuz keçinə bilmədiyi dependency-ləri qısa timeout ilə yoxlasın.',
            'Optional və ya paylaşılan dependency üçün readiness-i uğursuz etmə; əvəzinə həmin feature-u zəiflət (quiz 1).',
            'Check-ləri ucuz saxla: count(*) yox, select 1. Instance, probe tezliyi və yoxlayanların sayına vur (quiz 2).',
            'Startup və shutdown zamanı readiness-i qəsdən uğursuz et ki, load balancer əvvəlcə göndərməyi dayandırsın.',
            'Yalnız probe nəticələrinə yox, istifadəçilərin gördüyünə (error rate, latency) görə alert qur.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Paylaşılan dependency-lər hər şeyi çıxarır">
            Hər instance eyni database-i və ya eyni üçüncü tərəf API-ni yoxlayırsa, hamısı birlikdə readiness-dən keçmir
            və load balancer-in heç nə göndərməyə yeri qalmır. O dependency-yə ehtiyacı olmayan səhifələr də düşür.
          </Trap>
          <Trap title="Cavabın cache olunması">
            Readiness nəticəsini cache etmək probe-ları ucuz və kor edir: database gedəndən sonra instance bütün cache
            müddəti “ready” deməyə davam edir (quiz 3). Check-i ucuz, cache-i qısa saxla, ya da heç saxlama.
          </Trap>
          <Trap title="Timeout-suz probe-lar">
            İlişmiş connection-u gözləyən check probe-u da ilişdirir. Dependency call-una probe-unkundan qısa öz timeout-unu
            ver (bax:{' '}
            <LessonLink course="conc" slug="timeouts">
              Timeouts
            </LessonLink>
            ).
          </Trap>
          <Trap title="Console nəyi göstərir">
            Server, request-lər və rədd olunan database connection-u əsldir: pg pool localhost-da port 1-ə yönəlib.{' '}
            <Code>decide()</Code> Kubernetes işlətmək əvəzinə orchestrator-un iki qaydasını modelləşdirir. Shutdown zamanı
            readiness{' '}
            <LessonLink course="ship" slug="rolling-restart">
              Restarting without dropping requests
            </LessonLink>{' '}
            dərsinin mövzusudur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu dəyişikliyi approve edərdinmi? /ready indi payment provider da daxil hər dependency-ni yoxlayır. Provider düşüb; database və cache qaydasındadır. Catalog səhifəsinə nə olur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Hər instance eyni provider-dən asılıdır, ona görə hamısı readiness-dən keçmir və load balancer-də instance qalmır. Browsing-ə payments heç lazım deyildi, amma o da düşür. Payments-i istifadə olunduğu yerdə yoxla və əvəzinə checkout-u əlçatmaz göstər."
          />
          <Quiz
            filename="predict.js"
            question="/ready orders cədvəlində count(*) işlədir. İyirmi instance hər 5 saniyədən bir üç load balancer node-u tərəfindən probe olunur. Dəqiqədə database-ə neçə count(*) query gəlir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="12 dövr × 20 instance × 3 yoxlayan dəqiqədə 720 tam sayma edir, yalnız health check-lərdən, və hər əlavə instance ilə artır. Readiness check təxminən select 1 qədər baha olmalıdır."
          />
          <Quiz
            filename="predict.js"
            question="Probe-lar ucuz olsun deyə /ready cavabını 30 saniyə cache edir. Database 5-ci saniyədə düşür. /ready nə cavab verir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="t = 0-dakı cavab cache-in vaxtı bitənə qədər təkrar istifadə olunur, ona görə instance database olmadan 25 saniyə traffic alır. Cache-siz ucuz check uzun cache olunmuş baha check-dən yaxşıdır."
          />
        </div>
      </Section>
    </Article>
  )
}
