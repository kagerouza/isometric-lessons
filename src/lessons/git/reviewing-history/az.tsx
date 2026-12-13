import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Reviewing a rewritten branch". Technical terms (branch, commit, review, patch, diff, tag,
 * rebase, squash, amend, force-push, blame, pull request, merge base…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Review etdiyin branch',
    caption:
      'AI agent üç commit-li branch açdı: test-lər, 100-lük fee limiti, docs. Sən oxuyub approve etdin. reviewed adlı tag məhz oxuduğun şeyi işarələyir.',
  },
  {
    title: '"Rebase etdim, dəyişiklik yoxdur"',
    caption:
      'Agent branch-ı yenidən yazır və force-push edir, guya yalnız rebase edib. Burada main-dən yenidən başlayır; ai branch-ı review etdiyin commit-ləri geridə qoyur.',
  },
  {
    title: 'Üç yeni commit',
    caption:
      'Eyni üç addımı yenidən commit edir. Biri tam eyni deyil: limit indi 1000-dir. Commit mesajı və docs hələ 100 deyir.',
  },
  {
    title: 'Hər id yenidir',
    caption:
      'Üç commit-in hamısının id-si yenidir, hətta məzmunu eyni olan ikisinin də: commit-in id-si parent-i və tarixləri də əhatə edir. id-ləri müqayisə etmək heç nə demir.',
  },
  {
    title: 'range-diff commit-ləri cütləşdirir',
    caption:
      'range-diff iki versiyanı commit-commit, patch-lərinə görə müqayisə edir. = eyni dəyişiklik deməkdir. Amma cap fee < silinib və > əlavə olunub kimi görünür, sanki əvəz olunub.',
  },
  {
    title: 'Dəyişəni cütləşdir',
    caption:
      'Fərqlənən kiçik patch-lər range-diff-ə əlaqəsiz görünür. --creation-factor-u artırmaq onları yenə də cütləşdirir: ! dəyişikliyi dəyişdirilmiş commit-i işarələyir.',
  },
  {
    title: 'Diff-lərin diff-i',
    caption:
      '!-in altında iki patch-in diff-i gəlir: -+cap = 100 review olunmuş patch-də idi, ++cap = 1000 yenisindədir. Yenidən review etməli olduğun sətir budur, yalnız bu.',
  },
]

