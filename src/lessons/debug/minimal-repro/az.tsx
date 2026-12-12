import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Narrowing a bug down". Technical terms (bug, repro, input, check, bisect, delta debugging,
 * Map, sku, cache, commit…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: '16 sətirdə bir bug',
    caption:
      'report() hər order sətri üçün bir olmaqla 16 element saymalıdır. 12-ci sətir təsadüfən p3 sku-sunu təkrar istifadə edir. Hələ heç kim bunun vacib olduğunu bilmir: sadəcə 16 sətir və səhv cəm var.',
  },
  {
    title: 'Əvvəlcə uğursuz olan check',
    caption:
      'fails() report-u işə salır və düzgün cavabla müqayisə edir. Repro buradan başlayır: millisaniyələrlə işlədə biləcəyin bəli-xeyr testi. 16 sətrin hamısı ilə: fail edir.',
  },
  {
    title: 'Yarıya bölmək ilişib qalır',
    caption:
      'Yarıların heç biri təkbaşına fail etmir. Bug-a hər yarıdan bir sətir lazımdır, ona görə adi binary search-ün gedəcəyi yer yoxdur. Bir çox real bug iki şeyin birlikdə olmasını tələb edir.',
  },
  {
    title: 'Əvəzində dörddə birini sil',
    caption:
      'shrink() hər dəfə bir hissəni silməyə çalışır. Yarılardan hər biri olmadan bug yox olur, ona görə daha xırda bölür. p4-dən p7-yə qədər silmək hələ də fail edir: o dörd sətir lazım deyildi.',
  },
  {
    title: 'Hələ də fail edəni saxla',
    caption:
      'Input indi 12 sətirdir və hələ də fail edir. Hər kəsmə sonrakı hər cəhdi ucuzlaşdırır. Sonra p8-dən p11-ə qədər silmək də fail edir.',
  },
  {
    title: 'Daha kiçik hissələr',
    caption:
      'Səkkiz sətir qalıb. Onların istənilən yarısını silmək pass edir, ona görə hissə ölçüsü yarıya düşür: p0 və p1-i silmək hələ də fail edir.',
  },
  {
    title: 'Daha iki kəsmə',
    caption:
      'p14 və p15-i silmək hələ də fail edir, sonra tək p2-ni silmək də. Hər uğurlu kəsmə haqqında oxumağı dayandıra biləcəyin bir sətirdir.',
  },
  {
    title: 'İki sətrə qədər',
    caption:
      'p13-ü silmək hələ də fail edir və iki sətir qalır. Onlardan hər hansı birini silmək bug-ı yox edir, deməli bu minimal repro-dur: qalanların heç biri gedə bilməz.',
  },
  {
    title: 'İndi bug aydındır',
    caption:
      'Eyni sku-lu iki sətir. new Map(...) hər key üçün bir entry saxlayır, ona görə ikinci p3 birincinin üzərinə yazır. Sku üzrə miqdarları toplayaraq düzəlt və bu iki sətri test kimi saxla.',
  },
]

export const legend = ['bu cəhdin kənarda qoyduğu', 'hələ input-dadır', 'check pass edir', 'check fail edir / səbəb', 'input və sayğac']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Minimal reproduction</Term> bug-ı hələ də göstərən ən kiçik input və ən az koddur. Ora mexaniki yolla
          çatırsan: “hələ də fail edirmi?” sualına cavab verən check yaz, sonra şeyləri sil və cavabın hələ də bəli
          olduğu hər silməni saxla. Başqa heç nə gedə bilməyəndə qalan şey adətən izahın özüdür.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Check">
            sürətli, avtomatik və deterministik. Əgər yalnız bəzən fail edirsə, əvvəlcə onu etibarlı et (seed-i, saatı,
            sıranı sabitlə), yoxsa hər nəticə küydür.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Bisect">
            fail edən yarını saxla. Bug-a bir şey səbəb olanda sürətlidir (log₂ n cəhd), məsələn tarixçədəki pis commit.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Hissələri silmək">
            bug-a iki şey birlikdə lazım olanda hər iki yarı pass edir. Getdikcə kiçilən hissələri silmək (delta
            debugging) yenə də minimal dəsti tapır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Nəyisə dəyişməzdən əvvəl fail edən check-i yaz. Sonradan o, sənin regression test-in də olur.',
            'Hər cəhd təmiz vəziyyətdən başlayır: yeni proses, təzə data, əvvəlki cəhddən qalmış cache yoxdur.',
            'Əvvəlcə input-u, sonra kodu kiçilt: bug yox olacaq həddə qədər çağırışları, option-ları və dependency-ləri sil.',
            '"Keçən həftə işləyirdi" üçün tarixçəni bisect et: git bisect run <check> ilk pis commit-i tapır.',
            'Qalan hər parça lazım olanda dayan. Sonra həmin parçaların toxunduğu kodu oxu.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Reproduce etmədən düzəltmək">
            Repro olmadan simptomu yox edən dəyişiklik təxmindir. Əvvəlcə check-i istə (və ya yaz); düzəlişin bug-ı
            düzəltdiyinin yeganə sübutu odur.
          </Trap>
          <Trap title="Flaky check-lər hər iki tərəfə yalan deyir">
            Bug beş işə salmadan birində görünürsə, bir uğurlu işləmə heç nə demir. Hər cəhdi bir neçə dəfə işlət və ya
            əvvəlcə təsadüfiliyi aradan qaldır.
          </Trap>
          <Trap title="Səhv şeyi kiçiltmək">
            Check başqa səbəbdən də fail edirsə (kəsilmiş input-da typo, çatışmayan sahə), shrinker məmnuniyyətlə həmin
            bug-ı tapır. Yalnız “fail etdi”-ni yox, error mesajını da yoxla.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunədəki shrink() delta debugging-in sadə versiyasıdır. fast-check kimi property-testing alətləri fail
            edən input-ları eyni cür kiçildir. <Code>node minimal-repro.js</Code> ilə, Node 20-də işlət.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bug-a 3 və 6-cı sətirlər birlikdə lazımdır. Adi bisect nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Yarıların heç birində həm 3, həm də 6 yoxdur, ona görə heç biri fail etmir və loop ilk bölgüdə heç nə öyrənmədən dayanır. Dərsdəki shrink() məhz buna görə yalnız yarıları saxlamaq əvəzinə daha kiçik hissələri silir."
          />
          <Quiz
            filename="predict.js"
            question="0-cı versiya işləyir, 63-cü yox. Hansı versiya tapılır, neçə işə salmadan sonra?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Hər işə salma sonuncu yaxşı və ilk pis versiya arasındakı aralığı yarıya bölür: 63 versiya üçün ⌈log₂ 63⌉ = 6 işə salma lazımdır. git bisect commit-lər üzərində məhz bunu edir."
          />
          <Quiz
            filename="predict.js"
            question="Bu repro script-i təsdiqləyərdinmi? İki sətir nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Eyni ['abc', 'de'] input-u əvvəlcə pass, sonra fail edir, çünki cache cəhdlər arasında vəziyyət saxlayır. Bu check-lə işləyən shrinker səhv nəticələr çıxarardı. Təsdiqləmə: hər cəhd üçün təzə cache (və ya proses) qur."
          />
        </div>
      </Section>
    </Article>
  )
}
