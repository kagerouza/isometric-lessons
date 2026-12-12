import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Graceful shutdown". Technical terms (signal, SIGTERM, server, request,
 * connection, socket, keep-alive, timer, listener, callback, exit code, load balancer…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'SIGTERM üçün listener',
    caption:
      'Orchestrator-lar (Docker, Kubernetes, systemd) process-i SIGTERM göndərərək dayandırır, grace period-dan sonra hələ də dirisə, SIGKILL göndərir. SIGTERM listener-i Node-un default davranışını, yəni yerindəcə ölməyi əvəz edir.',
  },
  {
    title: 'Server dinləyir',
    caption: 'Dinləyən socket yeni bağlantıları qəbul edir. Database açıqdır. Shutdown məhz bu vəziyyəti, ardıcıllıqla, geri açmalıdır.',
  },
  {
    title: 'Yavaş request gəlir',
    caption: 'Client qoşulur və handler başlayır. Bu request davam edir: indi söndürsən, cavab yarıda kəsilər.',
  },
  {
    title: 'Ona 500 ms lazımdır',
    caption: 'Handler timer qurub qayıdır. Bağlantı res.end()-i gözləyərək açıq qalır.',
  },
  {
    title: 'SIGTERM gəlir',
    caption:
      'Production-da signal kənardan gəlir. Burada process.emit eyni listener-i çağırır, çünki Windows-da process.kill(pid, "SIGTERM") onu işlətmədən process-i dərhal bitirir.',
  },
  {
    title: 'server.close(): qəbulu dayandır',
    caption:
      'close() dinləyən socket-i dərhal bağlayır, ona görə yeni bağlantı daxil ola bilmir. Açıq bağlantılara toxunulmur. Onun callback-i sonuncusu bitənə qədər gözləyir.',
  },
  {
    title: 'Process-i saxlamayan son tarix',
    caption:
      'Bağlantı heç vaxt bitməsə, close() heç vaxt callback çağırmaz. Bu timer 5 s-dən sonra exit(1)-i məcbur edir. unref() o deməkdir ki, timer tək başına Node-u diri saxlamır, ona görə təmiz çıxışı gecikdirə bilməz.',
  },
  {
    title: 'Yeni bağlantılar geri qayıdır',
    caption:
      'İkinci request qoşulmağa çalışır. Artıq heç nə dinləmir, ona görə OS onu rədd edir: ECONNREFUSED. Load balancer onu başqa instance-a göndərərdi.',
  },
  {
    title: 'Davam edən request bitir',
    caption: '500 ms-lik timer işə düşür və cavab tam gedir. Shutdown onu atmaq əvəzinə gözlədi.',
  },
  {
    title: 'Son bağlantı getdi',
    caption: 'Client keep-alive olmayan bağlantı işlədib, ona görə socket cavabdan sonra bağlanır. Bağlantı qalmayıb: close()-un callback-i işləyir.',
  },
  {
    title: 'Database-i bağla',
    caption: 'Yalnız indi, ona ehtiyacı ola biləcək request qalmayanda, database bağlanır. Onu əvvəl bağlasaydın, hələ işləyən request uğursuz olardı.',
  },
  {
    title: 'process.exit(0)',
    caption: 'Hər şey buraxılıb, ona görə 0 ilə çıx. 5 s-lik timer heç vaxt işə düşmür; unref() ilə o, onsuz da process-i diri saxlamazdı.',
  },
  {
    title: "'exit' listener-i",
    caption: 'Node 0 code ilə exit emit edib dayanır. Ümumi vaxt təxminən 0.6 s-dir: 500 ms-lik request üstəgəl signal-dan əvvəlki 100 ms.',
  },
]