export const legend = [
  'təzə yaradılıb və ya tərpənib',
  'həmin versiyadakı commit',
  'ref / eyni qalan commit',
  'review-un görmədiyi dəyişiklik',
  'cütsüz: silinmiş və ya əlavə olunmuş görünür',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Review bir dəst commit-i approve edir. Branch yenidən yazılıb (rebase, squash, amend) force-push olunanda hər
          commit yeni id alır, pull request səhifəsi isə yalnız main-ə qarşı son diff-i göstərir, o da böyük ola bilər.
          Sənə lazım olan <em>review etdiyin</em> ilə <em>indi orada olan</em> arasındakı fərqdir.{' '}
          <Code>git range-diff</Code> məhz bunu verir: köhnə commit-ləri yeniləri ilə patch-lərinə görə cütləşdirir və{' '}
          <Term>diff-lərin diff-ini</Term> göstərir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="= eyni">
            cütün patch-ləri eynidir. Yeni id-lər, eyni dəyişiklik: yenidən oxumağa heç nə yoxdur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="! dəyişib">
            patch dəyişdirilib. Altında <Code>-+</Code> / <Code>++</Code> ilə başlayan sətirlər əlavə olunmuş sətrin
            əvvəlki və sonrakı halıdır; <Code>--</Code> / <Code>+-</Code> silinmiş sətirlərdir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="< və >">
            yalnız köhnə və ya yalnız yeni versiyada olan commit. Çox dəyişmiş kiçik commit ikisi kimi də görünə bilər;{' '}
            <Code>--creation-factor=100</Code> daha həvəslə cütləşdirir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Digər alətlər">
            <Code>git diff -w</Code> yalnız boşluq dəyişikliklərini gizlədir, <Code>git blame -w</Code> reindent-lərin
            arxasından əsl müəllifə baxır, <Code>git log -L</Code> isə yalnız bir sətir aralığına toxunan commit-ləri
            göstərir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Approve etməzdən əvvəl review etdiyini işarələ (tag, və ya commit id-ni qeyd et) ki, sonra onunla müqayisə edə biləsən.',
            'Force-push-dan sonra git range-diff reviewed...branch işlət (əvvəlcə fetch et). Yalnız ! ilə işarələnmiş cütləri və cütsüz qalanları yenidən review et.',
            '"Rebase etdim, dəyişiklik yoxdur"-a güvənmə. Rebase məzmun dəyişsə də, dəyişməsə də hər commit-ə yeni id verir; hansının dəyişdiyini range-diff deyir.',
            'Formatlamanı git diff -w ilə review et ki, əsl dəyişiklik yüzlərlə boşluq sətri arasında gizlənə bilməsin; formatlamanı ayrıca commit-də istə.',
            'Sətri kimin yazdığını soruşanda git blame -w (köçürülmüş kod üçün -M / -C) və ya sətrin bütün tarixçəsi üçün git log -L işlət.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Üç nöqtə, üç arqument">
            <Code>git range-diff A...B</Code> <Code>A</Code> və <Code>B</Code>-nin merge base-dən sonrakı commit-lərini
            müqayisə edir. İki versiya arasında main tərpənibsə, üç arqumentli formanı,{' '}
            <Code>git range-diff main reviewed ai</Code>-ni işlət ki, main-in yeni commit-ləri branch-ın hissəsi kimi
            görünməsin.
          </Trap>
          <Trap title="Pull request səhifəsi unudur">
            Hosting saytları “force-pushed from abc to def” və müqayisə linki göstərir. O link iki branch ucunu bütöv
            tree kimi müqayisə edir, ona görə main-in gətirdiklərini də göstərir; commit-commit görünüş range-diff-dir.
          </Trap>
          <Trap title="ignoreRevsFile">
            Böyük formatlama commit-ini <Code>.git-blame-ignore-revs</Code>-ə yazıb <Code>--ignore-revs-file</Code> (və
            ya <Code>blame.ignoreRevsFile</Code>) ilə ötürmək olar ki, blame onu hamı üçün ötürsün.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Script real git ilə müvəqqəti repo-da, sabit saatla işləyir ki, id-lər hər dəfə eyni olsun.{' '}
            <Code>save</Code> fayl yazan, add və commit edən kiçik köməkçidir. Buradakı agent script ilə simulyasiya
            olunub.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu pull request-i approve edərdinmi? Deyir ki, yalnız config fayllarını reindent edir. git diff -w --stat nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Boşluqlar nəzərə alınmayanda reindent olunmuş hər fayl çıxır və bir əsl dəyişiklik qalır: fee.cfg limiti 100-dən 1000-ə qaldırır. Adi diff-də o sətir reindent olunmuşların arasında gizlənir."
          />
          <Quiz
            filename="predict.sh"
            question="Ben fee.cfg-ni reindent etdi. Hər blame cap sətrinin müəllifi kimi kimi göstərir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Adi blame sətrə toxunan sonuncu commit-i, Ben-in reindent-ini göstərir. -w boşluq dəyişikliklərinə məhəl qoymur və dəyəri əslində seçən Ana-nın commit-inə qayıdır."
          />
          <Quiz
            filename="predict.sh"
            question="Üç commit fee.cfg-ni dəyişir. log -L 2-ci sətir üçün hansılarını göstərir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="log -L bir sətir aralığını tarixçə boyunca geri izləyir və yalnız onu dəyişən commit-ləri, ən yenisi birinci, göstərir. raise rate yalnız 1-ci sətrə toxundu, ona görə ötürülür."
          />
        </div>
      </Section>
    </Article>
  )
}
