import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "reset, revert and restore". Technical terms (reset, revert, restore, branch, commit, index,
 * stage, reflog, stash, blob, merge…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Üç nüsxə razıdır',
    caption:
      'v1-dən v3-ə üç commit. Branch-ın commit-i, index və qovluq v3 saxlayır. Hər undo əmri bu üçündən bəzilərini tərpədir, qalanlarını saxlayır.',
  },
  {
    title: '--soft branch-ı tərpədir',
    caption:
      'reset --soft HEAD~1 main-i v2-yə yönəldir və başqa heç nəyə toxunmur. v3 artıq branch-da deyil, amma index və qovluq hələ də onun məzmununu saxlayır.',
  },
  {
    title: 'Stage olunub, commit-ə hazır',
    caption:
      'status birinci sütunda M göstərir: index branch-dan fərqlənir. İndi commit etsən, v3 yeni id ilə yenidən yaranar. --soft commit-i squash etməyin və ya yenidən etməyin yoludur.',
  },
  {
    title: '--mixed index-i sıfırlayır',
    caption:
      'reset --mixed (default) həm də branch-ın versiyasını index-ə köçürür. v3 indi yalnız qovluqdadır: status M-i ikinci sütunda göstərir, stage olunmayıb.',
  },
  {
    title: '--hard qovluğun üstündən yazır',
    caption:
      'reset --hard v2-ni qovluğa da köçürür. Üçü yenə razıdır, v3 isə heç bir branch-da, index-də və ya faylda yoxdur. 04b448c-ni yalnız reflog hələ bilir.',
  },
  {
    title: 'revert commit əlavə edir',
    caption:
      'revert branch-ı geri çəkmir. O, dəyişikliyi v2-ninkinin əksi olan yeni commit yaradır, ona görə a.txt v1-ə qayıdır, v2 isə tarixçədə qalır.',
  },
  {
    title: 'Ortaq branch-lar üçün təhlükəsiz',
    caption:
      'Tarixçə yalnız böyüdü: v1, v2, sonra "Revert v2". v2-si olan hər kəs sadəcə bir commit də pull edir. Push olunmuş branch-da revert et, reset etmə.',
  },
  {
    title: 'Draft, stage olunub',
    caption:
      'Ana draft yazır və add edir. Index indi "draft" saxlayır; branch hələ də v1 deyir. Heç bir commit draft-a işarə etmir.',
  },
  {
    title: 'restore --staged',
    caption:
      'restore --staged branch-ın versiyasını index-ə köçürür, draft-ı unstage edir. Qovluq onu saxlayır. restore heç vaxt branch-ı tərpətmir; yalnız faylları köçürür.',
  },
  {
    title: 'restore faylın üstündən yazır',
    caption:
      'restore --staged olmadan index-in v1-ini qovluğun üstünə köçürür. Draft qovluqdan sualsız yox olur. Bir dəfə add olunduğu üçün .git-də onun blob-u qalıb, amma onu yalnız git fsck tapa bilər.',
  },
]

