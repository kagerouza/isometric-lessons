import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "You might not need an effect". Technical terms (effect, render, state, props, key,
 * commit, frame, event handler…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'İlk render: Total 0-dan başlayır',
    caption:
      'App dörd child-ını render edir. Total cəmi state-də saxlayır və state 0-dan başlayır. Onu düzəldəcək effect hələ işləməyib, ona görə bu render səhv rəqəm qaytarır.',
  },
  {
    title: 'Sum 3-ü elə yerindəcə hesablayır',
    caption: 'Sum item-ləri render zamanı toplayır. Sinxronlaşdırmağa heç nə yoxdur: dəyər ilk dəfədən düzgündür.',
  },
  {
    title: 'Draft və Fresh "hi ana" ilə başlayır',
    caption:
      'Hər ikisi user prop-undan başlayan qaralama mesajı state-də saxlayır. Mount zamanı eyni şeyi göstərirlər. Fərq yalnız user dəyişəndə üzə çıxır.',
  },
  {
    title: 'Commit, sonra effect-lər',
    caption:
      'React DOM-a yazır: istifadəçi artıq "total 0" görür. Sonra effect-lər işləyir. Total setTotal(3)-ü növbəyə qoyur. Draft onsuz da olan dəyəri verir, ona görə React dayanır.',
  },
  {
    title: 'Total #2: sadəcə çatmaq üçün render',
    caption: 'Total 3-ü göstərmək üçün ikinci dəfə render olur. Sum bura bir render-lə çatdı; Total-a iki render və arada səhv frame lazım oldu.',
  },
  {
    title: 'Yeni props: items [1, 2, 3], user ben',
    caption: 'App yeni props ilə render olur. Total #3 hələ köhnə state-ini, 3-ü oxuyur. Sum #2 isə 6-nı birbaşa yeni item-lərdən hesablayır.',
  },
  {
    title: 'Draft #2: ben, amma "hi ana"',
    caption:
      'Eyni component, eyni yer, ona görə React onun state-ini saxlayır. Prop ben deyir, state isə hələ "hi ana" deyir. Onu sıfırlayacaq effect hələ işləməyib.',
  },
  {
    title: 'Fresh: yeni key, yeni component',
    caption:
      'Fresh-in key-i "ana" idi, indi "ben"-dir. React üçün bu başqa component-dir: köhnəsini state-i ilə birlikdə unmount edir və "hi ben" ilə başlayan yenisini mount edir.',
  },
  {
    title: 'Commit: ekranda iki səhv dəyər',
    caption:
      'Bu frame [1, 2, 3] üçün total 3, ben üçün isə "hi ana" göstərir. Sonra effect-lər işləyib setTotal(6) və setText("hi ben")-i növbəyə qoyur. Sum və Fresh artıq düzgündür.',
  },
  {
    title: 'Əlavə keçid: 4 + 3 render, 2 + 2-yə qarşı',
    caption:
      'Total #4 və Draft #3 çatmaq üçün render olur. Log-u say: effect variantları 4 və 3 dəfə render oldu, Sum və Fresh isə ikişər dəfə, üstəlik heç vaxt səhv dəyər göstərmədilər.',
  },
]