export const legend = ['indi işləyir', 'dinləyir / gözləyir', 'bitib', 'OS-dən signal', 'rədd edilib', 'boş / bağlı']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Server bir neçə şeyi açıq saxlayır: dinləyən socket, yarı xidmət olunmuş request-ləri olan client bağlantıları,
          database pool-u. Graceful söndürmək onları <Term>ehtiyacın tərs sırası ilə</Term> buraxmaq deməkdir: yeni iş
          qəbul etməyi dayandır, içəridə olan işin bitməsinə imkan ver, sonra həmin işin istifadə etdiyini bağla, sonra
          çıx. SIGTERM bunu etmək üçün nəzakətli xahişdir; çox gecikdikdə arxasınca gələn SIGKILL isə tutula bilməz.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="server.close()">
            dinləyən socket-i dərhal bağlayır və hər açıq bağlantı bitəndən sonra callback çağırır. Hələ məşğul olan
            bağlantıları bitirmir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Davam edən request">
            cavabı hələ göndərilməmiş bağlantı. Ümumiyyətlə gözləməyin səbəbi odur.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Resurslar">
            database pool-ları, queue-lar, fayl handle-ları. Onları server-dən sonra bağla ki, heç bir request hələ də
            onlardan istifadə etməsin.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Çıxış">
            hər şey buraxılandan sonra <Code>process.exit(0)</Code>, təmiz yol ilişib qalsa, <Code>exit(1)</Code>-i
            məcbur edən <Code>.unref()</Code> olunmuş timer.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            "process.on('SIGTERM')-i (Ctrl+C üçün SIGINT-i də) başlanğıcda bir dəfə qeydiyyata al. Listener dərhal ölmək default-unu əvəz edir.",
            'Əvvəl qəbulu dayandır: server.close(). Health check-lər də uğursuz olmağa başlamalıdır ki, load balancer trafik göndərməyi dayandırsın.',
            "Davam edən request-ləri gözlə, amma əbədi yox: orchestrator-un grace period-undan qısa hard-exit timer qur (Kubernetes: default 30 s).",
            'Database-ləri, queue-ları və digər client-ləri yalnız server boşalandan sonra bağla.',
            'Shutdown-u idempotent et: ikinci signal ardıcıllığı ikinci dəfə işlətməməlidir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Keep-alive socket-ləri close()-u açıq saxlayır">
            Node 19-dan bəri default HTTP agent bağlantıları keep-alive saxlayır. <Code>server.close()</Code> həmin anda boş
            olan bağlantıları bağlayır, amma o vaxt məşğul olub sonra boşalan socket açıq qalır və callback heç vaxt işə
            düşmür. Davam edən request-lər bitəndən sonra <Code>server.closeIdleConnections()</Code> çağır, söndürmə zamanı{' '}
            <Code>Connection: close</Code> göndər və ya son addım kimi <Code>server.closeAllConnections()</Code> istifadə et.
          </Trap>
          <Trap title="Hard-exit timer-ə .unref() lazımdır">
            <Code>.unref()</Code> olmadan 5 s-lik timer özü açıq handle-dır: qalan hər şey bağlansa belə, loop-un
            boşalmasını gözləyən process o işə düşənə qədər oturacaq. Onunla timer yalnız process-i başqa nəsə tutursa
            işə düşür.
          </Trap>
          <Trap title="Windows-da SIGTERM">
            Windows-da əsl SIGTERM yoxdur. <Code>process.kill(pid, 'SIGTERM')</Code> hədəfi dərhal bitirir və heç bir
            listener işləmir; console-da Ctrl+C isə <Code>SIGINT</Code> qaldırır. Bu dərs listener-i elə buna görə{' '}
            <Code>process.emit('SIGTERM')</Code> ilə çağırır. Linux-da <Code>kill -TERM</Code> onu işə salır.
          </Trap>
          <Trap title="npm start signal-ı uda bilər">
            Container-də PID 1 <Code>npm</Code> və ya shell script olanda signal Node-a yox, ona gedir. Container command-ında{' '}
            <Code>node server.js</Code>-i birbaşa işlət və ya <Code>tini</Code> kimi init istifadə et ki, listener-in
            SIGTERM-i həqiqətən alsın.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Bu dəfə default agent: close() callback çağırırmı?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Client default keep-alive agent-dən istifadə edir. close() işləyəndə request hələ xidmət olunur, ona görə onun socket-i boş deyil və açıq qalır. Cavabdan sonra boşalır, amma close() öz yeganə yoxlamasını artıq edib, ona görə callback heç vaxt işə düşmür və process-i yalnız hard-exit timer bitirir."
          />
          <Quiz
            question="İki signal, shutdown-a iki çağırış: nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Birinci close() server-i dayandırır. İkincisi onu artıq bağlı tapır və callback-inə ERR_SERVER_NOT_RUNNING ötürür. Guard flag (if (closing) return) əsl shutdown-un iki dəfə işləməsinin qarşısını alır."
          />
          <Quiz
            question="unref olunmuş son tarix: bu process nə vaxt çıxır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Loop-u diri saxlayan yeganə şey 100 ms-lik timer-dir. O işə düşəndə və heç nə qalmayanda Node dərhal 0 ilə çıxır; unref olunmuş 1 s-lik timer gözlənilən iş sayılmır, ona görə 'forced exit' heç vaxt çap olunmur."
          />
        </div>
      </Section>
    </Article>
  )
}
