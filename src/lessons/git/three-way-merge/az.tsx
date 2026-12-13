import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Three-way merge". Technical terms (merge, merge base, branch, commit, conflict, hunk, CI…) and
 * command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir fayl, bir commit',
    caption: 'a.cfg-də dörd ayar var, main-də "base" kimi commit olunub. İki nəfər onu iki branch-da dəyişmək üzrədir.',
  },
  {
    title: 'Ben port-u dəyişir',
    caption:
      'ben adlı branch-da Ben port=8080 yazır və commit edir. Plate-lər faylı Ben-in branch-ında olduğu kimi göstərir.',
  },
  {
    title: 'Ana log-u açır',
    caption:
      'main-də Ana başqa sətri, log=on dəyişir. İndi hər branch-ın digərinin görmədiyi commit-i var, main-in faylında isə hələ port=80 yazılıb.',
  },
  {
    title: 'Merge base-i tap',
    caption:
      'Git iki branch-ı bir-biri ilə müqayisə etmir. Onların son ortaq commit-ini, merge base-i tapır və hər tərəfin o vaxtdan nəyi dəyişdiyini soruşur.',
  },
  {
    title: 'Hər iki dəyişikliyi götür',
    caption:
      'Ben yalnız port-u, Ana yalnız log-u dəyişib, ona görə hər sətirdə ən çox bir dəyişiklik var və git onu götürür. Nəticədə ikisi də var, heç bir sual verilmədən.',
  },
  {
    title: 'İki parent-li commit',
    caption:
      'Merge commit hər iki ucuna işarə edir, ona görə hər iki iş xətti indi main-in tarixçəsinin hissəsidir. log --graph ayrılmanı və birləşməni çəkir.',
  },
  {
    title: 'Ben host=b yazır',
    caption:
      'Ben öz branch-ında işləməyə davam edir və host-u b edir. Onun branch-ı Ana-nın log=on-unu almayıb: main-ə merge etmək ben-i dəyişmədi.',
  },
  {
    title: 'Ana host=c yazır',
    caption: 'main-də Ana eyni sətri c edir. Eyni sətir, son ortaq commit-dən bəri iki fərqli dəyişiklik.',
  },
  {
    title: 'Conflict',
    caption:
      'Hər iki tərəf host-u base-dəki dəyərdən dəyişib. Git hansını istədiyini bilə bilməz, ona görə bacardığını merge edir, dayanır və seçimi faylda qoyur.',
  },
  {
    title: 'Faylda üç versiya',
    caption:
      'Ours (HEAD) c deyir, theirs (ben) b deyir, diff3 isə base-i əlavə edir: 13f91ba-dan a. Base yerini dəyişib: birinci merge Ben-in port commit-ini ortaq etdi.',
  },
  {
    title: 'Sən qərar verirsən',
    caption:
      'Ana faylı olması lazım olduğu kimi yazır, host=c saxlayır, sonra add və commit edir. Merge-i bitirən commit-dir.',
  },
  {
    title: 'Yenə iki parent',
    caption:
      'Yeni commit hər iki ucu parent kimi göstərir. Bu branch-lar növbəti dəfə görüşəndə base a61dd0d olacaq, ona görə host conflict-i bir daha qayıtmır.',
  },
]

