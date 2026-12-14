import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Where data lives". Technical terms (userData, app folder, package, update, settings, temp,
 * documents, Program Files, app.asar, admin…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Paketlənməyib',
    caption:
      'Qovluqdan işə salınanda tətbiq paketlənməyib. Aşağıdakı hər şey burada işləyir, məhz buna görə yollarla bağlı bug-lar yalnız istifadəçilərin maşınında üzə çıxır.',
  },
  {
    title: 'İki qovluq',
    caption:
      '__dirname kodun olduğu yerdir. userData Electron-un hər tətbiqə istifadəçinin profilində verdiyi qovluqdur. Dev-də oxşar görünürlər; quraşdırılanda isə tamam fərqli yerlərdir.',
  },
  {
    title: 'Kodun yanında saxlanıb',
    caption:
      'settings.json-u kodun yanına yazmaq dev-də işləyir, çünki öz qovluğun yazıla biləndir. AI-ın yazdığı settings modulu çox vaxt məhz bunu edir.',
  },
  {
    title: 'Quraşdırılanda uğursuz olur',
    caption:
      'Quraşdırılmış tətbiqlər Program Files-da və ya read-only app.asar arxivində yaşayır. Eyni yazma uğursuz olur, burada EPERM ilə. Admin olmayan istifadəçilər heç vaxt saxlaya bilmir.',
  },
  {
    title: 'userData yazıla biləndir',
    caption:
      'userData istifadəçinin öz profilindədir (Windows-da AppData, macOS-da Application Support, Linux-da ~/.config). Lazımdırsa onu yarat və ora saxla.',
  },
  {
    title: 'Update kodu əvəz edir',
    caption:
      'Updater-lər bütün app folder-i yeni versiya ilə dəyişir. Kodun yanında saxlanan hər şey update-dən sonra yoxa çıxır.',
  },
  {
    title: 'userData sağ qalır',
    caption:
      'userData-dakı settings toxunulmaz qalır: update yalnız kodu əvəz edir. İstifadəçinin seçdiyi light theme hələ də oradadır.',
  },
  {
    title: 'Kod burada, data orada',
    caption:
      'App folder-ə read-only kimi bax. Settings və database-lər userData-ya, istifadəçinin yaratdığı fayllar documents-ə, müvəqqəti fayllar temp-ə gedir.',
  },
]

export const legend = ['gedən yazma', 'yerində duran kod', 'yazılıb / saxlanıb', 'rədd olunub və ya yoxdur', 'boş']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Quraşdırılmış tətbiqin <Term>iki evi</Term> var. Kod installer-in sahib olduğu qovluqdadır: Windows-da Program
          Files, macOS-da <Code>/Applications</Code>, çox vaxt read-only <Code>app.asar</Code> arxivinə yığılır və hər
          update-də bütöv əvəz olunur. İstifadəçinin data-sı <Code>app.getPath('userData')</Code>-dadır, yəni onun öz
          profilində yalnız onun və tətbiqinin toxunduğu qovluqda. Dev-də hər ikisi sənin qovluqlarındır, ona görə onları
          qarışdıran kod ilk real quraşdırmaya qədər işləyir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="__dirname">
            kodun olduğu yer. Oradan oxu (bundle olunmuş HTML, ikonlar); heç vaxt ora yazma.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="userData">
            saxlamaq istədiyin settings, database və cache-lər. Electron öz Local Storage və cookie-lərini də burada
            saxlayır. Update-lərdən sağ çıxır; yalnız istifadəçi uninstall edib bunu seçsə silinir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="documents, downloads">
            istifadəçinin yaratdığı və özünün tapmağı gözlədiyi fayllar. Yolu özün seçmək əvəzinə save dialog ilə soruş.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="temp">
            yalnız müvəqqəti fayllar. Sistem və ya təmizləmə aləti onları istənilən an silə bilər.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            '__dirname, process.execPath və ya process.resourcesPath yanına heç vaxt yazma. App folder-ə read-only kimi bax.',
            "Settings və app data-nı app.getPath('userData') altında saxla, alt qovluqları isə əvvəlcə mkdirSync(dir, { recursive: true }) ilə yarat.",
            'Yazma xətalarını udma. Səssizcə uğursuz olan save “settings-im daim sıfırlanır” bug report-larına çevrilir.',
            'İstifadəçi sənədlərini userData-dan kənarda saxla: istifadəçinin seçdiyi yerə və ya documents-ə qoy.',
            'Release-dən əvvəl quraşdırılmış build-i yalnız npm start ilə yox, adi (admin olmayan) istifadəçi kimi test et.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Admin kimi işləyir">
            Developer maşınında çox vaxt administrator olursan, ona görə hətta quraşdırılmış tətbiq də Program Files-a
            yaza bilir. İstifadəçilərinin çoxu kimi, standart istifadəçi kimi test et.
          </Trap>
          <Trap title="Ad qovluğu müəyyən edir">
            userData tətbiqin adı ilə adlanır (package.json-dakı <Code>productName</Code> və ya <Code>name</Code>).
            Tətbiqin adını dəyiş, növbəti versiya yeni, boş qovluğa baxır: hamının settings-i itmiş kimi görünür. Köçür,
            ya da yolu <Code>ready</Code>-dən əvvəl <Code>app.setPath</Code> ilə açıq təyin et.
          </Trap>
          <Trap title="Log-lar və session data">
            <Code>app.getPath('logs')</Code> və <Code>sessionData</Code> default olaraq userData altında yaşayır (quiz 3),
            ona görə oradakı böyük cache və ya log eyni qovluğu böyüdür. Yenidən qura bildiyini təmizlə.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real Electron 39 tətbiqidir, amma paketlənməyib. Read-only install folder-i read-only fayl ilə
            modelləşdirir (Windows-da yazma EPERM ilə uğursuz olur; real Program Files qovluğu EPERM və ya EACCES verir),
            update-i isə həmin qovluğu silib yenidən yaratmaqla. <Code>&lt;app&gt;</Code> və{' '}
            <Code>&lt;userData&gt;</Code> real yolların yerinə durur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? Settings tətbiqin yanında yaşayır, uğursuz save isə default-ları saxlayır ki, tətbiq heç vaxt çökməsin. İstifadəçi light seçib restart edir. Hansı theme yüklənir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Quraşdırılanda yazma uğursuz olur, boş catch bunu gizlədir və istifadəçinin seçimi hər restart-da itir. userData-ya saxla və heç olmasa uğursuz save-i log et."
          />
          <Quiz
            filename="predict.js"
            question="Tətbiq draft-ı userData daxilindəki drafts qovluğuna saxlayır. İki cəhd nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="userData var, amma drafts hələ yoxdur, writeFileSync isə heç vaxt qovluq yaratmır: ENOENT. Qovluğu recursive: true ilə mkdirSync ilə yarat; artıq varsa, heç nə etmir."
          />
          <Quiz
            filename="predict.js"
            question="sessionData və logs-u heç vaxt təyin etməsən, onlar hara gedir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="sessionData (cookie-lər, Local Storage, cache-lər) default olaraq userData-nın özüdür, Windows-da logs isə onun içindəki logs qovluğudur. Tətbiqinin və Electron-un saxladığı hər şey istifadəçinin profilində bir qovluqda toplanır."
          />
        </div>
      </Section>
    </Article>
  )
}
