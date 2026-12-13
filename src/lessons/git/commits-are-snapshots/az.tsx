import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Commits are snapshots". Technical terms (commit, tree, blob, parent, snapshot, diff, rename,
 * squash, CI…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İlk commit',
    caption:
      'İki fayl add və commit olunur. rev-parse yeni commit-in id-sini çap edir: 79c45a3. Blob kimi, commit də saxladığının hash-i ilə adlanan object-dir.',
  },
  {
    title: 'Commit qısa mətndir',
    caption:
      'cat-file hamısını göstərir: bir tree-nin id-si, vaxtı ilə author və committer, və mesaj. parent sətri yoxdur: bu ilk commit-dir. Fayl da, diff də yoxdur.',
  },
  {
    title: 'Adları tree saxlayır',
    caption:
      'Tree qovluqdur: hər element üçün bir sətir, mode, tip, blob id və fayl adı ilə. Blob-larda olmayan adlar burada yaşayır. Birlikdə o anki bütün layihədir.',
  },
  {
    title: 'İkinci commit',
    caption:
      'b.txt dəyişir və commit olunur. Yeni commit yeni tree-yə, 6236cad-a, və parent-ə işarə edir: 79c45a3, ilk commit. Tarixçəni zəncir edən elə parent sətridir.',
  },
  {
    title: 'Dəyişməyən fayllar təkrar işlənir',
    caption:
      'Yeni tree hər faylı yenidən sadalayır, amma a.txt-nin məzmunu eynidir, deməli blob da eynidir: ce01362. Yalnız b.txt-nin yeni məzmunu saxlanıldı. Hər şeyin snapshot-ı yalnız dəyişən qədər yer tutur.',
  },
  {
    title: 'Diff hesablanır',
    caption:
      'Heç bir commit diff saxlamır. git show iki tree-ni müqayisə edir: a.txt-nin id-si hər iki tərəfdə eynidir və atlanır; b.txt əvvəl 626799f-ə, sonra 8c1384d-yə işarə edir, git də bu iki blob-u diff edir.',
  },
  {
    title: 'Rename yeni heç nə saxlamır',
    caption:
      'git mv və commit üçüncü tree yaradır: 49dc6af. O, eyni iki blob-u sadalayır, birini yeni adla. Yeni blob yoxdur, commit-də də "rename olundu" deyən heç nə yoxdur.',
  },
  {
    title: 'Rename təxmindir',
    caption:
      'git show b.txt => c.txt göstərir, çünki bir ad yox oldu, digəri isə eyni blob ilə peyda oldu. Rename detection hər baxanda, tələb olunanda işləyir.',
  },
  {
    title: 'Parent-lərlə bağlı snapshot-lar',
    caption:
      'Hər commit tam bir tree-ni və parent-ini göstərir. Diff-lər, rename-lər və "nə dəyişdi" sualı sən soruşanda həmin snapshot-lardan hesablanır.',
  },
]

export const legend = ['bu addımın object-i', '.git-də saxlanılıb, sakit', 'təkrar işlənir: yeni snapshot-da eyni id']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Commit</Term> bir <Term>tree</Term>-ni (o anki bütün layihəni), parent commit-ini, author-u, committer-i
          və mesajı göstərən kiçik object-dir. Tree fayl adlarını, mode-ları və onların saxladığı blob və ya
          subtree-lərin id-lərini sadalayır. Deməli hər commit dəyişikliklər siyahısı yox, tam <Term>snapshot</Term>
          -dır. Ucuz qalır, çünki dəyişməyən hər şeyin id-si eynidir və bir dəfə saxlanılır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Commit">
            <Code>tree</Code>, <Code>parent</Code> (ilkində yoxdur, merge-də iki dənədir), <Code>author</Code>,{' '}
            <Code>committer</Code>, mesaj. Hər hansı birini dəyiş, commit başqa id alacaq.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Tree">
            hər element üçün bir sətir: mode, tip, id, ad. Qovluqlar tree içində tree-dir. Adlar və icra biti blob-larda
            yox, burada yaşayır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Təkrar istifadə">
            dəyişməyən fayl və ya qovluq id-sini saxlayır, ona görə yeni snapshot yalnız dəyişənlər üçün object əlavə
            edir, üstəgəl kökə qədər hər dəyişən qovluq üçün bir tree.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Commit hər faylın snapshot-ıdır. Gördüyün diff iki tree müqayisə olunaraq hesablanır.',
            'Eyni tree id ən aşağıya qədər eyni məzmun deməkdir. Git əvvəl id-ləri müqayisə edir və yalnız id-ləri fərqli olan blob-ları diff edir.',
            'Rename və copy yazılmır. git log, show və diff onları məzmundan təxmin edir, ona görə rename üstəgəl böyük redaktə silmə və əlavə kimi görünür.',
            'Commit id onun tree-sini, parent-lərini, author-unu, tarixlərini və mesajını əhatə edir: hər birini dəyiş (amend, rebase), yeni commit alacaqsan.',
            'Commit-in nə saxladığını dəqiq görmək üçün git cat-file -p-ni commit-ə, sonra onun tree-sinə tətbiq et.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Rename və redaktəni ayrı commit-lərdə et">
            Rename detection default olaraq köhnə və yeni məzmunun ən azı 50% oxşar olmasını tələb edir. Bir commit-də
            rename, növbətidə redaktə et, onda <Code>git log --follow</Code> və blame faylın tarixçəsini saxlayır.
          </Trap>
          <Trap title="Squash yer qənaət etmir">
            Aralıq commit-lərin hər biri bir commit object və bir neçə tree, üstəgəl commit etdiyin fayl versiyaları
            qədər yer tutur. Squash tarixçəni səliqəyə sala bilər; repository-nin ölçüsünü demək olar ki, dəyişmir.
          </Trap>
          <Trap title="Boş commit-in tree-si eynidir">
            <Code>--allow-empty</Code> parent-in tree-si ilə yeni commit yaradır. CI-ı işə salmaq üçün bu kifayətdir,
            həm də commit və tree-nin ayrı object-lər olduğunu göstərir.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Təzə qovluqda sabit ad və saatla real git, ona görə id-lər hər dəfə eynidir. Kiçik <Code>abbr</Code>{' '}
            helper-i 40 simvollu id-ləri 7-yə qədər kəsir; git-in öz qısa id-ləri də həmin ilk 7 simvoldur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu pull request qeydini approve edərdinmi? Orada deyilir ki, dörd commit faylların 12 nüsxəsini saxladı. Neçə object var?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. 14 object: 4 commit, 4 tree (config.json hər dəfə dəyişir) və 6 blob: app.js, README.md və config.json-un dörd versiyası. Dəyişməyən fayllar hər biri bir blob-dur və bütün tree-lər onları paylaşır."
          />
          <Quiz
            filename="predict.sh"
            question="CI-ı işə salmaq üçün boş commit edilir. git log nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Fərqli id-li, eyni tree-li iki commit. Yeni commit-in parent-i, vaxtı və mesajı fərqlidir, deməli id-si də, amma o, tam eyni snapshot-ı göstərir."
          />
          <Quiz
            filename="predict.sh"
            question="Fayl bir commit-də rename olunur və hər sətri yenidən yazılır. git show --stat nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Silmə və əlavə. Rename-i heç nə yazmır; git onu oxşar məzmundan təxmin edir, bu iki faylın isə ortaq heç nəyi yoxdur. Rename-i ayrıca commit-də etmək tarixçəni izləməyi asan saxlayır."
          />
        </div>
      </Section>
    </Article>
  )
}
