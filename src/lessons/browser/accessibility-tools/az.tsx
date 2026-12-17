import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Accessibility tools". Technical terms (accessibility tree, role, name, focusable, screen
 * reader, label, aria-label, contrast, AA…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Əsl button',
    caption: 'Elementi seç və Accessibility bölməsini aç. <button>-un role-u button-dur, name-i mətnindən götürülür və focusable-dır: screen reader “Save, button” deyir.',
  },
  {
    title: 'Click handler-i olan div',
    caption: 'Button kimi görünür və siçanla işləyir. Ağac generic deyir, name yoxdur və focusable deyil: screen reader basıla bilən heç nə elan etmir.',
  },
  {
    title: 'Tab onu ötür',
    caption: 'Yuxarıdan iki dəfə Tab bas: birincisi Save-ə, ikincisi email sahəsinə düşür. Div-ə heç vaxt çatılmır, ona görə klaviatura istifadəçisi heç nə ala bilmir.',
  },
  {
    title: 'Label-siz input',
    caption: 'Email sahəsi name-i olmayan focusable textbox-dur. Screen reader “edit text” deyir və içinə nə yazmaq lazım olduğu barədə heç nə demir.',
  },
  {
    title: 'Label ona name verir',
    caption: 'Input-u <label>-ə bükmək (və ya id-sinə işarə edən for=) label mətnini onun name-i edir. Bölmə name-in haradan gəldiyini Computed Properties altında göstərir.',
  },
  {
    title: 'Name-siz ikon button-u',
    caption: 'Yalnız SVG saxlayan <button>-un role-u düzdür və focusable-dır, amma mətni yoxdur, deməli name-i də yoxdur. Screen reader sadəcə “button” deyir.',
  },
  {
    title: 'aria-label ona ad verir',
    caption: 'aria-label="Close" ikon button-una görünən mətn olmadan name verir. Bölmə indi name: Close göstərir və screen reader “Close, button” deyir.',
  },
  {
    title: 'Contrast: ağ üzərində #aaa uğursuzdur',
    caption: 'Styles-da rəng nümunəsinin üstünə gəl, picker contrast ratio-nu göstərir. Ağ üzərində #aaa 2.32:1-dir; adi mətnə AA üçün 4.5:1 lazımdır. Çox istifadəçi bunu günəş altında oxuya bilmir.',
  },
  {
    title: 'Contrast: teal üzərində ağ keçir',
    caption: '.btn rəngləri 4.77:1 verir, 4.5:1-dən yuxarı. Yoxlayıcı mətnin arxasındakı background rəngini oxuyur; şəkil və ya gradient üzərində bacarmır, onları gözlə yoxla.',
  },
]

