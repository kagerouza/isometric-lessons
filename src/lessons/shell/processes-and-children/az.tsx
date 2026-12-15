import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Processes and children". Technical terms (process, child, parent, subshell, fork, pipeline,
 * pipe, job, signal, SIGPIPE, script…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Shell-in bir process-dir',
    caption:
      'Script bir bash process-ində işləyir. $BASHPID onun process id-sidir. Nümunə onu me-də saxlayır ki, hər dəfə dəyişən rəqəmləri çap etmək əvəzinə id-ləri müqayisə edə bilsin.',
  },
  {
    title: '( ) child başladır',
    caption:
      'Mötərizələr əmrlərini subshell-də işlədir: bash özünün surətini fork edir. İçəridə $BASHPID yeni id-dir. $$ isə yenə parent-in id-sini deyir, çünki $$ script başlayanda sabitlənir.',
  },
  {
    title: 'Surət child ilə ölür',
    caption:
      'n=2 subshell-də işləyir və onun surətini dəyişir. Subshell çıxanda o surət yox olur. Parent-də hələ də n=1 var.',
  },
  {
    title: 'Pipeline bir neçə process-dir',
    caption:
      'yes | head hər ikisini pipe ilə birləşdirib eyni anda başladır. yes sonsuza qədər y çap edərdi. head üç sətir oxuyur, çap edir və çıxır, pipeline da onsuz da bitir.',
  },
  {
    title: 'Yazan öldürüldü',
    caption:
      'head çıxanda pipe-ın oxuyanı qalmadı. yes-in növbəti yazması SIGPIPE signal-ını aldı və bu onu öldürdü: 141 status-u 128 + 13-dür, 13-cü signal. head isə normal, 0 ilə çıxdı.',
  },
  {
    title: '& gözləmir',
    caption:
      'Sondakı & subshell-i background job kimi başladır və dərhal davam edir. Job hələ yatarkən parent öz sətrini çap edir.',
  },
  {
    title: 'wait job-lar bitənə qədər gözləyir',
    caption:
      'Arqumentsiz wait hər background job bitənə qədər bloklayır. Job job done çap edir, sonra parent davam edir. wait-i buraxan script job-ları bitməmiş çıxa bilər.',
  },
  {
    title: 'wait $! job-un status-unu qaytarır',
    caption:
      '$! sonuncu background job-un id-sidir. wait $! həmin bir job-u gözləyir və onun exit status-unu, burada 7-ni qaytarır. id-siz adi wait isə job-lar nə etsə də 0 qaytarır.',
  },
]

