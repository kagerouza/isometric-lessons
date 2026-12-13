import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Getting work back with the reflog". Technical terms (reflog, HEAD, commit, branch, stash,
 * blob, reset, amend, rebase, fsck, dangling…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Üç commit',
    caption:
      'main three-ə işarə edir, onun parent-i two, onunku isə one-dır. HEAD hər dəfə tərpənəndə git səssizcə reflog-a da bir sətir yazır.',
  },
  {
    title: 'Bir reset çox uzağa',
    caption:
      'Plan bir commit-i geri almaq idi; HEAD~2 ikisini geri aldı. main indi one-a işarə edir və log yalnız onu göstərir. three və two dəyişiklikləri ilə birlikdə silinmiş görünür.',
  },
  {
    title: 'Reflog yadda saxlayır',
    caption:
      'git reflog HEAD-in harada olduğunu, ən yenisi birinci, sadalayır. HEAD@{1}, bir hərəkət əvvəl, ce5f897-dir: itmiş görünən commit. Commit-lərə toxunulmayıb, yalnız main tərpənib.',
  },
  {
    title: 'main-i geri qaytar',
    caption:
      'reset --hard HEAD@{1} main-i yenidən ce5f897-yə yönəldir və log yenə üçünü də göstərir. git branch rescue HEAD@{1} də işləyərdi, main-ə toxunmadan.',
  },
  {
    title: 'Stash, atılıb',
    caption:
      'Yarımçıq iş stash olunur, sonra stash səhvən atılır. Qovluq təmizdir. Stash commit-dir, amma HEAD heç vaxt ona tərpənməyib, ona görə HEAD-in reflog-u onu göstərmir.',
  },
  {
    title: 'fsck onu tapır',
    caption:
      'git fsck hər object-i gəzir və heç nəyin işarə etmədiyi commit-ləri "dangling" kimi bildirir. --no-reflogs reflog yazılarını istinad saymır, ona görə təzə itkilər də görünür.',
  },
  {
    title: 'Yenidən apply et',
    caption:
      'stash apply commit id-ni götürür və dəyişikliyi geri qoyur: wip sətri yenə app.txt-dədir. Git-in saxladığı hər şeyi, commit, stash və ya hətta git add-dən blob, belə tapmaq olar.',
  },
  {
    title: 'Geri qayıda bilməyən',
    caption:
      'notes.txt heç vaxt add olunmayıb, ona görə git-də onun nüsxəsi olmayıb: fsck dangling blob tapmır. Reflog və fsck yalnız git-in saxladığını qaytara bilər. Riskli əmrlərdən əvvəl commit və ya stash et.',
  },
]

