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
 * Azerbaijani copy for "Restarting without dropping requests". Technical terms (rolling deploy, load balancer,
 * instance, pool, round robin, health check, readiness, SIGTERM, SIGKILL, drain, keep-alive, grace period…) stay in
 * English.
 */

export const steps: StepCopy = [
  {
    title: 'İki instance',
    caption: 'Eyni server-in iki nüsxəsi, a və b. Hər biri /ready-yə öz status-u ilə cavab verir, ikisi də 200 ilə başlayır.',
  },
  {
    title: 'Round robin',
    caption:
      'Load balancer hər request-i pool-dakı növbəti instance-a göndərir. Instance-ın getdiyini yalnız health check-dən öyrənir.',
  },
  {
    title: 'Yolda olan request',
    caption:
      'Yavaş request a-ya düşür və hələ emal olunur. Əsl traffic-də həmişə belələri var: upload-lar, report-lar, yavaş query.',
  },
  {
    title: 'SIGTERM',
    caption:
      'Rolling deploy əvvəlcə a-nı dayandırır. Linux-da orchestrator SIGTERM göndərir; burada eyni handler-i process.emit işlədir, çünki Windows-da Node bunu heç vaxt etmir.',
  },
  {
    title: 'Dərhal dayan',
    caption:
      'Adi handler server-i bağlayır və hər connection-u kəsir. Yavaş request yarımçıq ölür, a isə yenilərini qəbul etməyi dayandırır.',
  },
  {
    title: 'Pool-da hələ a var',
    caption:
      'Load balancer-ə heç kim deməyib. Daha dörd request gəlir və round robin hər ikincisini bağlı port-a göndərir: connection refused.',
  },
  {
    title: 'Üç request itdi',
    caption:
      'İkisi xidmət aldı, üçü düşdü, bir adi restart-dan. İstifadəçilər hər deploy-da 502 görür, on instance bir-bir restart olanda isə bu on dəfə olur.',
  },
  {
    title: 'Əvvəlcə readiness-i uğursuz et',
    caption:
      'Düzəldilmiş handler “hazır deyiləm” deməklə başlayır: /ready 503 qaytarır. Server ona artıq göndərilən hər şeyə xidmət etməyə davam edir.',
  },
  {
    title: 'Balancer-i gözlə',
    caption:
      'Sonra load balancer-in health check-i 503-ü görənə qədər gözləyir. Sample-da bu bir tick-dir; production-da check interval-ı vur failure threshold.',
  },
  {
    title: 'Sonra drain',
    caption:
      'Yalnız indi close() çağırır. Bu yeni connection-ları dayandırır və yolda olan request-in bitməsini gözləyir. Növbəti dörd request hamısı b-yə gedir.',
  },
  {
    title: 'Heç nə düşmədi',
    caption:
      'Beşi xidmət aldı, heç biri düşmədi. Restart client-lər üçün görünməzdir: sıra readiness, gözləmə, sonra close-dur, hər hansı addımı atlamaq request itirir.',
  },
]

