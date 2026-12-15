import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "The accessibility tree". Technical terms (accessibility tree, role, accessible name, focus,
 * tabindex, label, screen reader, generic…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir yox, iki ağac',
    caption:
      'Brauzer DOM-dan ikinci ağac qurur: accessibility tree. Screen reader-lər, səslə idarə və switch cihazları məhz onu oxuyur. Hər node-un role-u, adı və focusable kimi state-ləri var.',
  },
  {
    title: 'Button-a oxşayan div',
    caption:
      'onclick-li <div>-in role-u yoxdur (generic) və adı yoxdur: generic node adını öz mətnindən almır. focus() da heç nə etmir. Assistive texnologiya üçün o, control yox, adi mətndir.',
  },
  {
    title: 'Əsl button üçünü də alır',
    caption:
      '<button> button role-unu, content-dən ad (“Save”) və focus gətirir. Enter və Space-ə də pulsuz click ilə cavab verir. Ekranda ikisi eyni görünür; button isə yalnız biridir.',
  },
  {
    title: 'aria-label content-i əvəz edir',
    caption:
      '× button-un adı “×” olardı. aria-label="Close" content-dən üstündür, ona görə screen reader “Close, button” deyir. Görünən content ikon olanda bundan istifadə et.',
  },
  {
    title: 'Label input-a ad verir',
    caption:
      '<label for="q"> “Search” mətnini input-a bağlayır; input.labels onu saxlayır. Label-ə click etmək də input-u focus edir. Label-i olmayan input səhifə nə qədər aydın görünsə də ad almır.',
  },
  {
    title: 'alt şəklin adıdır',
    caption:
      'alt="Logo" img-ə ad verir. Şəkil focusable deyil və focus-a ehtiyacı yoxdur: oxucu səhifədə irəlilədikcə oxunur. alt="" şəkli dekorasiya kimi işarələyir və ağacdan çıxarır.',
  },
  {
    title: 'aria-labelledby mətni borc alır',
    caption:
      '<ul>-da aria-labelledby="t" var, ona görə onun adı h2-nin mətnidir: list “Cart”. O, bütün başqa mənbələrdən üstündür. h2-nin özü content-i ilə adlanan heading-dir; screen reader istifadəçiləri səhifəni heading-lərlə gözdən keçirir.',
  },
  {
    title: 'tabindex="2" olan link',
    caption:
      'href-li <a> mətni ilə adlanan link-dir və focusable-dır. Bunda həm də tabindex="2" var, müsbət rəqəm. Bu, onun Tab sırasındakı yerini dəyişir, növbəti sətir bunu göstərir.',
  },
  {
    title: 'Müsbət tabindex növbəni keçir',
    caption:
      'Tab əvvəl müsbət tabindex-ləri, kiçikdən başlayaraq, sonra hər tabindex 0 element-i DOM sırası ilə gəzir. Ona görə sonda yerləşən Help ilk gəlir. Div-ə isə heç vaxt çatılmır.',
  },
  {
    title: 'ARIA ilə yox, element ilə düzəlt',
    caption:
      'role="button" tabindex="0" div-ə role, ad və focus verərdi, amma Enter və Space yenə işləməzdi: düymə idarəsini özün yazmalı olardın. <button> hamısını edir. ARIA-nın birinci qaydası: native element-dən istifadə et.',
  },
]

