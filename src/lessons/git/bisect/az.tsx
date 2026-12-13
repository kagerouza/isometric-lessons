import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Finding the bad commit with bisect". Technical terms (bisect, commit, test, script, binary
 * search, checkout, detached HEAD, merge, build, revert…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Səkkiz commit, bir bug',
    caption:
      'main-də səkkiz commit. Onlardan biri app-ın total=-1 çap etməsinə səbəb olub, hansı olduğunu heç kim bilmir. c1-in qaydasında olduğu məlumdur; ən yenisi c8 sınıqdır.',
  },
  {
    title: 'Bəli və ya xeyr deyən test',
    caption:
      'bisect-ə commit yaxşı olanda 0, pis olanda 1 ilə çıxan script lazımdır. Bu script app.txt-də sınıq total varsa fail olur.',
  },
  {
    title: 'Ortadan başla',
    caption:
      'bisect start pis commit (HEAD) və yaxşı commit (HEAD~7) qəbul edir. Aradakı altı commit-dən hər biri günahkar ola bilər, ona görə git ortaya yaxın birini checkout edir: c4.',
  },
  {
    title: 'c4 yaxşıdır',
    caption:
      'bisect run test-i c4-də işlədir: keçir. Deməli c2 və c3 də yaxşıdır, bug c5-c8 arasındadır. Bir test-dən sonra aralığın yarısı getdi.',
  },
  {
    title: 'c6 pisdir',
    caption:
      'Sonra git c4 ilə c8 arasındakı c6-nı checkout edir. Test fail olur. İndi ilk pis commit c5 və ya c6-dır, c7 artıq önəmli deyil.',
  },
  {
    title: 'c5 yaxşıdır: c6 edib',
    caption:
      'c5 keçir, deməli test-in fail olduğu ilk commit c6-dır. Yeddi əvəzinə üç test run-ı, git isə oxunmalı commit-in adını deyir.',
  },
  {
    title: 'Olduğun yerə qayıt',
    caption:
      'bisect reset main-ə qaytarır. Hökm yalnız test qədər yaxşıdır: test toxunduğu hər commit-də bu bug üçün, və yalnız bu bug üçün fail olmalıdır.',
  },
]

export const legend = [
  'checkout olunub və indi test olunur',
  'hələ test olunmayıb / test script-i',
  'test edilib: yaxşı',
  'test edilib: pis / ilk pis commit',
  'test-siz kənarlaşdırılıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>git bisect</Term> tarixçə üzərində binary search-dür. Ona hər şeyin sınıq olduğu bir commit və işlədiyi
          bir commit ver. O, aradakı ortadakı commit-i checkout edir və soruşur: yaxşı, yoxsa pis? Hər cavab qalanın
          yarısını kənarlaşdırır, ona görə min commit-ə təxminən on test lazımdır. <Code>git bisect run</Code> ilə sənin
          yerinə script cavab verir: yaxşı üçün 0, pis üçün 1-dən 127-yə qədər, “bunu test edə bilmirəm” üçün 125.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Aralığı yarıya böl">
            bisect ortadakı commit-i test edir, heç vaxt hamısını yox. Yeddi namizəd üç test aldı; 64 altı alır. Xərc
            commit sayının loqarifmi ilə artır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Yaxşı ondan əvvəlki hər şey deməkdir">
            bisect tarixçənin yaxşı, yaxşı, …, pis, pis getdiyini fərz edir: bir dəfə sınandan sonra sınıq qalır. Gəlib
            gedən bug bu fərziyyəni pozur və səhv cavab verir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Test qərar verir">
            bisect script-ə tam güvənir. O başqa səbəbdən (olmayan fayl, build xətası, flaky şəbəkə çağırışı) fail olsa,
            bisect sənin bug-ını yox, həmin xətanı izləyir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Test edə bilmədiyini atla">
            exit 125 və ya <Code>git bisect skip</Code> commit-i kənarda qoyur. Cavab atlanmış commit-in yanındadırsa,
            bisect təxmin etmək əvəzinə bütün namizədləri siyahılayır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Əvvəlcə test-i yaz və əl ilə yoxla: o, yaxşı commit-də keçməli, pis commit-də fail olmalıdır.',
            'Test-i yalnız bu bug üçün fail et. Fail ola biləcək başqa hər şey (build, setup, köhnə feature-lər) 125 ilə çıxmalıdır.',
            'Test script-ini repository-dən kənarda və ya untracked saxla ki, köhnə commit-ləri checkout etmək onu dəyişməsin və ya silməsin.',
            'bisect-in adını dediyi commit-i oxu və təsdiqlə: onu main-də revert etmək bug-ı düzəldirmi?',
            'Həmişə git bisect reset ilə bitir, yoxsa tarixçənin ortasında detached HEAD-də qalırsan.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Merge-lər cavabı çətinləşdirir">
            Merge-li tarixçədə ilk pis commit iki parent-i ayrı-ayrılıqda qaydasında olan merge ola bilər: bug onların
            necə birləşməsindədir. bisect merge-in adını deyəcək, düzəliş isə heç bir branch-ın özündə deyil.
          </Trap>
          <Trap title="Kiçik commit-lər daha yaxşı cavab verir">
            bisect yalnız commit-i göstərə bilər. Həmin commit 2000 sətirlik “misc changes”-dirsə, yenə də onun içində
            axtarmalısan. bisect-i faydalı edən kiçik, işlək commit-lərdən ibarət tarixçədir.
          </Trap>
          <Trap title="Good və bad-dən başqa terminlər">
            <Code>git bisect start --term-old=fast --term-new=slow</Code> yalnız bug-ları yox, bir şeyin nə vaxt
            dəyişdiyini axtarır, məsələn, səhifəni yavaşladan commit-i.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Təzə müvəqqəti qovluqda sabit ad və saatla real git, ona görə id-lər hər dəfə eynidir. Nümunə bisect-in 40
            simvollu id-lərini <Code>sed</Code> ilə qısaldır və run-ın çıxışını hökmündən sonra kəsir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu bisect-ə əsaslanan fix-i approve edərdinmi? Təklif olunan test-ə yalnız c7-dən mövcud olan feature da lazımdır. bisect hansı commit-i günahlandırır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. c7-dən əvvəlki hər commit test-dən bug-a görə yox, step 7 olmadığı üçün keçmir, ona görə bisect yaxşı dediyin commit-dən sonrakı ilk commit-i, c2-ni günahlandırır. Test yoxlaya bilmədikdə 125 ilə çıxmalı və yalnız total=-1 üçün fail olmalıdır."
          />
          <Quiz
            filename="predict.sh"
            question="64 commit, bir bug. bisect test-i neçə dəfə işlədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Altı. Yaxşı və pis commit arasında 62 commit var və hər test namizədləri yarıya bölür: 62 → 31 → 15 → 7 → 3 → 1 → 0. Onları bir-bir yoxlamaq 62 run çəkə bilərdi."
          />
          <Quiz
            filename="predict.sh"
            question="c5 test edilə bilmir, ona görə script orada 125 ilə çıxır. bisect run nə ilə bitir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="c4 yaxşı, c6 pisdir, aralarındakı yeganə commit isə atlanıb. Bug c5 və ya c6 ilə gəlib və bisect təxmin etmək əvəzinə bunu deyir. c5-i əl ilə test et və ya hər ikisini oxu."
          />
        </div>
      </Section>
    </Article>
  )
}
