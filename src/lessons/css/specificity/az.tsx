import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Specificity, scored". Technical terms (specificity, selector, id, class, pseudo-class,
 * pseudo-element, type selector, !important, layer, cascade…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Üç rule, bir link',
    caption:
      'Üç selector-un hamısı link-ə uyğun gəlir, hamısı layer-siz, heç biri important deyil. Cascade specificity-yə çatır və hər selector-a xal verir.',
  },
  {
    title: 'Üç sütun',
    caption:
      'a sütunu id-ləri sayır. b sütunu class-ları, attribute-ları və pseudo-class-ları sayır. c sütunu type selector-ları və pseudo-element-ləri sayır. nav a.btn.big-in iki class-ı və iki type-ı var: (0, 2, 2).',
  },
  {
    title: 'Bir id: (1, 0, 0)',
    caption: '#go tək bir id selector-udur. a sütununda bir blok, b və c-də heç nə.',
  },
  {
    title: 'a sütunu qərar verir',
    caption:
      'Soldan sağa müqayisə et və fərqlənən ilk sütunda dayan. #go-nun a-da 1-i var, digərlərinin 0, ona görə qırmızı qalib gəlir. On bir class da uduzardı: sütunlar bir-birinə keçmir.',
  },
  {
    title: ':where() sıfır xal verir',
    caption:
      ':where()-in içində nə varsa, heç nə əlavə etmir. Selector link-ə hələ də #go vasitəsilə uyğun gəlir, amma xalı (0, 0, 0)-a düşür.',
  },
  {
    title: 'İndi b sütunu qərar verir',
    caption: 'a sütunu indi hər yerdə 0-dır, ona görə onları b ayırır: nav a.btn.big-in 2 class-ı var, digərlərinin heç biri. Mavi.',
  },
  {
    title: ':is() ən güclü arqumentini götürür',
    caption:
      ':is(.btn, #nope) .btn vasitəsilə uyğun gəlir, amma ən spesifik arqumenti olan #nope kimi xal alır. Heç bir element-in bu id-si yoxdur, yenə də a sütununa blok qoyur.',
  },
  {
    title: 'Yenə qırmızı',
    caption: 'Heç nəyə uyğun gəlməyən id iki real class-ı üstələyir. #go-da olduğu kimi a sütunu qərar verir.',
  },
  {
    title: ':not() da arqumentini sayır',
    caption:
      ':not(.x) “o class deyil” mənasını versə də, .x-in xalını, yəni bir class əlavə edir. .btn:not(.x) (0, 2, 0) xal alır.',
  },
  {
    title: 'a və b-də bərabərlik, c qərar verir',
    caption:
      '(0, 2, 2) (0, 2, 0)-a qarşı: a-da bərabər, b-də bərabər. Onları c sütunu ayırır və nav a.btn.big-dəki iki type selector qalib gəlir. Mavi.',
  },
  {
    title: '!important başqa yarışdır',
    caption:
      'Burada ən aşağı xallı nav a important olur. Important declaration-lar yalnız bir-biri ilə, importance filtrində yarışır. Heç bir xal adi rule-larla müqayisə olunmur.',
  },
  {
    title: 'Yaşıl',
    caption:
      'Log hələ də .btn:not(.x) çap edir, amma o rule heç girmədiyi yarışda uduzdu. İki important declaration arasında isə specificity yenə tətbiq olunardı.',
  },
]