export const legend = [
  'bu addımda diqqətdə',
  'accessibility tree-dəki node',
  'focusable, Tab dayanacağı',
  'role yox, ad yox, focus yox',
  'DOM element-i',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Brauzer DOM-un yanında <Term>accessibility tree</Term> da saxlayır və assistive texnologiya məhz onu oxuyur.
          Hər node-un <Term>role</Term>-u (nədir: button, link, textbox, heading), <Term>accessible name</Term>-i (necə
          adlanır) və state-ləri (focusable, checked, expanded) var. Native element-lər bunların hamısını, üstəlik
          klaviatura davranışını gətirir. Click handler-i olan <Code>div</Code> heç birini gətirmir: o, yalnız görən və
          siçandan istifadə edən adamlara button kimi görünür.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Role">
            element-dən (<Code>button</Code>, <Code>a href</Code>, <Code>input</Code>, <Code>h2</Code>, <Code>ul</Code>)
            və ya onu əvəz edən <Code>role</Code> atributundan gəlir. <Code>div</Code> və <Code>span</Code>{' '}
            <Code>generic</Code>-dir: elan etməyə dəyər role-ları yoxdur.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Ad, ilk uyğun gələn qalib gəlir">
            <Code>aria-labelledby</Code> (başqa element-lərin mətni), sonra <Code>aria-label</Code>, sonra native mənbə
            (<Code>label for</Code> və ya əhatə edən label, <Code>alt</Code>), sonra content, amma yalnız content-i ilə
            adlanan role-lar üçün (button, link, heading…), sonra son çarə kimi <Code>title</Code> və ya{' '}
            <Code>placeholder</Code>.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Focus və Tab sırası">
            href-li link-lər, button-lar, input-lar və <Code>tabindex</Code>-i olan hər şey focus ala bilər. Tab əvvəl
            müsbət tabindex-ləri, sonra <Code>tabindex="0"</Code> və native control-ları DOM sırası ilə gəzir;{' '}
            <Code>tabindex="-1"</Code> yalnız script-dən focus alır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Əvvəl native element-dən istifadə et: action üçün <button>, naviqasiya üçün <a href>, input-lar üçün <label>. ARIA nəyin elan olunduğunu dəyişir, element-in nə etdiyini heç vaxt.',
            'Hər control-un adamın deyə biləcəyi adı olmalıdır: görünən mətn, label və ya yalnız ikonlu button-lar üçün aria-label.',
            'Müsbət tabindex istifadə etmə. Əvəzində DOM sırasını düzəlt ki, Tab oxucunun gördüyünü izləsin.',
            'aria-hidden="true" node-u accessibility tree-dən çıxarır, Tab sırasından yox; onu heç vaxt focusable şeyə qoyma.',
            'alt şəklin nə dediyini təsvir edir; alt="" onu dekorasiya kimi işarələyir. alt olmasa, screen reader-lər çox vaxt fayl adını oxuyur.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Nümunə role və adları necə tapır">
            Chromium-da <Code>element.computedRole</Code> və <Code>computedName</Code> var, amma yalnız eksperimental
            flag arxasında; bu Edge-də ikisi də undefined-dır. Ona görə nümunə onları bu element-lər üçün spec sırasını
            izləyən kiçik funksiya ilə çıxarır. Onun output-u DevTools protocol vasitəsilə Edge-in real accessibility
            tree-si ilə yoxlanılıb və uyğun gəlib. Real səhifələr üçün ağacı DevTools-da oxu (Elements → Accessibility)
            və ya axe işlət.
          </Trap>
          <Trap title="role=“button” bir vəddir">
            Role screen reader-ə “bu button-dur” deyir, ona görə onun istifadəçiləri Enter və ya Space basacaq. Belə
            role-u olan div yenə də hər iki düyməyə məhəl qoymur: real düymə basışları ilə yoxlanılıb, Enter{' '}
            <Code>{'<button>'}</Code>-a click etdi, div-də isə heç nə etmədi. Düymə idarəsini və tabindex-i özün
            əlavə etməlisən.
          </Trap>
          <Trap title="Tab-ı səhifədən simulyasiya etmək olmur">
            Script-lər Tab basa bilmir: sintetik keydown focus-u tərpətmir. Nümunə focusability-ni yoxlamaq üçün real
            olan <Code>focus()</Code>-dan istifadə edir, sıra üçün isə <Code>tabIndex</Code>-ə görə sıralayır. Səhifəyə
            real Tab düymələri göndəriləndə də eyni sıra alındı.
          </Trap>
          <Trap title="Placeholder label deyil">
            Kimsə yazmağa başlayan kimi yox olur və hər screen reader-in istifadə etmədiyi ehtiyat addır.{' '}
            <Code>{'<label>'}</Code> istifadə et: o, input-a ad verir və mətnini daha böyük click hədəfinə çevirir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="Üç div: adi, tabindex=-1 və tabindex=0 ilə role=button. Hansılar focus()-dan focus alır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Adi div focusable deyil, ona görə focus() heç nə etmir. tabindex=-1 onu script-dən focusable edir, amma Tab sırasından kənarda saxlayır. tabindex=0 onu Tab sırasına qoyur; role isə yalnız nəyin elan olunduğunu dəyişir."
          />
          <Quiz
            filename="predict.html"
            question="Disabled button, aria-hidden button və href-siz <a>. tabIndex və focus() nə deyir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Üçündə də tabIndex 0 oxunur, amma bu focusable olmağı sübut etmir: disabled control-lar və href-siz link-lər focus ala bilmir. aria-hidden button-u yalnız accessibility tree-dən gizlədir, ona görə o, yenə focus alır: klaviatura istifadəçisi screen reader-in heç nə demədiyi şeyin üstünə düşür."
          />
          <Quiz
            filename="predict.html"
            question="Əhatə edən label, for= səhv id-yə yönələn label və placeholder. input.labels-də nə var?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Əhatə edən <label> içindəki input-a label olur. for=“name” heç bir element-ə yönəlmir, ona görə b input-unun label-i yoxdur və adı boşdur. c input-unun da label-i yoxdur; Edge-in accessibility tree-si ehtiyat kimi ona placeholder-dən “Phone” adını verir."
          />
        </div>
      </Section>
    </Article>
  )
}