export const legend = [
  'yolda olan request və ya shutdown addımı',
  'işləyən instance, pool',
  'xidmət edildi / təhlükəsiz sıra',
  'düşən request / köhnəlmiş pool',
  'dayanmış və ya drain olunmuş',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Rolling deploy instance-ları bir-bir restart edir və iki tərəf instance-ın nə vaxt dayandığına razılaşmalıdır:
          instance-ın özü və onun qarşısındakı load balancer. Load balancer bunu yalnız bir neçə saniyədən bir işləyən
          health check-dən öyrənir. Ona görə instance <Term>əvvəlcə elan etməli, sonra getməlidir</Term>: readiness-i
          uğursuz et, load balancer fərq edənə qədər xidmət etməyə davam et, sonra connection qəbulunu dayandır və artıq
          içəridə olan request-lərin bitməsinə imkan ver. Əvvəlcə bağlasan, aradakı boşluqda göndərilən hər request bağlı
          port-a dəyir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="1. Readiness-i uğursuz et">
            SIGTERM gələndə <Code>/ready</Code> 503 qaytarsın. Server hələ də hər şeyi qəbul edir və xidmət edir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="2. Gözlə">
            load balancer onu görəcək qədər: check interval × failure threshold, üstəgəl ehtiyat. Bir çox quraşdırma bu
            gözləməni <Code>preStop</Code> hook-da edir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="3. Drain">
            <Code>server.close()</Code> yeni connection-ları dayandırır və yolda olan request-lər bitəndə callback
            çağırır. Node 19-dan bəri boş keep-alive connection-ları da bağlayır.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="4. Çıx">
            database pool-larını bağla və çıx, hamısı orchestrator-un grace period-u bitib SIGKILL gəlməzdən əvvəl.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'SIGTERM-də heç vaxt əvvəlcə close() çağırma. Readiness-i uğursuz et, load balancer-i gözlə, sonra bağla.',
            'Gözləməni ən azı health check interval-ı vur failure threshold qədər et.',
            'Grace period-u gözləmə üstəgəl ən yavaş request-dən çox qoy; yoxsa SIGKILL onları kəsir (quiz 3).',
            'Hər deploy üçün düşən request-ləri (load balancer-də 502-ləri) say. Sıfır olmalıdır.',
            'Məşğul keep-alive connection-lar close()-u gözlədir: drain zamanı cavablarda Connection: close göndər.',
            'Timer ilə də çıx ki, bir ilişmiş request köhnə versiyanı əbədi saxlamasın.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="“Graceful” kifayət deyil">
            <Code>server.close()</Code> artıq içəridə olan request-ləri gözləyir, amma hər yeni connection-u dərhal rədd
            edir. Load balancer hələ də instance-a yönləndirirsə, həmin request-lər uğursuz olur (quiz 1).
          </Trap>
          <Trap title="Keep-alive connection-lar">
            Node 19-dan əvvəl <Code>close()</Code> boş keep-alive connection-ları da, çox vaxt timeout-a qədər, gözləyirdi;
            köhnə versiyalarda <Code>server.closeIdleConnections()</Code> çağır. Məşğul connection-da göndərməyə davam
            edən client onu istənilən versiyada açıq saxlayır, sən <Code>Connection: close</Code> ilə cavab verənə qədər.
          </Trap>
          <Trap title="Siqnal haradan gəlir">
            Container-də SIGTERM PID 1-ə gedir. O, shell script və ya <Code>npm start</Code>-dırsa, siqnal Node-a heç
            çatmaya bilər. Node-u birbaşa başlat və ya tini kimi init istifadə et.
          </Trap>
          <Trap title="Console nəyi göstərir">
            Hər iki instance və hər request əsldir, bir process-də 127.0.0.1-də. Load balancer <Code>send()</Code> (round
            robin) və <Code>healthTick()</Code>-dir, health check-in saxta saatda bir işləməsi. SIGTERM{' '}
            <Code>process.emit</Code> ilə çatdırılır, çünki Windows-da Node SIGTERM handler-ini heç vaxt işlətmir;
            Linux-da onu orchestrator göndərir. Shutdown handler-in özü Node kursunda{' '}
            <LessonLink course="node" slug="graceful-shutdown">
              Graceful shutdown
            </LessonLink>{' '}
            dərsindədir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.mjs"
            question="Bu pull request-i approve edərdinmi? SIGTERM-də server-i bağlayır ki, yolda olan request-lər bitsin. Load balancer-in növbəti health check-i 5 saniyə sonradır. a-ya yönləndirilən növbəti request nə alır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. close() yolda olan request-lərin bitməsinə imkan verir, amma yeni connection-ları dərhal rədd edir, load balancer isə 5 saniyəyə qədər a-nın payını göndərməyə davam edir. Əvvəlcə readiness-i uğursuz et və bağlamazdan əvvəl check-i gözlə."
          />
          <Quiz
            filename="predict.mjs"
            question="close() keep-alive connection-da request emal olunarkən çağırılır. Sətirlər hansı sırayla çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="close() dərhal qayıdır, handler bitir və cavabını göndərir, yalnız həmin connection boş qalanda Node 20 onu bağlayır və callback çağırır. Drain budur: heç bir request kəsilmir və yeni heç nə girmir."
          />
          <Quiz
            filename="predict.js"
            question="Grace period 30 saniyədir. Handler load balancer üçün 10 saniyə gözləyir və o fərq edənə qədər request-lər gəlməyə davam edir. Hansı request-lər bitir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="9-cu saniyədə gəlib 25 saniyə çəkən request 34-cü saniyədə bitərdi, 30-cu saniyədəki SIGKILL-dən sonra. Grace period gözləməni üstəgəl ən yavaş request-i örtməlidir, ya da uzun request-lərin öz qısa timeout-u olmalıdır."
          />
        </div>
      </Section>
    </Article>
  )
}
