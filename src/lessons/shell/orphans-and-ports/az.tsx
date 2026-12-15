import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Orphans and ports". Technical terms (process, parent, child, orphan, port, signal, trap,
 * listener, socket, pid…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Parent və onun child-ı',
    caption:
      'bash -c parent-dir, start script-i və ya dev alət kimi. node-u arxa planda başladır və onu gözləyir. node 40123 port-unu açır və saxlayır.',
  },
  {
    title: 'Server cavab verir',
    caption: 'up sleep-i təxmin etmək əvəzinə server cavab verənə qədər curl ilə yoxlayır. v1 çap edir: child xidmət edir.',
  },
  {
    title: 'Parent-i öldür',
    caption:
      'kill $parent bash-ə TERM göndərir və bash ölür. Signal-lar child-lara yox, bir process-ə gedir. node-a heç kim dayanmağı demədi.',
  },
  {
    title: 'Orphan xidmət etməyə davam edir',
    caption:
      'node parent-ini itirdi və PID 1 (və ya ən yaxın subreaper) tərəfindən övladlığa götürüldü. O, orphan-dır: hələ işləyir, port-u hələ tutur. Köhnə versiya cavab verir.',
  },
  {
    title: 'Address already in use',
    caption:
      'Yeni versiya başlayır və eyni port-u istəyir. Bir ünvanda yalnız bir process listen edə bilər, ona görə listen EADDRINUSE ilə fail olur və v2 heç vaxt xidmət etmir.',
  },
  {
    title: 'Port-u kimin tutduğunu tap',
    caption:
      'lsof -t -iTCP:40123 -sTCP:LISTEN orada listen edən pid-i çap edir, ps isə onun əmr sətrini göstərir: köhnə node serve.js v1. ss -ltnp də eynisini göstərir.',
  },
  {
    title: 'Orphan-ı dayandır',
    caption: 'lsof-un tapdığı pid-i kill et. Listener yoxdur və port növbəti başlatma üçün dərhal boşdur.',
  },
  {
    title: 'Arxasınca təmizləyən parent',
    caption:
      'Bu parent TERM-i trap edir və çıxmazdan əvvəl jobs -p ilə siyahılanan arxa plan job-larını öldürür. v3-ü başladır, o da xidmət edir.',
  },
  {
    title: 'Parent-i yenə öldür',
    caption: 'Əvvəlki kimi kill. Bu dəfə əvvəlcə trap işləyir: node-a TERM göndərir, sonra çıxır. Hər iki process bitir.',
  },
  {
    title: 'Port boşdur',
    caption:
      'curl cavab almır, deməli port boşdur və heç nə işləmir. Child başladan parent onları dayandırmalı, ya da onları bir yerdə öldürə biləcəyin qrupda işlətməlidir.',
  },
]

