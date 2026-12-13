import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Force-pushing safely". Technical terms (force-push, lease, remote, ref, reflog, branch, commit,
 * amend, rebase, fetch, pull, push, alias…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir ortaq tarixçə',
    caption:
      'Sən a və b-ni push etdin, Ben clone etdi. Üç repo-nun hamısında eyni iki commit var və hər main b-yə işarə edir.',
  },
  {
    title: 'Ben c-ni push edir',
    caption:
      'Ben b-nin üstündə c qurur və push edir. Origin-in main-i c-yə keçir. Sənin origin/main-in hələ b deyir: fetch etməmisən.',
  },
  {
    title: 'Amend yeni commit yaradır',
    caption:
      'Sən b-nin mesajını dəyişirsən. Commit-lər dəyişə bilmir, ona görə amend parent-i a olan, yeni id-li b2 yazır. main-in b2-yə keçir; b geridə qalır.',
  },
  {
    title: 'Adi push rədd olunur',
    caption:
      'Origin-in main-i c-dədir, b2 isə onu saxlamır. Adi push branch-ı yalnız irəli aparır, ona görə origin imtina edir: fetch first.',
  },
  {
    title: 'Lease c-ni qoruyur',
    caption:
      '--force-with-lease deyir: üstündən yaz, amma yalnız origin-in main-i hələ origin/main-imin dediyi yerdədirsə, yəni b-də. O c-dədir, push rədd olunur: stale info.',
  },
  {
    title: 'Fetch lease-i tərpədir',
    caption:
      '"Ehtiyat üçün" edilən fetch c-ni yükləyir və origin/main-ini ona keçirir. Sən c-yə baxmamısan, amma lease indi remote ilə üst-üstə düşür.',
  },
  {
    title: '--force-if-includes yenə imtina edir',
    caption:
      'Bu flag həm də c-nin main-inin öz tarixçəsində (reflog-unda) olub-olmadığını yoxlayır. Yoxdur: c-ni fetch etdin, amma üstündə heç vaxt qurmadın. Yenə rədd.',
  },
  {
    title: 'Təkcə lease üstündən yazır',
    caption:
      'Təkbaşına --force-with-lease yalnız indi c deyən origin/main ilə müqayisə edir. Yoxlama keçir və origin-in main-i b2-yə sıçrayır. Ben-in c-si artıq origin-də yoxdur.',
  },
  {
    title: 'c indi yalnız Ben-dədir',
    caption:
      'origin/main b2 və a göstərir. Nə xəta, nə warning. c indi yalnız Ben-in clone-unda və sənin fetch etdiyin nüsxədə var. Force etməzdən əvvəl nəyi əvəz edəcəyinə bax.',
  },
]

