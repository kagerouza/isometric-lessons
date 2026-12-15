import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Signals and cleanup". Technical terms (signal, process, trap, handler, exit code, lock,
 * kernel, default action…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Lock tutan worker',
    caption:
      'İlk worker & ilə arxa planda işləyir. Lock faylı yaradır və dövr edir. Onu dayandıran hər şey lock-u da silməlidir, yoxsa növbəti işə salınma onun hələ məşğul olduğunu düşünəcək.',
  },
  {
    title: 'kill SIGTERM göndərir',
    caption:
      'Seçimsiz kill SIGTERM, yəni 15 nömrəli signal göndərir: dayanmaq üçün nəzakətli xahiş. Kernel onu çatdırır; sonra nə olacağı process-in nə qurduğundan asılıdır.',
  },
  {
    title: 'Trap yoxdur: default action',
    caption:
      'Bu worker TERM haqqında eşitmək istəməyib, ona görə default action işləyir: process dərhal bitir. Exit 143 128 + 15-dir. Lock-u heç kim silmədi.',
  },
  {
    title: 'Trap-li worker',
    caption:
      'work trap … TERM qurur: TERM gələndə bash-in işlətdiyi handler. İçində worker lock-unu silir və özü 143 ilə çıxır ki, çağıranlar yenə "TERM ilə öldürülüb" görsün.',
  },
  {
    title: 'TERM handler-i işə salır',
    caption:
      'Eyni kill, eyni signal. Bu dəfə bash cari sleep 0.1-i bitirir, sonra trap-i işlədir: mesajını çap edir və lock-u silir.',
  },
  {
    title: 'Təmizləndi, exit code eyni',
    caption:
      'Worker 143 ilə çıxır və lock yoxdur. Graceful shutdown budur: signal xahişdir, necə bitəcəyinə isə process özü qərar verir.',
  },
  {
    title: 'kill -9 SIGKILL göndərir',
    caption:
      'kill -9 SIGKILL göndərir. Process onu trap edə, ignore edə və ya gecikdirə bilməz: kernel process-in heç bir kodunu işlətmədən onu silir.',
  },
  {
    title: 'Təmizlik yox, exit 137',
    caption:
      'Trap heç işləmədi, ona görə lock qaldı. Exit 137 128 + 9-dur. kill -9-u yalnız TERM-ə şans verdikdən sonra işlət və ondan sonra təmizlik etməyi gözlə.',
  },
  {
    title: '128 + signal nömrəsi',
    caption:
      'kill -l adları nömrələrə çevirir. Process signal-dan öləndə shell 128 + onun nömrəsini bildirir: Ctrl+C (INT, 2) üçün 130, TERM üçün 143, KILL üçün 137.',
  },
]