export const legend = [
  'bu addımın dəyişdiyi və ya tapdığı',
  'branch və ya təhlükəsiz iş',
  'saxlanılıb, sakit',
  'itmiş görünür: yalnız reflog və ya fsck çatır',
  'heç vaxt saxlanmayıb: bərpa ediləcək heç nə yoxdur',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>reset --hard</Code>, <Code>commit --amend</Code>, <Code>rebase</Code> və <Code>branch -D</Code> kimi
          əmrlər commit-ləri silmir. Onlar adları tərpədir və ya silir. Commit-lər <Code>.git/objects</Code>-də qalır,{' '}
          <Term>reflog</Term> isə HEAD-in və hər branch-ın olduğu hər mövqeyi yazır, ona görə id-ni tapıb adı yenidən
          ona yönəldə bilərsən.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="git reflog">
            HEAD-in harada olduğu, ən yenisi birinci: <Code>HEAD@{'{1}'}</Code> bir hərəkət əvvəldir.{' '}
            <Code>git reflog show main</Code> bir branch-ın tarixçəsini sadalayır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Geri qaytar">
            <Code>git branch rescue HEAD@{'{1}'}</Code> (ən təhlükəsizi), <Code>git reset --hard HEAD@{'{1}'}</Code>, və
            ya tək faylı <Code>git show HEAD@{'{1}'}:path</Code> ilə oxu.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="git fsck">
            heç nəyin işarə etmədiyi object-ləri tapır, atılmış stash-lər və heç vaxt commit olunmamış{' '}
            <Code>git add</Code> blob-ları da daxil olmaqla.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Çatılmaz">
            heç vaxt add və ya commit olunmamış dəyişikliklər. Git-də onlar heç vaxt olmayıb; ola bilsin, yalnız
            editorunun tarixçəsində var.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Nəsə itmiş görünəndə əmr işlətməyi dayandır və əvvəl git reflog-u oxu.',
            'reset əvəzinə git branch rescue <id>-ni seç: o, başqa heç nəyi tərpətmədən işi geri qaytarır.',
            'Reflog lokaldır və expire olur (default 90 gün, unreachable yazılar üçün 30). Tez bərpa et və onu təzə clone-da və ya CI-da gözləmə.',
            'Riskli əmrdən (reset --hard, rebase, faylların checkout-u) əvvəl commit və ya stash et. Git-in saxladığı hər şey geri qayıda bilər.',
            'git fsck --no-reflogs dangling commit və blob-ları, atılmış stash-lər də daxil, tapır.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="reset --hard commit olunmamış redaktələri məhv edir">
            İşi həqiqətən itirən azsaylı adi əmrlərdən biridir (git restore və checkout -- fayl ilə yanaşı): qovluqda
            olan və heç vaxt add olunmamış dəyişikliklərin üstündən yazılır. Stage olunmuş dəyişiklikləri hələ dangling
            blob kimi tapmaq olur.
          </Trap>
          <Trap title="Branch-ı silmək onun reflog-unu da silir">
            <Code>branch -D fix</Code>-dən sonra <Code>git reflog show fix</Code> işləmir. Həmin branch-da idinsə,
            HEAD-in reflog-unda commit-lər hələ var, adətən bu kifayətdir.
          </Trap>
          <Trap title="ORIG_HEAD">
            reset, merge və rebase HEAD-in onlardan əvvəl harada olduğunu <Code>ORIG_HEAD</Code>-də saxlayır, ona görə{' '}
            <Code>git reset --hard ORIG_HEAD</Code> onların sonuncusunu geri alır, növbəti onun üstündən yazana qədər.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Təzə qovluqda sabit ad və saatla real git. fsck sətri ilk 23 simvoluna qədər kəsilib; tam id{' '}
            <Code>{'${lost##* }'}</Code> ilə tətbiq olunur, o da son sözü saxlayır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Assistentin feature-i yenidən yazmaq planını approve edərdinmi? Sonuncu əmr nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. --amend yeni commit yaradır və main-i ona tərpədir; orijinal hələ oradadır, bir reflog yazısı geridə. HEAD@{1}:app.js faylı ondan oxuyur. git reset --hard HEAD@{1} bütün commit-i bərpa edir."
          />
          <Quiz
            filename="predict.sh"
            question="Fayl stage olundu, yenə redaktə olundu, sonra reset --hard edildi. fsck nəyi geri qaytara bilər?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Stage olunmuş versiyanı: git add onu blob kimi saxladı və indi heç nə ona işarə etmir. Sonrakı redaktə yalnız qovluqda idi, ona görə həmişəlik getdi."
          />
          <Quiz
            filename="predict.sh"
            question="fix branch-ı yeganə commit-i ilə birlikdə məcburi silinir. HEAD@{1} nədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="HEAD@{0} main-ə geri switch-dir; ondan bir hərəkət əvvəl HEAD fix commit-inin üstündə idi. Branch-ı silmək onun adını və öz reflog-unu sildi, HEAD-in yazısını yox, ona görə git branch fix HEAD@{1} onu bərpa edir."
          />
        </div>
      </Section>
    </Article>
  )
}
