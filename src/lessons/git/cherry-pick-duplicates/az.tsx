import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Cherry-pick makes duplicates". Technical terms (cherry-pick, commit, branch, merge, patch id,
 * conflict, rebase, revert, release…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir fayl, b sətri',
    caption:
      'f.txt-in üç sətri var. Plate-lər b sətrini hər branch-da olduğu kimi göstərir. Release branch-ı burada başlamaq üzrədir.',
  },
  {
    title: 'main-də fix',
    caption: 'release base-də başlayır. Sonra main fix alır: b sətri c2b007f commit-ində b-fix olur.',
  },
  {
    title: 'Onu release-ə köçür',
    caption:
      'release-ə də fix lazımdır, amma main-dəki qalan hər şey yox, ona görə Ana onu cherry-pick edir: git c2b007f-in dəyişikliyini release-də yeni commit kimi tətbiq edir.',
  },
  {
    title: 'Eyni dəyişiklik, iki id',
    caption:
      'Nüsxənin parent-i və tarixi fərqlidir, deməli id-si də: eb41638. Git üçün bunlar təsadüfən eyni mesajı olan iki əlaqəsiz commit-dir.',
  },
  {
    title: 'Patch id uyğun gəlir',
    caption:
      'patch-id diff-in özünü sətir nömrələrinə və boşluqlara baxmadan hash edir. Hər iki commit 81c35db verir: git nüsxəni yeni işdən belə ayırd edə bilir.',
  },
  {
    title: '= nüsxələri işarələyir',
    caption:
      'log --cherry-mark iki branch-ı patch id ilə müqayisə edir və digər tərəfdə ekvivalenti olan hər commit-i = ilə işarələyir.',
  },
  {
    title: 'main fix-i yaxşılaşdırır',
    caption: 'main-də düzəldilmiş sətir yenə dəyişir, b-fix2 olur. release-də hələ fix-in birinci versiyası var.',
  },
  {
    title: 'release-i merge etmək conflict verir',
    caption:
      'Merge hər iki tərəfi b sətrinin sadəcə b olduğu base ilə müqayisə edir. main b-fix2 deyir, release b-fix: bir sətrə iki fərqli dəyişiklik, conflict.',
  },
  {
    title: 'Öz fix-inlə conflict',
    caption:
      'Merge patch id-lərə baxmır, yalnız base-ə və iki uca baxır. Fix release-də commit olunub main-ə merge edilsəydi, hər ikisi onu paylaşardı və yalnız b-fix2 dəyişiklik sayılardı.',
  },
]

