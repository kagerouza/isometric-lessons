import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Variables and the environment". Technical terms (shell, environment, process, child, parent,
 * export, source, subshell, pipe, script, CI…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bu shell-də dəyişən',
    caption:
      'NAME=ana shell dəyişəni yaradır. O, yalnız bu bir bash process-inin içində, öz yaddaşında yaşayır. Maşında başqa heç nə onu hələ görmür.',
  },
  {
    title: 'Child heç nə görmür',
    caption:
      'bash -c yeni process başladır. Child parent-in environment-inin surəti ilə başlayır, adi dəyişən isə orada yoxdur. Child boş NAME çap edir.',
  },
  {
    title: 'export onu aşağı ötürür',
    caption:
      'export NAME-i environment üçün işarələyir. Bundan sonra başladılan hər child öz surətində NAME=ana alır, ona görə eyni əmr indi ana çap edir.',
  },
  {
    title: 'Bir əmr üçün dəyişən',
    caption:
      'Əmrdən əvvəlki MODE=dev MODE-u yalnız həmin child-ın environment-inə qoyur. Child dev görür. Sənin shell-in ümumiyyətlə MODE dəyişəni almır.',
  },
  {
    title: 'Sonra yoxdur',
    caption: 'Parent-ə qayıdanda MODE boşdur. Bu, LANG=C sort və ya NODE_ENV=test node app.js kimi birdəfəlik ayarlar üçün rahatdır.',
  },
  {
    title: 'Child öz surətini dəyişir',
    caption:
      'Child NAME=ben təyin edib çap edir. Bu, child-ın öz yaddaşındakı surətini dəyişir. Onun parent-inin içinə əl uzatmağa heç bir yolu yoxdur.',
  },
  {
    title: 'Parent dəyərini saxlayır',
    caption:
      'Child çıxanda surəti də onunla gedir. Parent-də hələ də ana var. Environment bir istiqamətdə axır: aşağı, child başladığı anda.',
  },
  {
    title: 'Script işə salmaq child başladır',
    caption:
      'bash setup.sh script-i yeni process-də işlədir. İçində cd app və export TOKEN hər ikisi işləyir, amma yalnız həmin child üçün.',
  },
  {
    title: 'Geri heç nə gəlmir',
    caption:
      'Script bitdi və qovluğunu da, TOKEN-ini də özü ilə apardı. Sənin shell-in hələ w-dədir və TOKEN yoxdur. Yalnız export edən setup script-inin heç nə etmədiyi kimi görünməsinin səbəbi budur.',
  },
  {
    title: 'source onu burada işlədir',
    caption:
      'source (və ya .) faylı child olmadan, cari shell-in içinə oxuyur. Onun cd və export-u indi bu shell-i dəyişir: app-dəsən və TOKEN təyin olunub. .env və activate script-ləri belə işləyir.',
  },
]