export const legend = [
  'bu addımın commit-i / merge base',
  'sakit commit',
  'branch / bir tərəfin dəyişdiyi sətir',
  'conflict',
  'heç kimin dəyişmədiyi sətir',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Merge iki branch-ı bir-biri ilə müqayisə etmir. O, onların <Term>merge base</Term>-ini, hər iki tarixçənin
          paylaşdığı son commit-i tapır və hər tərəfin o vaxtdan nəyi dəyişdiyini hesablayır. Ona görə buna{' '}
          <Term>three-way merge</Term> deyilir: base, ours və theirs. Yalnız bir tərəfdə dəyişən sətir götürülür. Hər
          iki tərəfdə eyni cür dəyişən sətir bir dəfə götürülür. Hər iki tərəfdə fərqli dəyişən sətir isə{' '}
          <Term>conflict</Term>-dir, git dayanır və səndən soruşur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Base">
            <Code>git merge-base a b</Code> onu çap edir. Merge-dən sonra birləşdirilmiş uc hər iki tarixçənin hissəsi
            olur, ona görə növbəti merge-in daha yeni base-i olur və köhnə conflict-ləri bir daha görmür.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Bir tərəf dəyişib">
            sualsız, avtomatik götürülür. Git mətni sətir-sətir müqayisə edir; kodun nə demək olduğunu bilmir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Hər iki tərəf dəyişib">
            fayl conflict marker-ləri alır: <Code>{'<<<<<<<'}</Code> ours, <Code>|||||||</Code> base (diff3 ilə),{' '}
            <Code>=======</Code>, theirs <Code>{'>>>>>>>'}</Code>. Faylı redaktə et, <Code>git add</Code> et, commit et.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="İki parent">
            merge commit hər iki uca işarə edir. Heç nə köçürülmür və ya yenidən yazılmır: hər iki iş xətti öz orijinal
            id-ləri ilə tarixçədə qalır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Təmiz merge o deməkdir ki, heç bir iki dəyişiklik eyni sətirlərə toxunmayıb. Nəticənin işlədiyi demək deyil: merge olunmuş kodu build və test et.',
            'merge.conflictStyle-ı diff3 (və ya zdiff3) et ki, conflict-lər base-i göstərsin. Sətrin əvvəl nə olduğunu bilmək hər tərəfin nə demək istədiyini deyir.',
            'Conflict-i bir tərəfi seçməklə yox, hər iki dəyişikliyi anlamaqla həll et. Bütün fayl üçün “ours” götürmək digər tərəfin işini səssizcə atır.',
            'Qonşu sətirlərdəki dəyişikliklər bir conflict hunk-ına düşür. Əlaqəsiz redaktələri ayrı saxla, branch-ları qısa saxla ki, yaxın base paylaşsınlar.',
            'Merge səhv gedirsə, git merge --abort hər şeyi merge başlamazdan əvvəlki vəziyyətə qaytarır.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Semantic conflict-lər təmiz merge olunur">
            Bir branch funksiyanın adını dəyişir, digəri köhnə ada çağırış əlavə edir. Sətirlər fərqlidir, ona görə git
            səssizcə merge edir və nəticə sınıqdır. Bunu yalnız merge olunmuş commit-də build və ya test-lər tutur; hər
            branch-da ayrıca işləyən CI tutmur.
          </Trap>
          <Trap title="Fast-forward-da merge commit yoxdur">
            Branch başlayandan bəri main tərpənməyibsə, <Code>git merge</Code> sadəcə main-i branch-ın ucuna irəli
            çəkir. Branch-ın mövcud olduğunu qeyd edən merge commit istəyirsənsə, <Code>--no-ff</Code> işlət.
          </Trap>
          <Trap title="Boşluqlar və sətir sonları">
            Yenidən format olunmuş fayl və ya dəyişmiş sətir sonları hər sətri “dəyişmiş” edir, ona görə faylda
            istənilən başqa redaktə conflict verir. Format-ı hamının əvvəlcə merge etdiyi ayrıca commit-də et.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Təzə müvəqqəti qovluqda real git, sabit ad və saatla, ona görə id-lər hər dəfə eynidir. <Code>$</Code> ilə
            başlayan sətirlər əmrlərdir. Ben-in commit-ləri dərsin checker-inin köməkçisi olan <Code>as Ben git …</Code>{' '}
            ilə Ben adından edilir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu merge-i approve edərdinmi? Conflict olmayıb və CI hər iki branch-da keçib. Sonra main.sh-i işlətmək nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Ben lib.sh-də greet-in adını dəyişdi, Ana main.sh-də greet-ə çağırış əlavə etdi. Fayllar fərqlidir, ona görə merge təmizdir və hər branch ayrıca keçdi. Birlikdə isə sınıqdırlar. Approve etməzdən əvvəl test-ləri merge olunmuş nəticədə işlət."
          />
          <Quiz
            filename="predict.sh"
            question="topic başlayandan bəri main-in öz commit-i yoxdur. Merge-dən sonra HEAD-in neçə parent-i var?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Bir. Birləşdiriləcək heç nə yox idi, ona görə git main-i topic-in commit-inə fast-forward etdi; merge commit yaranmadı. git merge --no-ff topic iki parent-li commit yaradardı."
          />
          <Quiz
            filename="predict.sh"
            question="Hər iki branch host=a-nı host=b edir. Merge-dən sonra a.cfg-də nə var?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Conflict yoxdur. Hər iki tərəf eyni sətirdə eyni dəyişikliyi edib, ona görə yalnız bir cavab var və git onu götürür. Conflict yalnız iki tərəf razılaşmayanda olur."
          />
        </div>
      </Section>
    </Article>
  )
}