export const legend = [
  'bu addımın commit-i / merge base',
  'commit / patch id',
  'branch / patch id ilə uyğun gəlib',
  'eyni dəyişiklik iki dəfə / conflict',
  'b sətri dəyişməyib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>cherry-pick</Term> bir commit-in etdiyi dəyişikliyi götürür və onu başqa yerdə yeni commit kimi tətbiq
          edir. Yeni commit-in parent-i və tarixi fərqlidir, deməli id-si də: git-də indi eyni dəyişiklikli iki əlaqəsiz
          commit var. Bəzi əmrlər bunu diff-in hash-i olan <Term>patch id</Term>-ləri müqayisə edərək fərq edir. Merge
          etmir: o, yalnız iki ucu dəyişikliyin paylaşılmadığı merge base ilə müqayisə edir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="İki id, bir dəyişiklik">
            orijinal və nüsxə ayrı branch-larda yaşayır. Həmin branch-lar görüşəndə eyni sətirlər base-dən bəri hər iki
            tərəfdə dəyişmiş olur və onlara sonrakı istənilən redaktə conflict-ə çevrilir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Patch id">
            <Code>git patch-id</Code> diff-i sətir nömrələri və boşluqlar olmadan hash edir. Rebase,{' '}
            <Code>git cherry</Code> və <Code>log --cherry-mark</Code> onunla nüsxələri atlayır və ya işarələyir.
            Kontekst sətirləri sayılır, ona görə bir az fərqli fayldakı eyni fix fərqli patch id alır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Əvəzinə fix-i merge et">
            fix-i ona ehtiyacı olan ən köhnə yerdə (release və ya merge base-dən açılan branch) commit et və həmin
            branch-ı irəli merge et. Onda hər iki branch bir commit-i paylaşır və nüsxə yaranmır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Pick yenə də faydalıdır">
            release xəttində bir təcili fix üçün pick normaldır. <Code>-x</Code> əlavə et ki, mesaj onun hansı
            commit-dən gəldiyini qeyd etsin, və onu sonra bir dəfə də həll etməyi gözlə.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'git cherry-pick -x işlət: o, mesaja “(cherry picked from commit …)” əlavə edir ki, reviewer-lər orijinalı tapa bilsin.',
            'Geriyə pick etməkdən çox, fix-i ona ehtiyacı olan ən köhnə branch-da edib irəli merge etməyə üstünlük ver.',
            'Pick-i revert etmək yalnız nüsxəni ləğv edir. Orijinal hələ öz branch-ındadır və növbəti merge ilə gəlir.',
            'Bir range pick etməzdən əvvəl git cherry -v-ni yoxla: - ilə işarələnmiş commit-lər patch id-yə görə artıq oradadır.',
            'Çox commit pick etmək lazımdırsa, branch-lar bir-birindən çox uzaqlaşıb: merge et və ya özünə aid branch-ı rebase et.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Boş pick">
            Dəyişikliyi artıq orada olan commit-i pick etmək commit üçün heç nə qoymur və git dayanıb soruşur. Bu,
            dəyişikliyin artıq köçürüldüyünün, bəlkə də başqası tərəfindən, işarəsidir.
          </Trap>
          <Trap title="Merge-də itən dublikatlar">
            Hər iki nüsxə tam eyni dəyişikliyi edirsə və həmin sətirlərə bir daha heç nə toxunmursa, sonrakı merge
            təmizdir və dublikat log-da eyni mesajlı iki commit-dən başqa heç nə ilə fərq edilmir.
          </Trap>
          <Trap title="Merge commit-i pick etmək">
            <Code>git cherry-pick -m 1 &lt;merge&gt;</Code> merge olunmuş branch-ın gətirdiyi hər şeyi bir commit-də
            sıxaraq köçürür. Branch-ın öz commit-ləri paylaşılmamış qalır, ona görə onu sonra merge etmək hamısını
            dublikat edir.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Təzə müvəqqəti qovluqda sabit ad və saatla real git, ona görə id-lər hər dəfə eynidir. cherry-pick-in çıxışı
            ilk sətrinə, patch-id-ninki patch id-nin ilk yeddi simvoluna qədər kəsilib.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu pull request-i approve edərdinmi? O, pick olunmuş fix-i release-də revert edir və iddia edir ki, release-i main-ə merge etmək onu orada da siləcək. Merge-dən sonra main-də f.txt-də nə var?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Base-dən bəri release cəmi heç nə dəyişməyib (pick, sonra revert), main isə b-ni b-fix edib. Three-way merge gördüyü yeganə dəyişikliyi saxlayır: main-in fix-ini. Onu main-dən silmək üçün main-də c2b007f-i revert et."
          />
          <Quiz
            filename="predict.sh"
            question="git cherry release-in main-də olmayan commit-lərini + və ya - ilə siyahılayır. Ən köhnədən başlayaraq nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Pick olunmuş fix - alır: main-də eyni patch id-li commit artıq var. Release notes + alır: main-də heç nə uyğun gəlmir. git cherry -v id-ləri və mesajları əlavə edir."
          />
          <Quiz
            filename="predict.sh"
            question="Eyni bir sətirlik fix faylının yuxarısında iki əlavə sətir olan release branch-ına pick olunur. Neçə fərqli patch id var?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="İki. Sətir nömrələrinə baxılmır, amma dəyişikliyin ətrafındakı üç kontekst sətri hash olunur və release-də onlara header-dəki y daxildir. Rebase və git cherry onda nüsxəni yeni iş kimi qəbul edir."
          />
        </div>
      </Section>
    </Article>
  )
}
