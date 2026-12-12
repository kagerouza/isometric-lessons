import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Cluster and scaling". Technical terms (cluster, primary, worker, fork, port,
 * socket, IPC, round-robin, request, process, crash…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Primary başlayır',
    caption:
      'Faylın ilk işə düşməsi primary-dir. SCHED_RR o deməkdir ki, hər bağlantını primary qəbul edir və növbə ilə paylayır. Windows-dan başqa hər yerdə default budur, ona görə nümunə onu açıq təyin edir.',
  },
  {
    title: 'İki dəfə fork()',
    caption:
      'Hər fork eyni faylı əvvəldən işlədən yeni Node process-i başladır, primary-yə IPC kanalı ilə bağlı. Real app-lər hər nüvə üçün bir fork edir; 2 çıxışı sabit saxlayır.',
  },
  {
    title: 'listen() primary-dən keçir',
    caption:
      'Worker-də isPrimary false-dur, ona görə server qurur. Onun listen(8123)-ü heç nə bind etmir: primary-dən IPC ilə soruşur. Tək real socket-i primary açır və saxlayır.',
  },
  {
    title: 'İkisi də dinləyir: sorğulara başla',
    caption:
      'listening hər worker üçün bir dəfə gəlir. İkidə primary ardıcıl üç request göndərir. agent: false hər dəfə təzə bağlantı açır, ona görə hər biri başqa worker-ə düşə bilər.',
  },
  {
    title: 'Round-robin: worker 1',
    caption: 'Primary bağlantını qəbul edir və socket-i növbədəki worker-ə ötürür. Worker 1 cavab verir.',
  },
  {
    title: 'Növbəti: worker 2',
    caption: 'Eyni port, eyni kod, fərqli process. Hər worker-in öz yaddaşı var, ona görə dəyişəndə saxlanan hər şey worker-ə məxsusdur.',
  },
  {
    title: '/crash worker 1-ə düşür',
    caption: 'Növbə yenə worker 1-ə çatır. O cavabını göndərir, response flush olunan kimi process.exit(1) çağırır.',
  },
  {
    title: 'Worker 1 ölür',
    caption:
      'Primary code 1 ilə exit event-i alır. exitedAfterDisconnect false-dur, deməli bu crash idi. Port heç bağlanmadı: o primary-yə məxsusdur və worker 2 request qəbul etməyə davam edir.',
  },
  {
    title: 'Əvəzedici fork olunur',
    caption:
      'cluster.fork() worker 3-ü başladır: id-lər saymağa davam edir, heç vaxt təkrarlanmır. Bu boş yaddaşlı təzə process-dir. Pid-lər hər run-da dəyişir, ona görə nümunə id-ləri çap edir.',
  },
  {
    title: 'Worker 3 dinləyir',
    caption: 'Onun listen()-i eyni paylaşılan socket-ə qoşulur. Üçüncü listening event-i daha iki request başladır.',
  },
  {
    title: 'Worker 2 cavab verir',
    caption: 'İndi növbədə iki canlı worker var: 2 və 3. Worker 2 birincidir.',
  },
  {
    title: 'Worker 3 cavab verir',
    caption: 'Əvəzedici heç nə olmamış kimi eyni port-da trafikə xidmət edir. Client crash-i heç görmədi.',
  },
  {
    title: 'disconnect()',
    caption:
      'Primary hər worker-ə server-ini və IPC kanalını bağlamağı deyir. Onlar exitedAfterDisconnect ilə çıxır, ona görə exit handler erkən qayıdır: bu dəfə yenidən fork yoxdur.',
  },
  {
    title: 'Hamısı getdi',
    caption:
      'Worker qalmayanda primary socket-i bağlayır, çap edir və çıxır. Təxminən beş run-dan birində worker 2 birinci dinləməyə başladı, ona görə çıxışda 1 və 2 id-ləri yer dəyişir.',
  },
]

