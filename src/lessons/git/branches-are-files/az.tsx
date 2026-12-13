import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Branches are files". Technical terms (branch, HEAD, detached HEAD, ref, commit, tag, reflog,
 * gc, CI…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İki kiçik mətn faylı',
    caption:
      '.git/HEAD bir sətir saxlayır: "ref: refs/heads/main", yəni main-dəsən. main faylı son commit-in id-sini saxlayır: 65b92c1. Branch elə bundan ibarətdir.',
  },
  {
    title: 'Branch yeni fayldır',
    caption:
      'git branch fix eyni id ilə fix adlı fayl yazır. Heç nə köçürülmür: nə fayllar, nə commit-lər. Branch yaratmaq 41 bayta başa gəlir.',
  },
  {
    title: 'Commit bir branch-ı tərpədir',
    caption:
      'Commit yeni commit-i yazır, sonra HEAD-in göstərdiyi branch-ı yeniləyir: main indi f80ed67 saxlayır. fix hələ 65b92c1 saxlayır. log --decorate hansı adın hara işarə etdiyini göstərir.',
  },
  {
    title: 'Switch HEAD-i yenidən yazır',
    caption:
      'git switch fix HEAD-i "ref: refs/heads/fix" edir və fix-in snapshot-ını qovluğa qoyur: app.txt yenə v1 deyir. Heç bir branch tərpənmədi.',
  },
  {
    title: 'Detached HEAD',
    caption:
      'Branch yox, commit-ə switch etmək id-ni birbaşa HEAD-ə yazır. Bu detached HEAD-dir: commit-in üstündəsən və commit edəndə heç bir branch faylı tərpənməyəcək.',
  },
  {
    title: 'Yalnız HEAD-in bildiyi commit',
    caption:
      'Yeni commit d3b97fe-nin parent-i f80ed67-dir və onun id-sini yalnız HEAD saxlayır. main və fix tərpənmədi. log --all onu göstərir, çünki sən burda olduqca HEAD sayılır.',
  },
  {
    title: 'Onu geridə qoymaq',
    caption:
      'main-ə switch HEAD-i yenidən yazır və d3b97fe-nin son adı itir. Git xəbərdarlıq edir: bir commit "not connected to any of your branches". Bu xəbərdarlığı asanlıqla ötürmək olur.',
  },
  {
    title: 'Silinməyib, sadəcə adsızdır',
    caption:
      'log --all artıq "three"-ni göstərmir: o, yalnız adları izləyir. Commit hələ .git/objects-dədir, reflog dərsi onu necə geri qaytarmağı göstərir. Qarşısını almaq üçün getməzdən əvvəl git switch -c et.',
  },
]

export const legend = [
  'bu addımda dəyişdi',
  'ref: HEAD və ya branch',
  'commit, saxlanılıb',
  'detached / itmək üzrədir',
  'heç bir ad ona çatmır',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Branch</Term> <Code>.git/refs/heads</Code>-də bir commit id saxlayan fayldır. <Term>HEAD</Term> isə
          üstündə olduğun branch-ın adını saxlayan fayldır. Commit etmək parent-i cari commit olan yeni commit yazır,
          sonra HEAD-in göstərdiyi branch faylını yenidən yazır. Başqa heç nə tərpənmir. Branch-larla bağlı sürprizlərin
          çoxu bunun nə qədər az olduğunu unutmaqdan gəlir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Branch">
            <Code>refs/heads/main</Code> bir id və yeni sətir saxlayır. Branch yaratmaq, adını dəyişmək və ya silmək
            yalnız o fayla toxunur; commit-lər dəyişmir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="HEAD">
            adətən <Code>ref: refs/heads/main</Code>. <Code>git switch</Code> onu yenidən yazır və qovluğu həmin
            commit-in snapshot-ına gətirir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Detached HEAD">
            HEAD id-ni birbaşa saxlayır (tag-ə, commit-ə switch edəndə və ya rebase zamanı). Orada edilən commit-lərə
            onlara branch verənə qədər yalnız HEAD vasitəsilə çatmaq olur.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Unreachable">
            heç bir branch, tag və ya HEAD-in aparmadığı commit. Silinmir, amma log onu göstərmir və garbage collection
            nəhayət onu silir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Branch bir commit üçün tərpənən addır. Commit hansı branch-ların onu saxladığını bilmir.',
            'Commit edəndə yalnız HEAD-in göstərdiyi branch tərpənir. Digər branch-lar yerində qalır.',
            'Detached HEAD-də commit etməzdən əvvəl branch yarat: git switch -c ad. Sonra da olar, təki başqa yerə switch etməmiş edəsən.',
            'Branch-ı silmək commit-ləri yox, adı silir. Onlar gc-yə qədər .git-də qalır, reflog da onları yadda saxlayır.',
            'Branch adları path-dır: feature/login feature adlı qovluğun içindəki fayldır, ona görə yanında feature adlı branch ola bilməz.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Packed ref-lər">
            <Code>git gc</Code>-dən və ya clone-dan sonra çoxlu ref ayrı fayllarda yox, bir faylda,{' '}
            <Code>.git/packed-refs</Code>-də yaşayır. Script-lərdə ref-ləri fayl açaraq yox, <Code>git rev-parse</Code>{' '}
            və ya <Code>git for-each-ref</Code> ilə oxu.
          </Trap>
          <Trap title="Windows və macOS-da böyük-kiçik hərf">
            Branch-lar fayl olduğu üçün böyük-kiçik hərfə həssas olmayan diskdə <Code>Fix</Code> və <Code>fix</Code>{' '}
            eyni fayldır. Yalnız hərf ölçüsü ilə fərqlənən iki branch adı orada çaşdırıcı xətalar verir.
          </Trap>
          <Trap title="CI detached HEAD checkout edir">
            CI sistemlərinin çoxu branch-ı yox, test olunan commit-i checkout edir. Commit edən build addımı (version
            artırmaq, generasiya olunan fayllar) detached HEAD-də commit edir və push-un açıq hədəfə ehtiyacı olur.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Təzə qovluqda sabit ad və saatla real git, ona görə id-lər hər dəfə eynidir. Əmrlər <Code>-q</Code> ilə
            işləyir, sonuncu switch-dən başqa, ki, git-in öz xəbərdarlığı görünsün.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu release script-ini approve edərdinmi? O, v1-i patch edir, sonra release branch-ı yaradır. Sonuncu log nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Hotfix detached HEAD-də commit olundu və script main-ə switch edəndə geridə qaldı. release v1 tag-ində yaradılır, ona görə hotfix-i saxlamır. Əvvəl branch yarat (git switch -c release v1), sonra commit et."
          />
          <Quiz
            filename="predict.sh"
            question="Bir commit-i olan branch məcburi silinir. Commit hələ də varmı?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Bəli. -D refs/heads/fix faylını sildi; git hətta onun saxladığı id-ni çap edir ki, git branch fix 965a4db ilə onu yenidən yarada biləsən. Commit garbage collection-a qədər .git/objects-də qalır."
          />
          <Quiz
            filename="predict.sh"
            question="feature/login adlı branch var. feature adlı branch yaratsan nə olur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Alınmır. feature/login refs/heads/feature qovluğunun içində login faylı kimi saxlanılır, o qovluğun olduğu yerdə feature adlı fayl ola bilməz."
          />
        </div>
      </Section>
    </Article>
  )
}