export const legend = ['indi render olur / DOM yazılır', 'bu keçiddə render olub', 'effect update növbəyə qoyub', 'boşdadır', 'ekranda səhv dəyər']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Effect React render-i commit etdikdən <em>sonra</em> işləyir. Effect sadəcə props və ya state-dən nəsə hesablayıb
          state-ə yazırsa, ondan əvvəlki render köhnə dəyərlə qurulub və istifadəçi o frame-i görə bilər. Sonra{' '}
          <Code>setState</Code> bunu düzəltmək üçün daha bir render istəyir. Əlavə render-in pulunu verirsən, arada da səhv
          frame alırsan.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Effect-də törənən state">
            Total cəmi state-ə köçürür. items-in hər dəyişməsi iki render-ə başa gəlir, birincisi isə köhnə cəmi göstərir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Render-də törənən dəyər">
            Sum <Code>items.reduce(…)</Code>-u render zamanı hesablayır. Bir render, həmişə düzgün. Bahalıdırsa,{' '}
            <Code>useMemo</Code>-ya bük, yenə render-in içində.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Key ilə sıfırlamaq">
            component-in state-i onun ağacdakı yerinə aiddir. Ona başqa <Term>key</Term> ver, React onu yeni component kimi
            görəcək: köhnə state atılır, yenisi başlanğıc dəyərindən başlayır.
          </KeyItem>
        </KeyList>
        <p>
          Log render-ləri modul səviyyəsində sayğacla sayır. İki prop dəyişikliyi ərzində effect variantları 4 və 3 dəfə,
          render və key variantları isə ikişər dəfə render oldu.
        </p>
      </Section>

      <Section title="Effect nə vaxt həqiqətən lazımdır">
        <p>
          Effect-lər React-dən <em>kənardakı</em> bir şeylə sinxronlaşmaq üçündür: subscription, timer, socket, DOM API,
          fetch (cleanup ilə, bax:{' '}
          <LessonLink course="react" slug="fetch-races">
            Effect-lərdə fetch yarışları
          </LessonLink>
          ). Kod yalnız props və state oxuyub state yazırsa, onun yeri render-dir. İstifadəçi nəsə etdiyi üçün baş verirsə
          (alış düyməsini basdı, formu göndərdi), onun yeri həmin event handler-dir.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Dəyər props və ya state-dən hesablana bilirsə, onu render zamanı hesabla. Saxlama.',
            'Yalnız törənən dəyərlə setState çağıran effect əlavə render-ə başa gəlir və bir köhnəlmiş frame göstərir.',
            'id dəyişəndə component-in bütün state-ini sıfırlamaq üçün ona key={id} ver. Tək bir hissəni düzəltmək üçün əvvəlki prop-u saxla və render zamanı müqayisə et.',
            'İstifadəçi hərəkətinin yaratdığı məntiq event handler-ə aiddir, handler-in yazdığı state-i izləyən effect-ə yox.',
            'State yazan, o da başqa effect-i işə salan effect zəncirləri hər halqa üçün bir render edir. Növbəti state-in hamısını bir yerdə hesabla.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="useEffect + setState test-lərdə zərərsiz görünür">
            Test-lər adətən son DOM-u yoxlayır, o da sonda düzgündür. Əlavə render və səhv frame yalnız titrəmə kimi, ağır
            hesablamada isə ləng yazı kimi üzə çıxır.
          </Trap>
          <Trap title="Key bütün alt ağacı sıfırlayır">
            Key verilmiş component-in altındakı hər child da yenidən mount olur, effect-ləri yenidən işləyir. Key-i yeni
            kimlik həqiqətən təzə başlanğıc deməkdirsə işlət (başqa istifadəçinin profili, başqa chat), bir sahəni düzəltmək
            üçün yox.
          </Trap>
          <Trap title="Eyni dəyər, əlavə render yoxdur">
            Mount zamanı Draft-ın effect-i onsuz da olan dəyəri verir, ona görə React dayanır. Xərc yalnız prop həqiqətən
            dəyişəndə görünür, yəni məhz istifadəçinin baxdığı anda.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Effect zənciri: bir klikdən sonra nə log olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Klik card-ı yazır və bir dəfə render edir. Sonra card effect-i gold-u yazır, bu da yenidən render edir; gold effect-i round-u yazır və üçüncü render olur. gold və round-u klik handler-ində hesablasaydın, bir render olardı."
          />
          <Quiz
            question="Key ilə tab dəyişmək: nə log olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Hər key başqa component-dir. b-yə keçid a sayğacını unmount edib yenisini mount edir, ona görə init yenidən işləyir. a-ya qayıdış daha bir yeni sayğac mount edir: əvvəlki 1 itib, çünki state key sətrinə yox, component instance-ına aiddir."
          />
          <Quiz
            question="Pull request fullName-i useEffect ilə sinxron saxlayır. Bunu təsdiqləyərdinmi?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Yox. Hər prop dəyişikliyi iki render-ə başa gəlir və birincisi köhnə adı göstərir: mount-da boş başlıq, props artıq Grace Hopper deyəndə bir anlıq Ada Lovelace. Render-də const full = first + ' ' + last; cəmi iki render verir və heç vaxt səhv frame göstərmir."
          />
        </div>
      </Section>
    </Article>
  )
}