export const legend = ['diqqətdəki əmr', 'işləyir, port-u tutur', 'cavab verdi, təmiz dayandı', 'orphan qalıb və ya rədd olunub', 'yoxdur, boşdur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Hər process-in parent-i var, amma signal altındakı ağaca yox, bir process-ə gedir. Parent-i öldür, child-ları
          işləməyə davam edəcək: onlar PID 1 tərəfindən övladlığa götürülən <Term>orphan</Term>-lara çevrilir. Port-da
          listen edən child onu hələ də tutur, ona görə növbəti başlatma <Code>EADDRINUSE</Code>, yəni "address already
          in use" ilə fail olur, köhnə kod isə request-lərə cavab verməyə davam edir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Bir ünvana bir listener">
            127.0.0.1:40123-də eyni anda yalnız bir socket listen edə bilər. İkinci <Code>listen</Code> fail olur, nə
            gözləyir, nə də yeri ələ keçirir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Orphan-lar parent-dən çox yaşayır">
            <Code>npm run dev</Code>, shell wrapper və ya test runner ölüb server-ini geridə qoya bilər. Terminalda
            Ctrl+C başqadır: bütün foreground qrupuna signal göndərir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Tutanı tap">
            Linux-da <Code>lsof -iTCP:PORT -sTCP:LISTEN</Code> və ya <Code>ss -ltnp</Code>, macOS-da{' '}
            <Code>lsof -i :PORT</Code>, Windows-da <Code>netstat -ano</Code>. Sonra öldürməzdən əvvəl onun əmr sətrinə
            bax.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Parent-lər təmizləyir">
            child başladan parent onları dayandırmalıdır: <Code>$(jobs -p)</Code>-ni öldürən trap,{' '}
            <Code>kill -- -PGID</Code> ilə öldürülən process qrupu və ya ağaca sahib olan supervisor (systemd, Docker).
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Başlatma EADDRINUSE ilə fail olanda port-dakı process-i tap və nəyisə öldürməzdən əvvəl onun əmr sətrini oxu.',
            'lsof və ya ss-dən gələn pid ilə öldür, heç vaxt adla yox: pkill node maşındakı bütün digər Node proqramlarını da dayandırır.',
            'Server başladan wrapper script onu exec etməlidir (exec node server.js) ki, signal-lar birbaşa server-ə çatsın.',
            'Script arxa plan child-ları başlatmalıdırsa, TERM və EXIT-i trap et və orada kill $(jobs -p) işlət.',
            'Port-u sabit sleep ilə yox, limitli yoxlama ilə gözlə (curl, nc -z).',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="İşləyir, amma köhnə koddur">
            Ən pis orphan error yaratmır: restart edirsən, yeni server oxumadığın log-da səssizcə fail olur, köhnəsi isə
            xidmət etməyə davam edir. Dəyişiklik "görünmürsə", kimin listen etdiyini yoxla.
          </Trap>
          <Trap title="TIME_WAIT başqa şeydir">
            Server bağlanandan sonra köhnə connection-ları bir dəqiqəyə qədər <Code>TIME_WAIT</Code>-də qala bilər. Bu,
            yeni listener-i yalnız <Code>SO_REUSEADDR</Code> olmadan bloklayır, Node və əksər server-lər isə onu qurur.
            EADDRINUSE-un adi səbəbi <em>listen edən</em> process-dir.
          </Trap>
          <Trap title="Graceful shutdown child-dadır">
            Ağacı öldürmək işin yarısıdır: hər child yenə TERM-i handle etməli və request-lərini bitirməlidir. Bax{' '}
            <LessonLink course="shell" slug="signals">signal-lar</LessonLink> və Node-un{' '}
            <LessonLink course="node" slug="graceful-shutdown">graceful shutdown</LessonLink>-u.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Script real Linux-da (GitHub Actions-da Ubuntu) təzə, boş qovluqda bash ilə işləyir. Server-lər
            127.0.0.1-də bir neçə sətirlik Node-dur; script başlatdığı hər process-i dayandırır və hər dəfə dəyişən
            pid-lər yerinə əmr sətirlərini çap edir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu stop.sh-i approve edərdinmi? app.pid tətbiqin start script-inin pid-ini saxlayır. Bundan sonra worker hələ işləyir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. stop.sh yalnız start script-i öldürür; onun worker-i orphan olur və tutduğu hər şeyi tutaraq işləməyə davam edir. Process qrupunu öldür, start script-ə tətbiqi exec etdir, ya da orada TERM-i trap edib child-larını dayandır."
          />
          <Quiz
            filename="predict.sh"
            question="Eyni port-da üç başlatma, arada birincisi -9 ilə öldürülür. Hər biri nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Birincisi hələ listen edərkən ikinci başlatma fail olur. kill -9 birincini bitirir və kernel onunla birlikdə listen edən socket-ini də bağlayır, ona görə üçüncü başlatma port-u dərhal alır."
          />
          <Quiz
            filename="predict.sh"
            question="Job control açıqdır, script job-un bütün process qrupunu öldürür. İçəridəki sleep hələ sağdır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="set -m hər arxa plan job-unu öz process qrupuna qoyur, qrup id-si job-un pid-i olur. kill -- -PGID həmin qrupdakı hər process-ə signal göndərir: həm parent bash-ə, həm onun sleep-inə."
          />
        </div>
      </Section>
    </Article>
  )
}
