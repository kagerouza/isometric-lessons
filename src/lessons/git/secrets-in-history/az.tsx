import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Secrets in history". Technical terms (secret, key, commit, clone, fork, history, blob,
 * force-push, rebase, amend, reflog, garbage collection, pull request…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Key commit olunur',
    caption:
      'app.env içində canlı API key ilə daxil olur və commit push edilir. Bu andan key iki maşında bir blob-dadır.',
  },
  {
    title: '"Key-i sil"',
    caption:
      'Adi düzəliş: sətri sil və yenidən commit et. Yeni commit-in faylında key yoxdur. Birinci commit-ə toxunulmur, çünki commit-lər heç vaxt dəyişmir.',
  },
  {
    title: 'Push və clone',
    caption:
      'Düzəliş push olunur və Ben clone edir. Clone bütün tarixçəni köçürür, ona görə Ben-də də key-li commit var, ona heç baxmasa da.',
  },
  {
    title: 'Tarixçədə axtarış',
    caption:
      'log -S string-i əlavə edən və ya silən hər commit-i göstərir: ikisini də. Public repo-ları gəzən scanner-lər məhz bu cür axtarış edir.',
  },
  {
    title: 'Key bir əmr uzaqlıqda',
    caption:
      'show <commit>:<path> faylı o commit-dəki halı ilə çap edir. Key oradadır. Sonrakı commit-də onu silmək yalnız ən son versiyadan gizlətdi.',
  },
  {
    title: 'Tarixçəni yenidən yaz',
    caption:
      'Birinci commit-ə qayıt və onu key-siz amend et. Bu, key-i heç vaxt olmamış yeni commit, b37915a yazır. main-in artıq köhnə commit-lərə aparmır.',
  },
  {
    title: 'Təmiz branch-ı force-push et',
    caption:
      'Force-push origin-in main-ini əvəz edir. İndidən clone edən hər kəs bir təmiz commit alır. Köhnə tarixçəsi olanlar onu saxlayır.',
  },
  {
    title: 'Ben-də hələ var',
    caption:
      'Ben-in clone-u yenidən yazmadan əvvəl yaradılıb. Köhnə commit oradadır və key əvvəlki kimi çap olunur. Hər başqa clone, fork və CI cache də belədir.',
  },
  {
    title: 'Origin-də də',
    caption:
      'Hətta origin də commit-i garbage collection-a qədər id ilə verir, hosting-lər isə daha uzun saxlaya bilər. Yenidən yazmaq təmizlikdir. Düzəliş key-i ləğv etməkdir və o, birinci gəlir.',
  },
]

