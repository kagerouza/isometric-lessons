import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "The box model, measured". Technical terms (box, content, padding, border, margin,
 * box-sizing, content-box, border-box, offsetWidth, clientWidth, transform, layout…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'width content-i ölçür',
    caption:
      'İki box, hər ikisi 200px enində. Default olaraq box-sizing content-box-dır, ona görə width: 200px yalnız content sahəsinin, mətnin yerləşdiyi yerin enidir.',
  },
  {
    title: 'Padding onun xaricinə gedir',
    caption:
      'padding: 20px content-in ətrafına, hər iki tərəfə əlavə olunur. Content 200px qalır, ona görə hər box indi padding kənarından padding kənarına 240px-dir.',
  },
  {
    title: 'Border onun da xaricinə gedir',
    caption: 'border: 5px hər tərəfə daha 5px əlavə edir: 5 + 20 + 200 + 20 + 5 = 250px. 200-ə heç nə toxunmayıb.',
  },
  {
    title: 'Margin box-dan kənardadır',
    caption:
      'margin: 10px border-in ətrafındakı boşluqdur, box-un hissəsi deyil. Heç bir width ölçüsü onu daxil etmir; o, yalnız qonşuları itələyir.',
  },
  {
    title: 'border-box width-in bitdiyi yeri dəyişir',
    caption:
      'box-sizing: border-box width-i border box-un eni edir. 200px indi padding və border-i də daxil edir, content isə qalan qədər kiçilir: 200 − 50 = 150px.',
  },
  {
    title: 'getComputedStyle: 200px',
    caption: 'content-box üçün getComputedStyle width-i 200px kimi göstərir: content-in eni, tam elan olunduğu kimi.',
  },
  {
    title: 'offsetWidth: border box',
    caption: 'offsetWidth border kənarından border kənarına ölçür: 250. Bu, layout ölçüsündən yuvarlaqlaşdırılmış tam ədəddir.',
  },
  {
    title: 'clientWidth: padding box',
    caption:
      'clientWidth border-i (və varsa scrollbar-ı) çıxarır: 240, padding kənarından padding kənarına. Bu, border-in içindəki yerdir.',
  },
  {
    title: 'getBoundingClientRect: gördüyün',
    caption:
      'Rect də border box-dur, 250, amma ekranda çəkildiyi kimi: transform-lardan sonra və yuvarlaqlaşdırılmadan. Transform olmayanda offsetWidth ilə üst-üstə düşür.',
  },
  {
    title: 'border-box yenə 200px göstərir',
    caption:
      'getComputedStyle ikinci box-a da 150px yox, 200px verir. O, width-i box-sizing-in verdiyi mənada göstərir, burada isə bu, border box-dur.',
  },
  {
    title: 'Qalanları da onunla kiçilir',
    caption:
      'offsetWidth və rect elan olunmuş 200-dür. clientWidth iki 5px border-i çıxarır: 190. Ölçülərin mənası dəyişmədi; box dəyişdi.',
  },
  {
    title: 'Hər rəqəmin öz kənarı var',
    caption:
      'offsetWidth və rect border kənarında, clientWidth padding kənarında dayanır. width content kənarında və ya border kənarında dayanır, hansı olduğunu box-sizing seçir.',
  },
]

export const legend = ['width / indi ölçülən', 'content', 'padding', 'border, əvvəlki log-lar']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Hər box dörd iç-içə düzbucaqlıdır: <Term>content</Term>, onun ətrafında <Term>padding</Term>, sonra{' '}
          <Term>border</Term>, xaricdə isə <Term>margin</Term>. <Code>width</Code> bu düzbucaqlılardan birinin ölçüsünü
          təyin edir, <Code>box-sizing</Code> isə hansının olduğunu deyir: content box (default) və ya border box. Hər
          ölçmə API-si də sabit bir düzbucaqlını oxuyur. Hər rəqəmin hansı kənarda dayandığını bilsən, hesab aradakı
          qatları toplamaqdan ibarətdir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="content-box">
            <Code>width</Code> content-dir. Padding və border onun xaricinə əlavə olunur: ekranda 200 + 2 × 20 + 2 × 5 =
            250 px.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="border-box">
            <Code>width</Code> border box-dur. Padding və border ondan çıxılır: content 200 − 50 = 150 px alır, box isə
            ekranda 200 px-dir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Ölçmə">
            <Code>offsetWidth</Code> və <Code>getBoundingClientRect().width</Code>: border box. <Code>clientWidth</Code>:
            padding box, scrollbar çıxılmaqla. <Code>getComputedStyle().width</Code>: <Code>box-sizing</Code>-in
            adlandırdığı box. Heç biri margin-i daxil etmir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'content-box: görünən en = width + padding-left + padding-right + border-left + border-right.',
            'border-box: görünən en = width, content = width − padding − border, heç vaxt 0-dan az deyil.',
            'offsetWidth tam ədəddir (yuvarlaqlaşdırılmış); getBoundingClientRect() kəsrlidir və transform-ları daxil edir.',
            'clientWidth border və scrollbar-ları çıxarır, inline box-lar üçün isə 0-dır.',
            'Margin-lər bu rəqəmlərin hamısından kənardadır; onlar yalnız box-u və qonşularını yerindən tərpədir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="border-box-un aşağı həddi var">
            Padding və border birlikdə <Code>width</Code>-dən çox olsa, content sıfırdan aşağı düşə bilməz, ona görə box
            təyin etdiyin width-dən böyüyür.
          </Trap>
          <Trap title="transform rect-i dəyişir, layout-u yox">
            <Code>transform: scale(2)</Code> <Code>getBoundingClientRect()</Code>-i iki dəfə artırır, amma{' '}
            <Code>offsetWidth</Code>, <Code>clientWidth</Code> və box-un axında tutduğu yer eyni qalır.
          </Trap>
          <Trap title="Adi reset">
            <Code>*, *::before, *::after {'{'} box-sizing: border-box {'}'}</Code> <Code>width: 50%</Code> və padding-in
            container-in yarısına sığmasını təmin edir, ona görə stylesheet-lərin çoxu bununla başlayır.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            Nümunə 800 × 600 viewport-da, DPR 1 və default 8 px body margin ilə işləyir. Çıxışdakı iki boşluqlu girinti
            log olunan sətirlərin özünə aiddir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="border-box tag 30px enindədir, hər tərəfdə 20px padding və 2px border var. offsetWidth nədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Təkcə padding və border 2 × 20 + 2 × 2 = 44px edir, bu da 30px width-dən çoxdur. Content mənfi ola bilməz, ona görə 0 olur və border box 44-ə qədər böyüyür."
          />
          <Quiz
            filename="predict.html"
            question="Box iki dəfə böyüdülüb. offsetWidth və rect nə deyir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="offsetWidth layout ölçüsüdür: 100 + 2 × 10 = 120. getBoundingClientRect transform-dan sonra çəkiləni ölçür: 240."
          />
          <Quiz
            filename="predict.html"
            question="width 100.6px-dir, border 1px. offsetWidth və rect-in eni nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Border box təxminən 102.6px-dir. Layout ölçüləri 1/64 px addımlarla saxlayır, ona görə rect 102.59375 göstərir, offsetWidth isə onu tam ədəd 103-ə yuvarlaqlaşdırır."
          />
        </div>
      </Section>
    </Article>
  )
}