export const legend = [
  'bu əmrin indi dəyişdiyi',
  'commit / yalnız index-də saxlanılıb',
  'branch-a uyğundur / təhlükəsiz undo',
  'yalnız qovluqda / risk altında',
  'heç bir branch ona işarə etmir',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Git layihənin üç nüsxəsini saxlayır: branch-ın işarə etdiyi commit, <Term>index</Term> (növbəti commit nə
          olacaq) və qovluq. Hər “undo” əmri üçündən bəzilərini dəyişir. <Term>reset</Term> branch-ı tərpədir,{' '}
          <Code>--mixed</Code> və ya <Code>--hard</Code> ilə həm də index-ə və qovluğa köçürür. <Term>revert</Term> heç
          nəyi geri çəkmir: başqasını ləğv edən commit əlavə edir. <Term>restore</Term> yalnız faylları index-ə və ya
          qovluğa köçürür.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="reset --soft / --mixed / --hard">
            --soft yalnız branch-ı tərpədir. --mixed (default) həm də index-i sıfırlayır. --hard həm də qovluğun
            üstündən yazır. Arxada qoyduğun commit-lər hələ reflog-dadır; --hard-ın üstündən yazdığı commit olunmamış
            redaktələr isə yox.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="revert">
            əks dəyişiklikli yeni commit. Tarixçə yalnız böyüyür, ona görə artıq push olunmuş hər şey üçün düzgün undo
            budur.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="restore --staged">
            commit-dən index-ə köçürür: unstage edir və faylına toxunmur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="restore / checkout -- file">
            qovluqdakı faylın üstündən köçürür. Commit olunmamış redaktələr sualsız və reflog-suz yox olur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'İstənilən undo-dan əvvəl soruş: üç nüsxədən hansını dəyişmək istəyirsən, branch-ı, index-i, yoxsa qovluğu?',
            'Başqalarında olan branch-da revert et. reset tarixçəni yenidən yazır və force-push tələb edir.',
            'Redaktə etdiyin fayllarda reset --hard, restore və ya checkout -- işlətməzdən əvvəl commit və ya stash et. İşi birdəfəlik itirən əmrlər bunlardır.',
            'Branch-ı səhvən tərpətmisən? git reflog onun harada olduğunu göstərir; git reset --hard <həmin id> onu geri qoyur.',
            'Köhnə checkout əvəzinə restore və switch işlət: checkout hər iki işi görür və onu səhv işə yönəltmək asandır.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="--hard untracked faylları saxlayır">
            reset --hard yalnız git-in izlədiyi faylların üstündən yazır. Heç vaxt add etmədiyin yeni fayl sağ qalır, bu
            da heç nəyin itmədiyini düşündürə bilər. <Code>git clean</Code> untracked faylları silir və onun da undo-su
            yoxdur.
          </Trap>
          <Trap title="Merge-i revert etmək">
            <Code>git revert -m 1 &lt;merge&gt;</Code> merge olunmuş branch-ın dəyişikliklərini ləğv edir. Həmin
            branch-ı sonra yenidən merge etmək heç nəyi qaytarmır, çünki onun commit-ləri artıq tarixçədədir; bunun
            əvəzinə revert-i revert edirsən.
          </Trap>
          <Trap title="Bir dəfə add olunub, tapıla bilər">
            <Code>git add</Code> etdiyin məzmun heç vaxt commit etməsən də blob kimi saxlanılır. Səhvdən sonra{' '}
            <Code>git fsck --lost-found</Code> onu bərpa edə bilər. Heç add olunmamış redaktələr yalnız editor-un
            tarixçəsindədir.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Təzə müvəqqəti qovluqda real git, sabit ad və saatla, ona görə id-lər hər dəfə eynidir. <Code>$</Code> ilə
            başlayan sətirlər əmrlərdir; revert-in çıxışı ilk sətrinə qədər kəsilib.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="“Branch-ım sync deyil” üçün bu düzəlişi approve edərdinmi? a.txt-də iki saatlıq commit olunmamış iş var. Nə qalır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. reset --hard origin-in v1-ini a.txt-nin üstünə köçürdü və yeni parser yox oldu, commit olunmamış redaktələr üçün reflog qeydi də yoxdur. notes.txt yalnız git onu heç vaxt izləmədiyi üçün sağ qaldı. Əvvəlcə commit və ya stash et; “sync deyil” üçün pull və ya rebase et."
          />
          <Quiz
            filename="predict.sh"
            question="Seçimsiz reset, bir commit geri. main-də neçə commit var və a.txt-də nə var?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Default --mixed-dir: main v2-yə işarə edir və index ona uyğundur, amma qovluqda hələ v3 var. v3 dəyişikliyi indi stage olunmamış redaktədir, yenidən, fərqli şəkildə commit olunmağa hazırdır."
          />
          <Quiz
            filename="predict.sh"
            question="Bir saatlıq redaktəsi olan faylda checkout -- a.txt. a.txt-də nə var və neçə stash var?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Redaktələr yox olub və heç nə onları saxlamayıb: nə stash, nə reflog, nə blob, çünki heç vaxt add olunmayıblar. checkout -- və restore soruşmadan üstündən yazır. Əvvəlcə git stash onları saxlayardı."
          />
        </div>
      </Section>
    </Article>
  )
}