export const legend = ['indi işdədir', 'sakit duran markup', 'role-u və name-i var, keçir', 'role yox, name yox, uğursuz', 'ötürülüb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Screen reader sənin piksellərini və ya event listener-lərini görmür. O, brauzerin HTML-dən qurduğu{' '}
          <Term>accessibility tree</Term>-ni oxuyur: hər element üçün role, name və bir neçə state. Elementin role-u yoxdursa,
          onu işlətmək olmur; name-i yoxdursa, onu başqalarından ayırmaq olmur; focusable deyilsə, klaviatura ona çata bilmir.
          DevTools bu ağacı göstərir və rəng contrast-ını yoxlayır, beləliklə screen reader quraşdırmadan dörd problemin
          hamısını tuta bilərsən. Ağacın necə qurulduğu Web kursunun{' '}
          <LessonLink course="web" slug="accessibility-tree">
            accessibility tree
          </LessonLink>{' '}
          dərsindədir; bu dərs onu göstərən alətlər haqqındadır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Role">
            elementin nə olduğu: button, link, textbox, heading. generic “qutu” deməkdir: basılacaq heç nə yoxdur.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Name">
            onun necə adlandığı; mətndən, label-dən, alt-dan, aria-labelledby və ya aria-label-dən hesablanır. Bölmə hansı
            mənbənin qalib gəldiyini göstərir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="State-lər">
            focusable, disabled, checked, expanded, required. Onu Tab sırasına salan focusable-dır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Contrast">
            mətnlə onun background-u arasındakı nisbət. AA adi mətn üçün 4.5:1, böyük mətn üçün 3:1 tələb edir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Accessibility bölməsini oxumaq">
        <p>
          Elements-də node seç və Styles-ın yanındakı <Term>Accessibility</Term> tab-ını aç. Yuxarıda node-un accessibility
          tree-dəki yeri görünür; altında <Term>Computed Properties</Term> name-i brauzerin yoxladığı hər mənbə ilə
          (aria-labelledby, aria-label, label, məzmun, title) və hansını işlətdiyi ilə, sonra role-u və state-ləri sadalayır.
          Bütün səhifəni screen reader kimi gəzmək üçün tam səhifə ağacını aç (Elements panelinin yuxarısındakı insan ikonu).
          Contrast üçün Styles-da rəng nümunəsinə klik et: picker AA və AAA üçün işarə və ya xaçla nisbəti göstərir, rəng
          sahəsindəki iki xətt keçən rənglərin harada başladığını işarələyir. Lighthouse və Issues paneli eyni yoxlamaları
          bütün səhifə üzrə aparır.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Klik olunan hər şey <button> və ya <a href> olmalıdır: role, name, focus və Enter/Space pulsuz gəlir.',
            'Hər input-a name lazımdır: <label>, görünən mətn yoxdursa aria-label. Placeholder label deyil.',
            'Yalnız ikonlu button-lara aria-label (və ya vizual gizlədilmiş mətn) lazımdır.',
            'Boz rəngi ship etməzdən əvvəl contrast-ı rəng picker-ində yoxla: əsas mətn üçün 4.5:1, böyük mətn üçün 3:1.',
            'Hər yeni ekranı Tab ilə keç: ona çata bilmirsənsə və ya focus-un harada olduğunu görmürsənsə, klaviatura istifadəçisi də görmür.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="role=button button-un yalnız yarısıdır">
            Quiz 1 <Code>role="button"</Code> və <Code>tabindex="0"</Code> əlavə edir və bölmə indi əsl button kimi
            oxunur. Amma div Enter və ya Space-də yenə click atmır; key handler əlavə etməli olardın.{' '}
            <Code>&lt;button&gt;</Code> bunların hamısını edir.
          </Trap>
          <Trap title="Placeholder name-i yox olur">
            Başqa heç nə olmayanda ağac placeholder-i name kimi işlədir (quiz 2), ona görə bölmə qaydasında görünür. İstifadəçi
            yazmağa başlayan kimi mətn yox olur və bir çox screen reader onu label yox, ipucu kimi qəbul edir.
          </Trap>
          <Trap title="alt=&quot;&quot; unutqanlıq yox, qərardır">
            alt-ı olmayan şəkil ağacda name-siz durur; screen reader-lər fayl adını oxuya bilər. <Code>alt=""</Code> onu
            dekorativ kimi işarələyir və ağacdan çıxarır. Birini qəsdən seç.
          </Trap>
          <Trap title="Console-un göstərdiyi">
            Nümunə localhost:5300-də xidmət olunan kiçik saytdır və headless Edge-də açılır. <Code>page.ax()</Code>{' '}
            <Code>Accessibility.getFullAXTree</Code>-ni, bölmənin göstərdiyi ağacı oxuyur və role, name və focusable-ı çap
            edir; driver elementin öz sətrini saxlayır. <Code>page.contrast()</Code> background-u{' '}
            <Code>CSS.getBackgroundColors</Code>-dan, mətn rəngini computed style-dan götürür, rəng picker-inin nisbəti üçün
            işlətdiyi eyni giriş məlumatları.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Div role=button və tabindex=0 alır. Accessibility bölməsi indi nə göstərir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="role ona button role-unu, mətni name-i verir, tabindex=0 isə onu Tab sırasına salır. Bölmənin göstərə bilmədiyi: Enter və Space yenə heç nə etmir, çünki onları click-ə yalnız əsl <button> çevirir."
          />
          <Quiz
            filename="predict.js"
            question="Yalnız placeholder-i olan input, alt-sız şəkil və alt=&quot;&quot; olan şəkil. Ağac hər biri üçün nə saxlayır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Son çarə kimi placeholder textbox-un name-i olur. alt-sız şəkil name-siz image-dir. alt=&quot;&quot; şəkli dekorativ işarələyir, ona görə ağacdan çıxarılır: bölmə onu ignored göstərir."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiq edərdinmi? Kömək mətnini #999-a dəyişir və deyir ki, hələ də oxunaqlıdır."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. Ağ üzərində #999 2.84:1-dir, 14 px mətnə isə AA üçün 4.5:1 lazımdır. Rəng picker-i uğursuzluğu bir klikdə göstərir; ağ üzərində keçən ən açıq boz #767676-dır."
          />
        </div>
      </Section>
    </Article>
  )
}