export const legend = ['diqqətdəki əmr və ya signal', 'işləyir, sakitdir', 'handle olunub, təmizlənib', 'öldürülüb, qalıb', 'qurulmayıb, heç işləməyib']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Signal</Term> kernel-in process-ə çatdırdığı kiçik nömrəli mesajdır. Əksər signal-larda nə olacağını
          process seçə bilər: handler işlətmək (bash-də <Code>trap</Code>), ignore etmək və ya{' '}
          <Term>default action</Term>-ın işləməsinə icazə vermək; TERM, INT və HUP üçün bu, process-i dərhal bitirmək
          deməkdir. İki signal tutula bilməz: KILL və STOP. Process signal-dan öləndə shell onun exit code-unu 128 +
          signal nömrəsi kimi bildirir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="TERM xahişdir">
            <Code>kill pid</Code> SIGTERM (15) göndərir. Orchestrator-lar, <Code>docker stop</Code> və systemd onu
            əvvəlcə göndərir və bir müddət gözləyir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Trap sənin təmizliyindir">
            <Code>trap '…' TERM</Code> (və ya <Code>EXIT</Code>) script bitməzdən əvvəl kod işlədir: lock-ları və temp
            faylları sil, child-ları dayandır, cari işi bitir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="KILL kodunu keçir">
            <Code>kill -9</Code> SIGKILL göndərir. Heç bir handler işləmir, heç nə flush olunmur, lock-lar qalır.
            Gözləmə müddəti bitəndə gələn budur.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="128 + n">
            exit 130 Ctrl+C-dir (INT, 2), 143 TERM, 137 isə KILL, çox vaxt out-of-memory killer-dən. 128-dən böyük exit
            code-u "signal-dan ölüb" kimi oxu.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Process-i əvvəlcə adi kill (TERM) ilə dayandır, ona bir neçə saniyə ver, yalnız sonra kill -9.',
            'Təmizliyi hər budaqda təkrarlamaq yerinə trap … EXIT-ə qoy: o, script normal bitəndə və set -e ilə fail olanda da işləyir.',
            'TERM trap-inin içində 143 ilə çıx (və ya özünü eyni signal ilə öldür) ki, çağıran necə bitdiyini yenə görsün.',
            'Exit 137-dən sonra qalan lock və ya temp faylı gözlənilən say: lock-a güvənmək yerinə köhnə olub-olmadığını yoxla (içindəki pid hələ sağdır?).',
            'Container-lərdə PID 1 olan process default action almır: handler qurmayan proqram orada TERM-i ignore edir. Entrypoint-də exec işlət və TERM-i handle et, ya da tini altında işlət.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="bash foreground əmri gözləyir">
            Trap yalnız cari əmr bitəndən sonra işləyir. <Code>sleep 600</Code>-də ilişmiş script TERM-i on dəqiqə gec
            handle edir. Uzun gözləmələri arxa planda işlət və onları <Code>wait</Code> ilə gözlə: trap olunmuş signal
            gələn kimi <Code>wait</Code> qayıdır.
          </Trap>
          <Trap title="Node və Windows">
            Linux-da Node <Code>process.on('SIGTERM')</Code> handler-lərini bash trap-i kimi işlədir; bax{' '}
            <LessonLink course="node" slug="graceful-shutdown">graceful shutdown</LessonLink>. Windows-da SIGTERM yoxdur:
            process sadəcə bitir, bu nümunələr də ona görə Linux-da işləyir.
          </Trap>
          <Trap title="137 çox vaxt yaddaşdır">
            Heç kim kill işlətmədən 137 ilə çıxan container adətən kernel-in out-of-memory killer-i tərəfindən
            dayandırılıb. Shutdown kodunda bug axtarmazdan əvvəl <Code>dmesg</Code>-ə və ya orchestrator-un OOMKilled
            flag-ına bax.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Hər script real Linux-da (GitHub Actions-da Ubuntu) təzə, boş qovluqda bash ilə işləyir. Arxa plandakı job
            öləndə bash adətən job-un pid-i ilə <Code>Terminated</Code> kimi bildiriş çap edir;{' '}
            <Code>{'{ wait $pid; } 2>/dev/null'}</Code> onu gizlədir ki, output hər dəfə eyni olsun.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu CI job-unu approve edərdinmi? Runner vaxtı keçən job-ları kill -9 ilə dayandırır. Qovluqda nə qalır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Trap yalnız TERM-i handle edir, kill -9 isə ona heç vaxt çatmayan KILL göndərir. temp.db qalır. CI-dan əvvəlcə gözləmə müddəti ilə TERM göndərməsini istə və növbəti işə salınmanı qalıqlara hazır et."
          />
          <Quiz
            filename="predict.sh"
            question="İki arxa plan job-u, iki signal. wait hansı exit code-ları bildirir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="HUP 1 nömrəli signal-dır, KILL isə 9; sleep-in handler-i yoxdur, ona görə hər ikisi onu bitirir və shell 128 + nömrəni bildirir: 129 və 137."
          />
          <Quiz
            filename="predict.sh"
            question="Subshell TERM-i yox, EXIT-i trap edir. TERM alanda nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="bash onu fatal signal bitirəndə də EXIT trap-ini işlədir, sonra signal-dan ölür, ona görə parent yenə 143 görür. Təmizlik üçün adi yer trap … EXIT olmasının səbəbi budur. kill -9 üçün yenə işləməyəcək."
          />
        </div>
      </Section>
    </Article>
  )
}