export const legend = ['primary işləyir', 'açılır / gözləyir', 'socket, məşğul worker', 'request çatdırılıb', 'boş', 'crash olub']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Bir Node process-i JavaScript üçün bir nüvə işlədir. <Term>cluster</Term> server-inin bir neçə nüsxəsini ayrı
          process-lər kimi işə salır. Birincisi <Term>primary</Term>-dir: özü request-lərə xidmət etmir, worker-ləri fork
          edir, dinləyən socket-ə sahibdir və onları izləyir. Hər <Term>worker</Term> eyni faylı işlədən tam Node
          process-idir, öz yaddaşı ilə, primary ilə IPC üzərindən danışır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Primary">
            <Code>cluster.isPrimary</Code> true-dur. Fork edir, port-u saxlayır, bağlantıları paylayır, crash-də yenidən
            fork edir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Paylaşılan port">
            tək OS socket-i. Worker-in <Code>listen()</Code>-i öz socket-ini bind etmək əvəzinə onu primary-dən istəyir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Worker-lər">
            eyni process-lər, <Code>worker.id</Code> ilə nömrələnir (1, 2, 3…). Pid-lər hər run-da dəyişir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            <>
              <Code>cluster.fork()</Code> faylını yeni process-də yenidən işlədir; orada <Code>isPrimary</Code>{' '}
              false-dur, ona görə eyni fayl worker budağına gedir.
            </>,
            <>
              <Code>SCHED_RR</Code> ilə (Windows-dan başqa default) bağlantıları primary qəbul edir və worker-lərə
              növbə ilə ötürür. <Code>SCHED_NONE</Code> ilə worker-lər paylaşılan handle-da özləri qəbul edir, qərarı OS
              verir.
            </>,
            'Worker-lər yaddaşda heç nə paylaşmır. Dəyişənlərdə saxlanan counter, cache və session-lar hər worker-də ayrıca olur; paylaşılan state-i database-ə və ya Redis-ə qoy.',
            <>
              Primary hər ölümü <Code>'exit'</Code>-də eşidir. Yenidən fork-u orada et, amma{' '}
              <Code>exitedAfterDisconnect</Code> qoyulmuş worker-ləri keç: onlardan dayanmaq istənib.
            </>,
            'Crash yalnız o worker-in davam edən request-lərini itirir. Port açıq qalır, çünki ona primary sahibdir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Başlanğıcda crash fork dövrünə çevrilir">
            Worker açılarkən ölürsə (pis config, port toqquşması), kor-koranə yenidən fork onu başladır, o yenə ölür və
            primary sonsuza qədər fırlanır. Son restart-ları say və gözlə və ya dayan, üçüncü quiz-də olduğu kimi 3-də
            kəs.
          </Trap>
          <Trap title="Hansı worker-in cavab verəcəyi zəmanətli deyil">
            Round-robin yalnız bir primary daxilində sıranı müəyyən edir. Bu nümunənin təxminən beş run-ından birində worker 2
            birinci dinləməyə başladı, ona görə ilk request-i o aldı və worker 1 yox, o crash oldu. Request-in konkret
            worker-ə çatacağını gözləyən kod yazma.
          </Trap>
          <Trap title="Hər nüvəyə bir worker tavandır, qayda yox">
            Real server-lər <Code>os.availableParallelism()</Code> qədər worker fork edir. Container-lər çox vaxt maşının
            göstərdiyindən az CPU alır, process manager və ya orchestrator isə artıq bir neçə nüsxə işlədə bilər. Bir
            process daxilində CPU işi üçün worker thread-lər process-lərdən yüngüldür.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Yuxarı səviyyədəki log neçə dəfə işləyir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Fayl bir dəfə primary kimi və hər fork olunan worker-in içində bir dəfə işləyir, cəmi üç dəfə. Hər worker process-in çıxa bilməsi üçün dərhal disconnect edir; iki worker sətri eynidir, ona görə sıraları görünmür."
          />
          <Quiz
            question="İki worker arxasında hit counter, dörd request: nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Hər worker-in hits-in öz nüsxəsi var. Round-robin 1-ci və 3-cü request-i bir worker-ə, 2-ci və 4-cünü o birinə göndərir, ona görə hər counter yalnız 2-yə çatır. Paylaşılan state process-lərdən kənarda yaşamalıdır."
          />
          <Quiz
            question="Başlanğıcda uğursuz olan worker: nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Hər əvəzedici eyni cür uğursuz olur. w.id < 3 limiti olmasa, bu sonsuza qədər fork edib ölərdi. Id-lər saymağa davam edir, ona görə limit worker 3-dən sonra dayandırır."
          />
        </div>
      </Section>
    </Article>
  )
}