export const legend = ['diqqətdəki sətir', 'sakit duran dəyişən', 'getməli olduğu yerə çatıb', 'yoxdur və ya yalnız surətdə dəyişib', 'təyin olunmayıb və ya yoxa çıxıb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Hər process-in öz <Term>environment</Term>-i var: onunla başladığı <Code>NAME=value</Code> sətirlərinin
          siyahısı. Bash proqram başladanda proqram export olunmuş dəyişənlərin <em>surətini</em> alır, və keçən yeganə
          şey budur. Heç nə yuxarı qayıtmır: child parent-inin dəyişənlərini, qovluğunu və ya başqa heç nəyini dəyişə
          bilməz.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Shell dəyişəni">
            <Code>NAME=ana</Code> yalnız bu bash process-inin içində yaşayır. Child-lar onu görmür.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Export olunmuş">
            <Code>export NAME</Code> onu environment-ə qoyur, ona görə sonra başladılan hər child surətini alır.{' '}
            <Code>MODE=dev cmd</Code> yalnız həmin bir əmr üçün export edir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Surət, bir istiqamətdə">
            child öz surətini dəyişə, istədiyi qədər <Code>cd</Code> və ya <Code>export</Code> edə bilər. Çıxanda
            bunların hamısı yox olur.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="source yerində işləyir">
            <Code>source file</Code> (və ya <Code>. file</Code>) sətirləri cari shell-də işlədir, ona görə onun{' '}
            <Code>cd</Code> və <Code>export</Code>-u qalır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Proqram yalnız export olunmuş dəyişənləri görür. Child dəyəri görmürsə, əvvəlcə export-u yoxla (env | grep NAME export olunanı göstərir).',
            'Script işə salmaq (bash x.sh, ./x.sh) child başladır: onun cd və export-u heç vaxt sənin shell-inə çatmır. Shell-ini dəyişmək üçün nəzərdə tutulan setup faylları üçün source işlət.',
            'Hər CI addımı və Makefile recipe-sindəki hər sətir adətən yeni shell-də işləyir. Dəyərləri əvvəlki addımdakı export ilə yox, fayllar və ya CI sisteminin öz mexanizmi ilə ötür.',
            'Mötərizələr və pipe-lar da subshell başladır: ( ) içində və ya | while dövründə təyin olunan dəyişənlər sonra yoxdur.',
            'Bir əmrə aid ayarlar üçün NAME=value cmd işlət; bu, shell-ini təmiz saxlayır.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Pipe-dan while dövrünə">
            <Code>cmd | while read …; do count=$((count+1)); done</Code> dövrü subshell-də işlədir, ona görə{' '}
            <Code>count</Code> sonra yenə 0-dır. Dövrü <Code>{'done < <(cmd)'}</Code> və ya fayl ilə qidalandır ki, sənin
            shell-ində işləsin.
          </Trap>
          <Trap title="Environment-dəki secret-lər görünür">
            Export olunmuş dəyişənləri hər child, o cümlədən sənin yazmadığın alətlər miras alır, Linux-da isə
            process-in environment-ini eyni istifadəçi <Code>/proc/&lt;pid&gt;/environ</Code>-dan oxuya bilər. Secret-i
            yalnız ona ehtiyacı olan proqrama ver və CI log-larında heç vaxt <Code>env</Code> çap etmə.
          </Trap>
          <Trap title="sudo təmiz environment ilə başlayır">
            <Code>sudo cmd</Code> default olaraq environment-in çoxunu sıfırlayır (<Code>env_reset</Code>), ona görə export
            etdiyin dəyişən əmr üçün yoxdur. <Code>sudo NAME=value cmd</Code> və ya <Code>sudo -E</Code>, sudo qaydaları
            icazə verirsə, onu saxlayır.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Hər script real Linux-da (GitHub Actions-da Ubuntu) <Code>w</Code> adlı təzə, boş qovluqda bash ilə işləyir.{' '}
            <Code>bash -c '…'</Code> ən sadə child process-dir: bir sətir işlədən yeni bash. Token uydurma dəyərdir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu CI dəyişikliyini approve edərdinmi? Əksər CI sistemlərində olduğu kimi, hər addım öz shell-ində işləyir. Test-lər nə görür?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. 1-ci addım faylı öz bash-inə source etdi, o da sonra çıxdı. 2-ci addım heç vaxt API_URL-u olmamış yeni process-dir. Faylı test-ləri işlədən addımın özündə source et və ya dəyişəni CI sisteminin env ayarlarında təyin et."
          />
          <Quiz
            filename="predict.sh"
            question="Bir dəyişiklik mötərizədə, biri fiqurlu mötərizədə. Hər birindən sonra X nədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="( ) əmrlərini subshell-də, yəni child process-də işlədir, ona görə X=2 yalnız child-ın surətini dəyişir. { } əmrləri cari shell-də qruplaşdırır, ona görə X=3 qalır."
          />
          <Quiz
            filename="predict.sh"
            question="Dövr üç dəfə işləyir. Son sətir nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Pipeline-ın hər hissəsi öz process-ində işləyir, ona görə while dövrü subshell-in içində saydı. Pipeline bitəndə count-un həmin surəti atıldı və parent-də hələ də 0 var."
          />
        </div>
      </Section>
    </Article>
  )
}
