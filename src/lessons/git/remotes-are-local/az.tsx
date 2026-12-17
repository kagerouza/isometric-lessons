import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Remote branches are local". Technical terms (remote, ref, branch, commit, fetch, pull, push,
 * merge, rebase, clone, repository…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Remote-a push',
    caption:
      'Sənin repo-nda bir commit var, a, və onu yandakı bare repo olan origin-ə push edirsən. Push həm də sənin repo-na origin/main yazır: origin-in main-inin harada olduğuna dair qeydin.',
  },
  {
    title: 'Ben clone edir',
    caption:
      'Ben origin-i clone edir və eyni commit-i, eyni id ilə, a90714b alır. Onun repo-su da öz origin/main-ini alır: hər clone öz qeydlərini saxlayır.',
  },
  {
    title: 'origin/main lokal fayldır',
    caption:
      'origin/main sənin öz .git-indəki bir id saxlayan fayldır. git branch -r bu faylları siyahılayır. Onu oxumaq remote ilə heç əlaqə qurmur.',
  },
  {
    title: 'Ben b-ni push edir',
    caption:
      'Ben b-ni commit edib push edir. Origin-in main-i indi b-yə işarə edir. Sənin repo-n bundan xəbərsizdir: remote dəyişəndə clone-a heç nə xəbər vermir.',
  },
  {
    title: 'Sən c-ni commit edirsən',
    caption:
      'Bu vaxt sən a-nın üstünə c-ni commit edirsən. main-in c-yə keçir. origin/main isə hələ a deyir, çünki sonuncu gördüyü budur.',
  },
  {
    title: '"ahead 1", və səhv',
    caption:
      'status main-i köhnəlmiş origin/main ilə müqayisə edir və ahead 1, geridə heç nə göstərir. Ben-in b-si var, amma status yalnız lokal faylları oxuyur.',
  },
  {
    title: 'fetch qeydləri yeniləyir',
    caption:
      'fetch b-ni yükləyir və origin/main-i ona keçirir. main-in c-də qalır: fetch heç vaxt branch-larına toxunmur. İndi status ahead 1, behind 1 deyir.',
  },
  {
    title: 'Nə gəldiyinə bax',
    caption:
      'main..origin/main origin/main-də olan, main-də olmayan commit-ləri göstərir: b. Gələni oxumaq üçün an budur, hələ heç nə merge olunmayıb.',
  },
  {
    title: 'pull = fetch + merge',
    caption:
      'pull yenə fetch etdi, sonra origin/main-i main-ə merge etdi və iki parent-li, c və b, merge commit yaratdı. Yalnız bu addım sənin branch-ını dəyişdi.',
  },
]