export const legend = [
  'təzə yaradılıb, gəlib və ya tərpənib',
  'həmin repo-da saxlanan commit',
  'aktual ref',
  'sızmış key-i saxlayan commit',
  'köhnəlmiş ref / unreachable commit',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Commit heç vaxt dəyişməyən snapshot-dır və hər clone onların hamısını köçürür. Deməli bir dəfə commit olunmuş
          secret həmişəlik həmin commit-dədir və o vaxtdan bəri repository-nin hər nüsxəsindədir. Sətri yeni commit-də
          silmək yalnız ən yeni snapshot-ı dəyişir. Tarixçəni yenidən yazmaq secret-siz yeni commit-lər yaradır, amma
          başqalarının clone-larına çata bilmir. Push olunmuş secret-ə <Term>sızmış</Term> kimi bax: onu ləğv et, sonra
          təmizlə.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Hələ tarixçədədir">
            <Code>git log -S &lt;string&gt;</Code> onu əlavə edən və ya silən hər commit-i tapır,{' '}
            <Code>git show &lt;commit&gt;:&lt;path&gt;</Code> isə köhnə faylı çap edir. Public hosting-lərdəki avtomatik
            scanner-lər push olunmuş key-ləri dəqiqələr ərzində tapır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Yenidən yazmaq">
            son bir neçə commit üçün amend və ya rebase; bütün tarixçə üçün <Code>git filter-repo</Code> (ayrıca alət,
            git ilə gəlmir) və ya BFG. Hər ikisi yeni commit-lər yaradır və force-push tələb edir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Nəzarət etmədiyin nüsxələr">
            mövcud hər clone, fork, CI cache və pull request ref-i köhnə commit-ləri saxlayır. Remote onları garbage
            collection-a qədər id ilə verə bilər, hosting-lər isə daha uzun saxlaya bilər.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Düzəliş">
            əvvəlcə key-i ləğv et və ya dəyiş ki, sızmış dəyər heç nəyə yaramasın. Tarixçəni təmizləmək ikincidir və
            yalnız köhnə dəyəri yeni clone-lardan uzaq tutmaq üçün dəyər.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Secret remote-a çatıbsa, onu indi dəyiş. Tarixçənin yenidən yazılmasını gözləmə və yenidən yazdığın üçün bunu ötürmə.',
            'Secret-i yeni commit-də silmək təhlükəsizlik üçün heç nə etmir. O, hələ bir git show uzaqlıqdadır.',
            '.gitignore yalnız track olunmayan faylların əlavə olunmasının qarşısını alır. Artıq track olunan fayl track olunmaqda qalır; git rm --cached işlət, köhnə commit-lər isə onu yenə saxlayır.',
            'Secret-ləri repository-dən tamamilə kənarda saxla: environment variable-lar və ya secret manager, üstəlik app.env.example kimi commit olunmuş nümunə fayl.',
            'Pre-commit-ə və ya CI-a secret scanner əlavə et (məsələn gitleaks və ya hosting-in push protection-ı) ki, key-lər push olunmazdan əvvəl dayandırılsın.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Push olunmayıb, getmiş demək deyil">
            <Code>reset</Code> ilə geri aldığın commit hələ <Code>.git</Code>-indədir, təxminən 90 gün reflog vasitəsilə
            əlçatandır. Push olunmayacaq, amma qovluğunun nüsxəsi olan hər kəs onu oxuya bilər.
          </Trap>
          <Trap title="Squash merge branch-ı saxlayır">
            Bir təmiz commit-ə squash-merge olunmuş pull request-in orijinal commit-ləri branch-da və hosting-in pull
            request ref-lərində hələ var. Branch-ı sil və unutma ki, hosting onları hələ saxlaya bilər.
          </Trap>
          <Trap title="filter-branch köhnəlib">
            Git-in öz <Code>filter-branch</Code>-ı hələ işləyir, amma yavaşdır və səhv etmək asandır; onun manual-ı{' '}
            <Code>git filter-repo</Code>-nu tövsiyə edir. Hər iki halda onu təzə clone-da işlət və force-push-dan əvvəl
            nəticəni <Code>git log -S</Code> ilə yoxla.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Script real git ilə sənin repo-nu, origin adlı bare repo-nu və Ben-in clone-unu saxlayan müvəqqəti qovluqda,
            sabit saatla işləyir ki, id-lər hər dəfə eyni olsun. Key saxtadır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu pull request-i approve edərdinmi? Deyir ki, app.env-i ignore edərək key-in sızmasını dayandırır. Key dəyişdirildikdən sonra git status nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. app.env artıq track olunur, .gitignore isə track olunan fayllara aid deyil, ona görə dəyişiklik modified kimi görünür və commit olunacaq. Köhnə key də hələ birinci commit-dədir. Key-i dəyiş, faylı git rm --cached ilə untrack et və əvəzinə nümunə fayl commit et."
          />
          <Quiz
            filename="predict.sh"
            question="app.env git rm --cached ilə untrack olunur. İki əmr nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Repository artıq heç bir faylı track etmir, amma əvvəlki commit hələ key-li app.env-i saxlayır. Untrack etmək yalnız bundan sonrakı commit-lərə təsir edir."
          />
          <Quiz
            filename="predict.sh"
            question="Key commit olundu, sonra hər hansı push-dan əvvəl reset --hard ilə geri alındı. Origin və sənin reflog-un nə göstərir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Origin onu heç almadı: push yalnız branch-dan əlçatan commit-ləri göndərir. Sənin öz repo-nda isə reflog müddəti bitənə və garbage collection işləyənə qədər bir reflog qeydi geridə hələ var."
          />
        </div>
      </Section>
    </Article>
  )
}