export const legend = ['diqqətdəki process', 'sakit duran process və ya dəyər', 'istənildiyi kimi bitib', 'öldürülüb və ya process-i ilə itən dəyişiklik', 'çıxıb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Shell bir process-dir və işlətdiyi demək olar ki, hər şey başqa process-dir: onun <Term>child</Term>-ı.
          Proqram işlətmək üçün bash özünün surətini <Term>fork</Term> edir, surət isə özünü proqramla əvəz edir. Bəzi
          sintaksis heç bir proqram işlətmədən də fork edir: <Code>( … )</Code>, <Code>$( … )</Code>, pipeline-ın hər
          hissəsi və <Code>&amp;</Code> ilə bitən hər şey. Hər child-ın öz yaddaşı, öz dəyişənləri və öz qovluğu var.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Subshell-lər">
            <Code>( … )</Code> və <Code>$( … )</Code> fork olunmuş surətdə işləyir. İçəridəki dəyişikliklər o çıxanda yox
            olur. <Code>$BASHPID</Code> real id-ni göstərir; <Code>$$</Code> həmişə script-inkini.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Pipeline-lar birlikdə işləyir">
            hər hissə pipe-larla birləşərək eyni anda başlayır. Oxuyan çıxanda yazanı <Code>SIGPIPE</Code> öldürür
            (status 141).
          </KeyItem>
          <KeyItem swatch="bg-micro" name="& və wait">
            <Code>&amp;</Code> job başladır və davam edir; <Code>$!</Code> onun id-sidir. <Code>wait $!</Code> onu
            gözləyir və status-unu qaytarır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Adi wait fail-ləri unudur">
            id-siz <Code>wait</Code> bütün job-ları gözləyir, amma həmişə 0 qaytarır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            '( … )-ni qəsdən işlət ki, cd və ya dəyişən dəyişikliyi kənara sızmasın. Dəyişiklik qalmalıdırsa { …; } işlət.',
            'Paralel job-lar üçün hər $!-i saxla və hər id-ni ayrıca gözlə, hər status-u yoxla.',
            'Script bitməzdən əvvəl başlatdığın background job-ları həmişə gözlə (və ya kill et).',
            'Pipeline-ı qəsdən yarımçıq kəsəndə (yes | head, cmd | head -1) 141 status-unu real error kimi qəbul etmə; pipefail ilə o görünəcək.',
            'Process id-lərini çap etmə, müqayisə et: onlar hər işə salmada və hər maşında dəyişir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Subshell-də $$">
            <Code>$$</Code> script başlayanda sabitlənir, ona görə <Code>( … )</Code> və ya pipeline içində yenə parent-i
            göstərir. Paralel subshell-lərin içində <Code>$$</Code>-dan qurulan lock faylları və temp adları hamısı
            toqquşur. <Code>$BASHPID</Code> və ya <Code>mktemp</Code> işlət.
          </Trap>
          <Trap title="Fork-lar vaxt aparır">
            Hər sətir üçün <Code>$(echo …)</Code>, <Code>| cut</Code> və ya <Code>| grep</Code> işlədən dövr minlərlə
            process fork edir. Bash-in öz expansion-ları (<Code>{'${var#prefix}'}</Code>, <Code>[[ … ]]</Code>) eyni işi
            fork-suz görür və yüz dəfə sürətli ola bilər.
          </Trap>
          <Trap title="Job control terminallar üçündür">
            <Code>fg</Code>, <Code>bg</Code> və Ctrl+Z interaktiv shell-lərə aiddir. Script-də <Code>&amp;</Code>,{' '}
            <Code>$!</Code>, <Code>wait</Code> və <Code>kill</Code> işlət.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Hər script real Linux-da (GitHub Actions-da Ubuntu) <Code>w</Code> adlı təzə, boş qovluqda bash ilə işləyir.
            Process id-ləri hər dəfə dəyişir, ona görə nümunə onları çap etmək əvəzinə müqayisə edir. Job 0.1 s yatır ki,
            parent-in növbəti sətrindən sonra bitdiyi aydın olsun.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu build script-ini approve edərdinmi? web build-i fail olur. Script bunu görürmü?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. id-siz wait job-lar necə bitsə də 0 qaytarır, ona görə fail olan web build-i göndərilir. Hər id-ni saxla (build web & web=$!) və wait $web, wait $api-ni bir-bir yoxla."
          />
          <Quiz
            filename="predict.sh"
            question="cd mötərizənin içində olur. Shell sonra haradadır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Subshell öz qovluğunu dəyişdi və sub çap etdi, sonra çıxdı. Parent heç yerə getmədi, ona görə hələ w-dədir. Bu, bir neçə əmri başqa qovluqda işlətməyin geniş yayılmış, qəsdən istifadə olunan yoludur."
          />
          <Quiz
            filename="predict.sh"
            question="Üç hissəli pipeline. PIPESTATUS-da nə var?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="PIPESTATUS hər hissənin status-unu sırayla saxlayır, $? isə yalnız sonuncunu, 3-ü göstərərdi. Onu növbəti sətirdə, başqa əmr əvəz etməzdən əvvəl oxumaq lazımdır."
          />
        </div>
      </Section>
    </Article>
  )
}
