import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Path traversal and command injection". Technical terms (path, request, endpoint, shell,
 * argument, array, symlink, prefix, middleware…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Download qovluğu',
    caption:
      'Upload-lar files/ qovluğundadır. Bir qovluq yuxarıda key.txt durur: server-ə lazımdır, amma heç vaxt verilməməlidir. Download endpoint-i fayl adını request-dən götürür.',
  },
  {
    title: 'Adi download',
    caption:
      'download() adı qovluğa birləşdirir: files/ + a.txt. Ad bir sadə hissədir, ona görə path lazım olan yerə baxır və report geri gəlir.',
  },
  {
    title: '.. çölə çıxır',
    caption:
      '../key.txt adının öz hissəsi var: .. üst qovluq deməkdir. path.join() path-i qurarkən onu tətbiq edir, beləcə files/ ləğv olunur və path qovluqdan çıxır.',
  },
  {
    title: 'Key verilir',
    caption:
      'readFileSync() path nə deyirsə onu açır. Server key.txt-ni oxuyub geri göndərir. %2e%2e kimi encode olunmuş formalar da ad decode olunandan sonra işləyir.',
  },
  {
    title: 'Resolve et, sonra yoxla',
    caption:
      'downloadSafe() əvvəlcə adı bütün .. tətbiq olunmuş bir absolute path-ə resolve edir. Sonra nəticəni yoxlayır: o qovluq və separator ilə başlamalıdır.',
  },
  {
    title: 'Çöldədirsə, rədd',
    caption:
      '../key.txt üçün resolve olunmuş path üst qovluğun key.txt-sidir. O files/ ilə başlamır, ona görə oxuma heç baş vermir. Son path-i yoxlamaq ..-nın hər yazılışını tutur.',
  },
  {
    title: 'Command line-da ad',
    caption:
      'İndi ad shell əmrinə gedir. execSync() bütün string-i shell-ə verir, o da onu öz hissələrinə bölür. && onlardan biridir: bu uğurlu olsa, növbətini işlət.',
  },
  {
    title: 'İki əmr işlədi',
    caption:
      'node a.txt çap edir, sonra shell echo INJECTED işlədir. Burada o yalnız bir söz çap edir; eyni boşluq server istifadəçisinin işlədə bildiyi hər şeyi işlədir.',
  },
  {
    title: 'Args array, shell yoxdur',
    caption:
      'execFileSync() proqramı birbaşa başladır və array-in hər elementini bir argument kimi ötürür. Adı heç nə bölmür, ona görə && onun içində sadəcə iki simvoldur.',
  },
  {
    title: 'Şərh et, sonra yoxla',
    caption:
      'Hər iki deşik eyni səhvdir: input mətni hissələrə bölən bir şeyə çatdı. Son path-i resolve etdikdən sonra yoxla, argument-ləri isə array kimi ötür.',
  },
]

