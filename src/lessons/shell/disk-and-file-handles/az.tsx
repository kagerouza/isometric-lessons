import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Disk space and file handles". Technical terms (file descriptor, handle, inode, process, log,
 * truncate, socket, container, limit…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Process log-u açıq saxlayır',
    caption:
      'sleep işləyən tətbiqin yerini tutur: app.log-u file descriptor 3 kimi açır və açıq saxlayır. Sonra 1 MB əlavə olunur. Bir ad, bir açıq handle, diskdə 1 MB.',
  },
  {
    title: 'rm adı silir',
    caption:
      'rm adı silir və ls heç nə tapmır. rm-in edə biləcəyi budur: faylın data-sı yalnız heç adı qalmayanda və heç bir process onu açıq saxlamayanda azad olur. Process isə hələ saxlayır.',
  },
  {
    title: 'Açıqdır, amma silinib',
    caption:
      '/proc/<pid>/fd process-in açıq fayllarını göstərir. fd 3 hələ app.log-a aparır və (deleted) kimi işarələnib. lsof +L1 maşında belə faylların hamısını tapır.',
  },
  {
    title: 'Yer hələ də tutulub',
    caption:
      'Data hələ tam oradadır, 1000000 bayt. du adları toplayır, ona görə onu artıq saymır; df isə istifadə olunan blokları sayır, ona görə disk dolu qalır. du və df-in razılaşmamasının səbəbi budur.',
  },
  {
    title: 'Handle vasitəsilə boşalt',
    caption:
      'Faylı açıq descriptor vasitəsilə truncate etmək process-i dayandırmadan yeri azad edir. Server-də böyük log-u truncate etmək (: > app.log) onu silməkdən daha təhlükəsizdir.',
  },
  {
    title: 'Bağlamaq onu həmişəlik azad edir',
    caption:
      'Process çıxanda onun descriptor-ları bağlanır. İnode-un indi nə adı, nə handle-ı var və kernel onu buraxır. Tətbiqi restart etmək də eyni təsiri verir.',
  },
  {
    title: 'Açıq fayl limiti',
    caption:
      'Hər process məhdud sayda descriptor saxlaya bilər (ulimit -n). Burada 5-dir, 0, 1 və 2 isə stdin, stdout və stderr-dir. paste a və b-ni fd 3 və 4 kimi açır: qaydasındadır.',
  },
  {
    title: 'Too many open files',
    caption:
      'Üçüncü fayl üçün limitdən kənar fd 5 lazımdır, ona görə açma fail olur və paste 1 status-u ilə dayanır. Server-lər buna socket-lərlə çatır: hər connection da descriptor-dur.',
  },
]

export const legend = ['diqqətdəki ad, data və ya handle', 'sakit vəziyyətdə', 'azad olunub, icazə var, düzəliş', 'yer hələ tutulub, limitə çatılıb', 'yoxdur və ya bağlanıb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Nəsə ona istinad etdikcə faylın data-sı diskdə qalır: hansısa qovluqda <Term>ad</Term> və ya hansısa
          process-də açıq <Term>file descriptor</Term>. <Code>rm</Code> yalnız adı silir. Process-in saxladığı hər açıq
          fayl, socket və pipe bir descriptor-dur və hər process onlardan yalnız məhdud sayda saxlaya bilər.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Silinib, amma açıqdır">
            tətbiq hələ yazarkən sildiyin log böyüməyə və yerini tutmağa davam edir, tapa biləcəyin adı isə yoxdur. Yeri
            yalnız onu bağlamaq (tətbiqi restart etmək) və ya truncate etmək azad edir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="du və df fərqli şeyləri ölçür">
            <Code>du</Code> adları gəzir və ölçülərini toplayır; <Code>df</Code> fayl sistemindən neçə blokun istifadə
            olunduğunu soruşur. Silinib-açıq qalan və sparse fayllar onları razılaşdırmır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Onları tapmaq">
            <Code>/proc/&lt;pid&gt;/fd</Code> bir process-in descriptor-larını göstərir; <Code>lsof +L1</Code> adı
            qalmamış hər açıq faylı göstərir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Açıq fayl limiti">
            <Code>ulimit -n</Code> process başına descriptor-ları məhdudlaşdırır. Ondan sonra hər open, accept və ya
            connect Too many open files (EMFILE) ilə fail olur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'İşləyən process-in yazdığı log-dan yer azad etmək üçün onu silmə, truncate et (: > app.log və ya truncate -s 0).',
            'Log-ları copytruncate ilə rotate et, ya da rename-dən sonra tətbiqə fayllarını yenidən açmağı de (SIGHUP kimi signal ilə).',
            'df dolu deyir, du isə heç nə tapmırsa, başqa nəyisə silməzdən əvvəl lsof +L1 ilə silinib-açıq qalan faylları axtar.',
            'Açdığını bağla: descriptor sızması (heç vaxt bağlanmayan fayl və ya socket-lər) yük altında Too many open files ilə bitir.',
            'Server-lər üçün ulimit -n-i şüurlu qaldır (systemd-də LimitNOFILE, Docker-də ulimits) və açıq descriptor-ların sayını izlə.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Sparse fayllar">
            Fayl istifadə etdiyi bloklardan çox böyük ölçü göstərə bilər: <Code>truncate -s 1G</Code> yazılana qədər yer
            tutmayan 1 GB-lıq fayl yaradır. VM image-ləri və database-lər bunu işlədir; onları <Code>--sparse</Code>{' '}
            olmadan köçürmək diski doldura bilər.
          </Trap>
          <Trap title="Container-lər limiti bölüşür">
            Container-in açıq fayl limitini sənin shell-in yox, runtime təyin edir. Laptop-unda işləyən tətbiq
            production-da EMFILE-a çata bilər, çünki oradakı limit 1024-dür.
          </Trap>
          <Trap title="Windows">
            Windows adətən process-in açıq saxladığı faylı silməyə imkan vermir, ona görə bu problem yalnız Linux və
            macOS server-lərində üzə çıxır.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Hər script real Linux-da (GitHub Actions-da Ubuntu) təzə, boş qovluqda bash ilə işləyir. <Code>sleep</Code>{' '}
            log-u açıq saxlayan işləyən tətbiqin yerini tutur. df və du-nun cəmləri maşındakı hər şeylə birlikdə dəyişir,
            ona görə nümunə əvəzinə faylın öz ölçüsünü çap edir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Dolu diski düzəltmək üçün bu cron job-u approve edərdinmi? rm-dən sonra nə qədər yer hələ tutulub?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Tətbiq app.log-u hələ açıq saxlayır, ona görə adı silmək heç nə azad etmir, tətbiq isə heç kimin görmədiyi fayla yazmağa davam edir. Əvəzinə truncate et və ya copytruncate ilə rotate et."
          />
          <Quiz
            filename="predict.sh"
            question="Limit 6 descriptor-dur. Hansı paste uğurlu olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="0, 1 və 2 tutulub, 3, 4 və 5 qalır: üç fayl sığır. Dördüncüsünə limitdən kənar olan fd 6 lazımdır, ona görə o açma Too many open files ilə fail olur."
          />
          <Quiz
            filename="predict.sh"
            question="İndicə 1 GB-lıq fayl yaradıldı. Onun ölçüsü nədir və du neçə KB sayır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="truncate heç bir data yazmadan ölçünü təyin edir, ona görə fayl sparse-dir: 1 GB uzunluq və sıfır istifadə olunan blok. ls və stat ölçünü, du isə blokları göstərir."
          />
        </div>
      </Section>
    </Article>
  )
}
