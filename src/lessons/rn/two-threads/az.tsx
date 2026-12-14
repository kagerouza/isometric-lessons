import type { StepCopy } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  LessonLink,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "The JS thread and the UI thread". Technical terms (JS thread, UI thread, frame, render,
 * onPress, setTimeout, timer, native driver, Animated…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İki thread',
    caption:
      'Komponentlərin JS thread-də işləyir. Çəkmə və toxunuş UI thread-dədir, o isə hər 16 ms-dən bir frame istəyir. Model hər thread-ə bir sıra tick verir.',
  },
  {
    title: 'Ağır render',
    caption:
      'Tick 3-dən 7-yə qədər JS thread bir uzun render ilə məşğuldur. JS eyni anda bir iş görür: bu vaxt sənin başqa heç bir kodun işləmir.',
  },
  {
    title: 'Toxunuş 4-də gəlir',
    caption:
      'UI thread barmağı tick 4-də dərhal görür. Amma onPress JavaScript-dir, ona görə toxunuş növbəyə düşür və JS thread-i gözləyir.',
  },
  {
    title: '8-də emal olunur',
    caption:
      'Render tick 7-dən sonra bitir, toxunuş tick 8-də işləyir. Dörd frame gec: istifadəçi cavab verməyən düymə hiss etdi.',
  },
  {
    title: 'JS animasiyası dayanır',
    caption:
      'JS-dən idarə olunan animasiya növbəti dəyəri hesablamaq üçün hər frame-də JS thread-ə ehtiyac duyur. Render gedərkən frame 3–7 tərpənmir: nöqtə yerində qalan frame-dir.',
  },
  {
    title: 'Native animasiya davam edir',
    caption:
      'Native driver ilə animasiya bir dəfə UI thread-ə verilir, sonra orada işləyir. JS thread eyni dərəcədə məşğuldur, amma hər frame tərpənir.',
  },
  {
    title: 'Real: 0 ms timer',
    caption:
      '2-ci hissə real işləyir. Timer 0 ms-ə qurulur, sonra 30 ms sinxron iş başlayır. Timer-in vaxtı çatıb, amma iş thread-i geri verəndə işləyə bilər.',
  },
  {
    title: 'Əvvəl sinxron iş, sonra timer',
    caption: 'İş hər dəfə əvvəl bitir. 0 ms timer “boşalan kimi” deməkdir, JS thread isə boş deyildi.',
  },
  {
    title: 'JS thread-i boş saxla',
    caption:
      'Toxunuşlar, JS animasiyaları və timer-lər JS-in gördüyü işin arxasında növbə gözləyir. Uzun işi hissələrə böl, animasiyaları native driver-ə köçür, render-ləri qısa saxla.',
  },
]

export const legend = [
  'indi işləyir / yoldadır',
  'gözləyir / sakit',
  'vaxtında / JS thread-dən kənarda',
  'JS thread bloklanıb / frame itdi',
  'boş',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          React Native app-ında iki vacib thread var. <Term>JS thread sənin JavaScript-ini işlədir</Term>: render-lər,
          effect-lər, event handler-lər, timer-lər. <Term>UI thread çəkir və toxunuşları qəbul edir</Term>, hər 16
          ms-dən bir frame istəyir. UI thread artıq əlində olanı çəkmək üçün JS-i gözləmir; amma sənin koduna ehtiyacı
          olan hər şey, məsələn toxunuşun <Code>onPress</Code>-i və ya JS animasiyasının növbəti dəyəri, JS thread
          boşalana qədər gözləyir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Eyni anda bir iş">
            JS thread bir işi sona qədər işlədir, sonra növbətini. Uzun render və ya böyük <Code>JSON.parse</Code> onun
            arxasında növbədə olan hər toxunuşu, timer-i və JS frame-ini saxlayır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Nə gözləyir">
            touch handler-lər, <Code>setTimeout</Code> callback-ləri, promise callback-ləri və{' '}
            <Code>useNativeDriver: false</Code> olan <Code>Animated</Code> animasiyaları.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Nə gözləmir">
            ScrollView-un sürüşməsi, native basma işığı və <Code>useNativeDriver: true</Code> olan <Code>Animated</Code>{' '}
            animasiyaları: başladıqdan sonra UI thread-də işləyirlər.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'JS thread-də bir neçə millisaniyədən uzun hər işi gözlənilən itmiş frame kimi qəbul et.',
            'opacity və transform animasiyaları üçün useNativeDriver: true işlət; o, məhz bu props-u dəstəkləyir.',
            'Uzun işi hər biri thread-i geri verən hissələrə böl (hissələr arasında setTimeout) və ya native koda köçür.',
            'UI cavab verməmiş onPress-də ağır işə başlama: əvvəl state-i yenilə, işi sonra gör.',
            'Real, yavaş Android telefonda performance monitor ilə ölç (JS və UI fps); laptopdakı simulator bunu gizlədir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="setTimeout(fn, 0) thread deyil">
            O, işi eyni thread-də sonraya keçirir. İşləyəndə yenə eyni qədər bloklayır (quiz 1).
          </Trap>
          <Trap title="Yaxşı görünən, amma cavab verməyən UI">
            JS məşğul olanda UI thread sürüşməyə və işıqlandırmağa davam edir, ona görə app canlı görünür. Düymə işığı
            görünür, sonra JS thread çatana qədər heç nə baş vermir.
          </Trap>
          <Trap title="Console nə göstərir">
            Jest altında telefon, UI thread və frame vaxtı yoxdur. 1-ci hissə modeldir: bir loop tick bir frame yerinə
            keçir və rəqəmlər millisaniyəni yox, ardıcıllığı göstərir. 2-ci hissə realdır: timer həqiqətən 30 ms sinxron
            işi gözləyir. Eyni “bir anda bir iş” qaydası{' '}
            <LessonLink course="js" slug="event-loop">
              event loop
            </LessonLink>{' '}
            dərsindədir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.jsx"
            question="Bu pull request-i approve edərdinmi? O, 30 ms-lik parse-ı setTimeout-a köçürür ki, “artıq toxunuşları bloklamasın”. Parse gözləyərkən toxunuş gəlir. Hansı ardıcıllıqla işləyirlər?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Parse əvvəl növbəyə düşüb, ona görə əvvəl işləyir və thread-i 30 ms saxlayır; toxunuş əvvəlki kimi onun arxasında gözləyir. setTimeout parse-ın nə vaxt başladığını dəyişdi, bloklayıb-bloklamadığını yox."
          />
          <Quiz
            filename="predict.jsx"
            question="Dərsdəki model: 12 frame, JS thread frame 2-dən 9-a qədər məşğuldur. Hər driver ilə neçə frame tərpənir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="JS-dən idarə olunan animasiya yalnız JS-in boş olduğu 4 frame-də tərpənir. Native olan UI thread-ə verilib və 12-sində də tərpənir."
          />
          <Quiz
            filename="predict.jsx"
            question="İş üç 10 ms-lik hissəyə bölünüb, hər biri növbətini setTimeout ilə planlayır. Toxunuş birinci hissədən dərhal sonra növbəyə düşür. Hansı ardıcıllıqla işləyirlər?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Hissə 1, sonra toxunuş, sonra hissə 2 və 3. Hər hissə thread-i geri verir və toxunuş hissə 2-dən əvvəl növbəyə düşüb, ona görə artıq bütün işi yox, ən çoxu bir hissəni gözləyir."
          />
        </div>
      </Section>
    </Article>
  )
}