export const legend = [
  'input, gəldiyi kimi',
  'developer-in yazdığı path və ya əmr',
  'sadə ad / nəzərdə tutulduğu kimi işlədilib',
  'path-i dəyişən və ya işə düşən input / sızıb',
  '.. ilə ləğv olunub / toxunulmayıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Fayl path-i və shell əmri sadə string-ə oxşayır, amma nəsə onları işlətməzdən əvvəl hissələrə bölür. Fayl
          sistemi <Code>/</Code>-ni separator, <Code>..</Code>-nı isə “yuxarı qalx” kimi oxuyur; shell boşluqları,{' '}
          <Code>&amp;&amp;</Code>, <Code>;</Code>, <Code>|</Code> və dırnaqları oxuyur. Mətnin bir hissəsini request
          verirsə, bu hissələri də verə bilər: <Term>path traversal</Term> nəzərdə tutduğun qovluqdan çıxır,{' '}
          <Term>command injection</Term> isə heç yazmadığın əmri əlavə edir. Fikir{' '}
          <LessonLink course="sec" slug="sql-injection">SQL injection</LessonLink> ilə eynidir, parser fərqlidir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Birləşdirilib və etibar olunub">
            <Code>path.join(root, name)</Code> addakı hər <Code>..</Code>-nı tətbiq edir,{' '}
            <Code>{'execSync(`… ${name}`)'}</Code> isə shell-ə adı əmrlərə bölməyə imkan verir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Resolve olunub və yoxlanıb">
            <Code>path.resolve(root, name)</Code> son absolute path-i verir; onu yalnız{' '}
            <Code>root + path.sep</Code> ilə başlayırsa qəbul et. Xam input-u yox, decode və resolve-dan sonrakını
            yoxla.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Ümumiyyətlə shell yoxdur">
            array ilə <Code>execFile</Code> / <Code>spawn</Code> proqramı birbaşa başladır; hər element içində hansı
            simvollar olursa olsun, bir argument-dir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Client-in verdiyi adı heç vaxt olduğu kimi path kimi işlətmə. Daha yaxşısı: faylları özünün yaratdığı id-lər altında saxla və id-yə görə tap.',
            'Ad path-ə çevrilməlidirsə, onu resolve et, sonra qovluq və separator ilə başladığını yoxla.',
            'Sonda işlətdiyin dəyəri yoxla: decodeURIComponent-dən, resolve-dan, istənilən normallaşdırmadan sonra.',
            'Proqramları execFile və ya spawn və argument array-i ilə işlət. İçində input olan exec, execSync və shell: true-dan qaç.',
            'Argument yenə də option ola bilər: --output=x kimi ad proqrama flag kimi çatır. Proqram dəstəkləyirsə, istifadəçi dəyərlərindən əvvəl -- qoy.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Absolute adlar">
            <Code>path.resolve(root, '/etc/passwd')</Code> root-u tamamilə nəzərə almır, Windows-da{' '}
            <Code>C:\x</Code> kimi ad da. Prefix yoxlaması hər ikisini tutur; yalnız <Code>..</Code> axtarmaq tutmur.
          </Trap>
          <Trap title="Symlink-lər">
            Qovluğun içindəki symlink çölə yönələ bilər, prefix yoxlaması isə yalnız link-in path-ini görür.
            İstifadəçilər link yarada bilirsə, <Code>fs.realpathSync</Code> nəticələrini müqayisə et.
          </Trap>
          <Trap title="Static fayl middleware-i">
            <Code>express.static</Code> və oxşarları path-ləri artıq resolve edib qovluqda saxlayır. Deşik onun
            yanındakı əllə yazılmış route-da yaranır: <Code>res.sendFile(req.query.file)</Code>.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node 20-də özünün yaradıb sildiyi temp qovluqda işləyir. Windows-da shell cmd.exe-dir; sh{' '}
            <Code>&amp;&amp;</Code>-ı eyni cür bölür. Inject olunan əmr yalnız bir söz çap edir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bunu approve edərdinmi? Download adı resolve edir və root ilə başladığını yoxlayır."
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. files-old/db.bak …/files-old/db.bak-a resolve olunur və bu string həqiqətən …/files ilə başlayır, çünki yoxlama qovluqları yox, simvolları müqayisə edir. Separator əlavə et: startsWith(root + path.sep)."
          />
          <Quiz
            filename="predict.js"
            question="Eyni absolute ad, join və resolve ilə. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="join() seqmentləri bir-birinə yapışdırır, ona görə əvvəldəki / sadəcə separator-dur. resolve() cd kimi işləyir: absolute seqment yenidən başlayır və root atılır. Resolve-a əsaslanan yoxlama bunu tutur; yoxlamadan resolve edən kod istənilən absolute path-i təhvil verir."
          />
          <Quiz
            filename="predict.js"
            question="Yoxlama ad decode olunmamışdan əvvəl .. axtarır. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="%2e%2e-də hərfi nöqtə yoxdur, ona görə yoxlama keçir; decode onu ..-ya çevirir və join() /srv-ə qalxır. Əvvəlcə decode et və son path-i yoxla, daha yaxşısı isə faylları id ilə tap."
          />
        </div>
      </Section>
    </Article>
  )
}