export const legend = [
  'təzə yaradılıb, gəlib və ya tərpənib',
  'həmin repo-da saxlanan commit',
  'aktual ref',
  'risk altında və ya üstündən yazılmış iş',
  'köhnəlmiş ref / unreachable commit',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Adi push remote-un branch-ını yalnız irəli aparır: yeni commit köhnəni saxlamalıdır. Amend, rebase və reset
          yeni commit-lər yaradır, ona görə onları dərc etmək branch-ı əvəz etmək, yəni <Term>force-push</Term>{' '}
          deməkdir. Adi <Code>--force</Code> orada nə varsa əvəz edir. <Code>--force-with-lease</Code> əvvəlcə remote-un
          hələ <Code>origin/main</Code>-inin dediyi yerdə olduğunu yoxlayır, bu da səni yalnız o ref həqiqətən baxdığın
          şeyi əks etdirəndə qoruyur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="--force">
            remote branch-ı şərtsiz üstündən yazır. Sonuncu baxdığından bəri başqalarının push etdiyi commit-lər ondan
            xətasız, warning-siz yox olur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="--force-with-lease">
            remote branch sənin remote-tracking ref-inə bərabər deyilsə, imtina edir. İstənilən fetch, o cümlədən
            editor-un arxa planda işlətdiyi, həmin ref-i tərpədir və lease keçir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="--force-if-includes">
            (git 2.30+, lease ilə birgə) həm də remote-un commit-inin branch-ının reflog-unda olmasını tələb edir: onu
            sadəcə fetch etməyin yox, bir vaxt branch-ında saxlamağın lazımdır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Hələ heç nə silinməyib">
            üstündən yazılmış commit-lər onları saxlayan clone-larda və garbage collection-a qədər remote-da hələ var.
            Bərpa onları saxlayan kimisə tapmaq deməkdir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Başqalarının üzərində qurduğu branch-ı (main, release branch-ları) heç vaxt force-push etmə. O branch-ları server-də qoru.',
            'Ortaq feature branch-da adi --force yox, git push --force-with-lease --force-if-includes işlət. Onu alias kimi qur.',
            'Force etməzdən əvvəl nəyi əvəz edəcəyinə bax: fetch-dən sonra git log --oneline HEAD..origin/<branch>. Siyahıdakı hər şey remote-dan yox olacaq.',
            'Push rədd olunanda fetch et və remote branch-ın üstünə rebase et; sadəcə daha güclü flag ilə təkrarlama.',
            'Branch-ı yenidən yazanda onu bölüşən insanlara de ki, pull əvəzinə şüurlu şəkildə reset və ya rebase etsinlər.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Kimsə force edəndən sonra pull --rebase">
            Rebase hansı commit-lərin artıq upstream-də olduğunu təxmin etmək üçün remote-tracking ref-in reflog-unu
            işlədir (fork point). Özünün push etdiyin, sonra kiminsə force-push ilə sildiyi commit upstream-dəki kimi
            görünür, ona görə <Code>git pull --rebase</Code> onu branch-ından səssizcə atır. O, reflog-unda hələ var.
          </Trap>
          <Trap title="Açıq lease">
            <Code>--force-with-lease=main:&lt;id&gt;</Code> remote-da gözlədiyin commit-i adlandırır, ona görə heç bir
            fetch qaydanı dəyişə bilmir. Force-push edən script-lər bu formanı işlətməlidir.
          </Trap>
          <Trap title="push.default və HEAD">
            Səhv branch-dan <Code>git push -f origin HEAD:main</Code> main-i həmin branch ilə əvəz edir. Hər iki tərəfi
            açıq yaz və enter-ə basmazdan əvvəl yoxla.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Script real git ilə sənin repo-nu, origin adlı bare repo-nu və Ben-in clone-unu saxlayan müvəqqəti qovluqda,
            sabit saatla işləyir ki, id-lər hər dəfə eyni olsun. b və c-nin id-ləri eyni run-dan götürülüb.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu komanda alias-ını approve edərdinmi? Ben c-ni push edib; sən b-ni amend etmisən. origin/main-in log-u nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Alias-dakı fetch lease yoxlanmazdan dərhal əvvəl origin/main-i c-yə keçirir, ona görə lease həmişə üst-üstə düşür və alias --force qədər təhlükəlidir: Ben-in c-si origin-dən yox olur. --force-if-includes əlavə et və ya fetch-i çıxar."
          />
          <Quiz
            filename="predict.sh"
            question="Sən b2-ni Ben-in c-sinin üstündən force-push etdin. Ben pull --rebase işlədir. Onun log-u nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="c Ben-in branch-ından da yox olur. c-ni özü push etmişdi, ona görə o, onun origin/main reflog-undadır; rebase bunu c-nin artıq upstream-də olduğuna sübut sayır və onu ötürür. Onun clone-undakı git reflog onu hələ saxlayır."
          />
          <Quiz
            filename="predict.sh"
            question="Sənin force-push-undan sonra Ben fetch etmədən branch-ını yenidən push edir. Nə olur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Adi push rədd olunur, çünki origin-in main-i (b2) Ben-in tarixçəsində yoxdur. Ben bunu burada öyrənir; --force ilə cavab versə, yox olan sənin b2-n olacaq."
          />
        </div>
      </Section>
    </Article>
  )
}