export const legend = [
  'təzə yaradılıb, gəlib və ya tərpənib',
  'həmin repo-da saxlanan commit',
  'aktual ref',
  'güvənilən köhnəlmiş ref',
  'köhnəlmiş ref',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Remote başqa bir repository-dir və git onunla yalnız <Code>fetch</Code>, <Code>pull</Code> və ya{' '}
          <Code>push</Code> işlədəndə danışır. Qalan hər şey sənin öz <Code>.git</Code>-ini oxuyur.{' '}
          <Code>origin/main</Code> <Term>remote-tracking ref</Term>-dir: origin-in main-inin onunla sonuncu dəfə
          danışdığında harada olduğunu yazan, sənin repo-ndakı fayl. Kimsə push edən kimi köhnəlir və sənə heç nə xəbər
          vermir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Lokal qeydlər">
            <Code>origin/main</Code> <Code>.git/refs/remotes/origin/</Code>-də (və ya packed-refs-də) yaşayır.{' '}
            <Code>git branch -r</Code>, <Code>git log origin/main</Code> və <Code>git status</Code> bu qeydləri oxuyur,
            şəbəkəni heç vaxt.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="fetch">
            yeni object-ləri yükləyir və remote-tracking ref-ləri tərpədir. Branch-larını heç vaxt tərpətmir, fayllarına
            toxunmur, ona görə onu işlətmək həmişə təhlükəsizdir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="pull">
            fetch, ardınca cari branch-a merge-dir (və ya <Code>--rebase</Code> və <Code>pull.rebase</Code> ilə rebase).
            İşini dəyişən hissə bu ikinci yarıdır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Köhnəlmiş">
            “Your branch is up to date with origin/main” sonuncu fetch-inə görə aktual deməkdir. O, saatlarla köhnə ola
            bilər.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'origin/main-i "origin-in main-i indi haradadır" kimi yox, "sonuncu fetch edəndə harada idi" kimi oxu.',
            'Remote ilə müqayisə etməzdən əvvəl fetch et: git status-dan, origin/main ilə diff-dən və onlara əsasən qərar verən script-dən əvvəl.',
            'git fetch, sonra bax (git log main..origin/main), sonra merge və ya rebase et. Kor pull yükləməni branch-ındakı dəyişikliklə qarışdırır.',
            'pull.rebase və ya pull.ff=only qur ki, pull gözlənilməz merge commit-lər əvəzinə gözlədiyin şeyi etsin.',
            'git fetch --prune (və ya fetch.prune=true) işlət ki, remote-da silinmiş branch-lar origin/… ref-ləri kimi görünməsin.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="CI checkout-ları shallow və tək branch-lıdır">
            Bir çox CI sistemi <Code>--depth 1</Code> ilə və yalnız bir branch-ı clone edir, ona görə orada{' '}
            <Code>origin/main</Code> heç olmaya bilər. Onunla müqayisə edən script əvvəlcə onu fetch etməlidir.
          </Trap>
          <Trap title="ls-remote remote-dan soruşur">
            <Code>git ls-remote origin</Code> remote-un ref-lərini indiki halı ilə, lokal heç nəyi dəyişmədən
            siyahılayır. Fetch etmədən həqiqəti bilmək lazım olanda onu işlət.
          </Trap>
          <Trap title="Editor-lar arxa planda fetch edir">
            Bəzi editor-lar bir neçə dəqiqədən bir <Code>git fetch</Code> işlədir, ona görə origin/main sən bilmədən
            tərpənə bilər. Bu fetch-dir, pull deyil: branch-ın və faylların yerində qalır.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Script real git ilə sənin repo-nu, origin adlı bare repo-nu və Ben-in clone-unu saxlayan müvəqqəti qovluqda,
            sabit saatla işləyir ki, id-lər hər dəfə eyni olsun. <Code>as Ben</Code> bir əmri Ben kimi işlədir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu deploy yoxlamasını approve edərdinmi? main origin-dən geridə olanda deploy-dan imtina etməlidir. Ben indicə fix push edib. Nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. status lokal origin/main ilə müqayisə edir, o isə heç nə fetch etmədiyi üçün hələ a-ya işarə edir. Yoxlama keçir və Ben-in fix-i olmadan deploy edir. Əvvəlcə git fetch işlət və ya git ls-remote ilə müqayisə et."
          />
          <Quiz
            filename="predict.sh"
            question="Ben b-ni push etdi, sən git fetch işlətdin. İki log nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="fetch origin/main-i b-yə keçirdi, main-i isə a-da saxladı. Branch-ın yalnız merge, rebase və ya pull edəndə tərpənir."
          />
          <Quiz
            filename="predict.sh"
            question="Ben origin-də feature branch-ını silir. İki git branch -r çağırışı nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Adi fetch remote-tracking ref-ləri əlavə edir və tərpədir, amma heç vaxt silmir, ona görə origin/feature qalır. --prune branch-ı remote-dan getmiş ref-ləri silir. origin/HEAD Git 2.48-dən yenidir: ilk fetch, clone kimi, origin-in HEAD-inin hansı branch-a baxdığını yazır və saxlayır."
          />
        </div>
      </Section>
    </Article>
  )
}