export const legend = ['bu addımın rule-u · qərar verən sütun', 'xalın bir balı', 'tətbiq olunur', 'kənara düşüb', 'müqayisə olunmur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Specificity</Term> bir rəqəm deyil, üç ayrı sütunlu xaldır. a sütunu id selector-ları, b sütunu
          class-ları, attribute selector-ları və pseudo-class-ları, c sütunu type selector-ları və pseudo-element-ləri
          sayır. İki xal soldan başlayaraq sütun-sütun müqayisə olunur və fərqlənən ilk sütun qərar verir. Sütunlar
          arasında heç nə keçmir, ona görə <Code>(1, 0, 0)</Code> <Code>(0, 11, 0)</Code>-ı üstələyir: xal nə 10-luq,
          nə də başqa say sistemində rəqəmdir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Nə sayılır">
            hər <Code>#id</Code> a-da; hər <Code>.class</Code>, <Code>[attr]</Code> və <Code>:hover</Code> tipli
            pseudo-class b-də; <Code>nav</Code> kimi hər type və hər <Code>::before</Code> c-də. Combinator-lar və{' '}
            <Code>*</Code> heç nə saymır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Funksional pseudo-class-lar">
            <Code>:is()</Code>, <Code>:not()</Code> və <Code>:has()</Code> hansı arqument uyğun gəlməsindən asılı
            olmayaraq ən spesifik arqumentləri kimi xal alır. <Code>:where()</Code> həmişə sıfır xal alır.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Müqayisə olunmur">
            specificity yalnız origin, importance və layer bərabər qalanda soruşulur. <Code>!important</Code>{' '}
            declaration bu mərhələdə adi declaration-la heç vaxt qarşılaşmır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər selector-a (a, b, c) xalı ver; əvvəl a-nı, sonra b-ni, sonra c-ni müqayisə et; ilk fərq qərar verir.',
            'Üç sütunun hamısında bərabərlik olanda source-da sonra gələn declaration qalib gəlir.',
            'h1, .title kimi selector list-də hər selector ayrıca xal alır: element-ə uyğun gələn sayılır.',
            'Inline style attribute xalın hissəsi deyil; o specificity-dən əvvəl, ayrıca addım kimi yoxlanır.',
            'İstənilən sonrakı rule-un üstələməsini istədiyin default-lar üçün :where(), selector-ları təkrarlamadan qruplamaq üçün :is() işlət.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title=":is() uyğun gəlib-gəlməməsindən asılı olmayaraq ən güclü arqumentini sayır">
            Yalnız <Code>.btn</Code> uyğun gəlsə belə, <Code>:is(.btn, #nope)</Code> a sütununa bal qoyur.{' '}
            <Code>:is()</Code> list-inə id qatmaq hər budağı səssizcə id gücündə edir.
          </Trap>
          <Trap title=":not() pulsuz deyil">
            <Code>:not(.x)</Code> bir class-ı istisna etsə də, xala class əlavə edir. <Code>:not(#a)</Code> isə id
            əlavə edir.
          </Trap>
          <Trap title="id və !important ilə eskalasiya">
            Döyüşü id və ya <Code>!important</Code> əlavə edərək udmaq növbəti override-ı çətinləşdirir. Əvəzində
            default-u zəiflət: onu <Code>:where()</Code>-ə büküb və ya daha əvvəlki <Code>@layer</Code>-ə qoy.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            Nümunə üçüncü rule-un selector-unu <Code>selectorText</Code> ilə dəyişir, ona görə eyni{' '}
            <Code>color: red</Code> dörd fərqli xalla yarışır. Rənglər <Code>rgb()</Code> kimi qayıdır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="Bir id on bir class-a qarşı. Hansı rəng?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="#x (1, 0, 0), class zənciri isə (0, 11, 0) xal alır. Əvvəl a sütunu qərar verir və on bir heç vaxt ona keçmir: qırmızı."
          />
          <Quiz
            filename="predict.html"
            question=":where()-in içindəki id və class sadə h1-ə qarşı. Hansı rəng?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation=":where(#app .title) (0, 0, 0), h1 isə (0, 0, 1) xal alır. h1 rule-u bir type selector fərqi ilə qalib gəlir: mavi."
          />
          <Quiz
            filename="predict.html"
            question="İki important declaration və id-li iki adi declaration. Hansı rəng?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Important declaration-lar, id olsun-olmasın, heç bir xal oxunmamış adi olanları üstələyir. İki important arasında specificity yenə tətbiq olunur: p.note (0, 1, 1) p-ni (0, 0, 1) üstələyir: yaşıl."
          />
        </div>
      </Section>
    </Article>
  )
}
