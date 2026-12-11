import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Discriminated unions and exhaustiveness". Technical terms (union, variant,
 * discriminant, literal, switch, case, default, never, narrowing, exhaustiveness, property, error…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Object type-ların union-u',
    caption: 'Shape üç obyekt formasından biridir. Hər variant öz məlumatını daşıyır: radius, tərəf, ya da əsas və hündürlük.',
  },
  {
    title: 'kind discriminant-dır',
    caption:
      'Hər variant-da kind property-si var və hər birində fərqli literal type-dır. kind-ı oxu, hansı variant-ın əlində olduğunu dəqiq bilirsən. Union-u discriminated edən budur.',
  },
  {
    title: 'Sonradan əlavə olunan variant',
    caption: 'Təsəvvür et ki, tri ötən həftə, area yazılandan sonra əlavə olunub. Compiler-in onunla nə etdiyinə bax.',
  },
  {
    title: 's istənilən variant ola bilər',
    caption: 'Girişdə s bütöv union-dur. Yalnız kind-ı oxumaq təhlükəsizdir: o, hər variant-da olan yeganə property-dir.',
  },
  {
    title: 'Tag üzərində switch',
    caption: 's.kind üç tag literal-ının union-udur. Hər case onu onlardan biri ilə müqayisə edir.',
  },
  {
    title: "case 'circle'",
    caption: "kind-ı 'circle' olan yalnız bir variant var. Bu case-in içində s yalnız həmin variant-a daralır.",
  },
  {
    title: 's.r icazəlidir',
    caption: 'r circle variant-ında var, ona görə onu oxumaq type check-dən keçir. Bu case-dən kənarda keçməzdi.',
  },
  {
    title: "case 'square'",
    caption: 'circle case-i return etdi, ona görə circle bura düşə bilməz. Qalanlardan yalnız square uyğun gəlir.',
  },
  {
    title: 's.side icazəlidir',
    caption: 'Eyni hekayə: bu case-də s square variant-ıdır, ona görə side var.',
  },
  {
    title: 'default-a nə çatır',
    caption: 'Yuxarıda idarə olunmayan hər şey. circle və square ikisi də return etdi, ona görə burada s heç kimin case yazmadığı variant-dır.',
  },
  {
    title: 'never onu tutur',
    caption:
      'never boş type-dır: ona yalnız mövcud ola bilməyən dəyər sığır. Hər variant idarə olunsaydı, s burada never olardı. tri qalıb, ona görə mənimsətmə alınmır.',
  },
  {
    title: 'Error elə to-do siyahısıdır',
    caption:
      "Mesaj unutduğun variant-ın adını dəqiq çəkir. case 'tri' əlavə et, default-da s yenidən never-ə qədər kiçilir. Bu sətir olmasa, area üçbucaqlar üçün səssizcə undefined qaytarardı.",
  },
  {
    title: 'Check yoxdur, narrowing yoxdur',
    caption: 'Burada s bütöv union-dur və onu heç nə daraltmır.',
  },
  {
    title: 'r hər variant-da yoxdur',
    caption: 'Property oxumaq qalan hər üzv üçün işləməlidir. r yalnız circle-da var, ona görə tsc onu rədd edir və onsuz olan ilk variant-ın adını çəkir.',
  },
]

export const legend = ['bu sətirdə s-in type-ında', 'bu case seçib', 'idarə olunub, return edib', 'error yaradır', 'bu yolda çıxarılıb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Discriminated union</Term> hamısı bir ortaq property-ni, yəni <Term>discriminant</Term>-ı bölüşən object
          type-ların union-udur; bu property-nin type-ı hər variant-da fərqli literal-dır. Həmin bir property-ni yoxlamaq
          TypeScript-ə hansı variant-ın əlində olduğunu deyir, ona görə o, təkcə property-ni yox, bütün obyekti daraldır.
          Hər <Code>return</Code> qalanlardan bir variant-ı çıxarır, hamısını idarə edəndə qalan isə <Code>never</Code>-dir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Discriminant">
            hər variant-da olan və unikal literal ilə type-lanan property: <Code>kind: 'circle'</Code>,{' '}
            <Code>ok: true</Code>, <Code>type: 'click'</Code>.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="İdarə olunub">
            case-i return edən variant. O, sonrakı case-lərə və default-a çata bilmir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Exhaustiveness check">
            qalanı <Code>never</Code>-ə mənimsətmək. Yalnız heç nə qalmayanda compile olunur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Discriminant hər variant-da literal type olmalıdır (string, number, boolean literal, və ya null/undefined).',
            'Onun üzərində switch et və ya if-də === ilə müqayisə et: hər branch obyekti uyğun variant-lara daraldır.',
            'Narrowing-dən əvvəl yalnız hər variant-da olan property-ləri oxuya bilərsən.',
            'Bütün case-lər return edəndən sonra qalan type never-dir; onu never dəyişənə mənimsətmək bunu sübut edir.',
            'Sonradan əlavə olunan variant həmin mənimsətməni sındırır və error çatışmayan variant-ın adını çəkir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="string field discriminant deyil">
            Bir variant <Code>kind</Code>-ı sadə <Code>string</Code> kimi type-layırsa, həmin variant istənilən tag-ı, o
            cümlədən <Code>'b'</Code>-ni saxlaya bilər. Onda <Code>kind</Code>-ı müqayisə etmək onu istisna edə bilmir və
            narrowing səssizcə işləməyi dayandırır.
          </Trap>
          <Trap title="Annotation olunmuş return type zəif check-dir">
            default olmadan case-i buraxan switch funksiyanın sonuna düşür. Return type <Code>undefined</Code>-ı istisna
            edirsə, tsc TS2366 verir, amma hansı case-in çatışmadığını demir. never check-i deyir.
          </Trap>
          <Trap title="Destructuring-də ehtiyatlı ol">
            <Code>const {'{ kind, data }'} = s</Code>-dən sonra <Code>kind === 'circle'</Code> yoxlaması{' '}
            <Code>data</Code>-nı da daraldır: TypeScript onların eyni obyektdən gəldiyini yadda saxlayır.{' '}
            <Code>let</Code> ilə destructure et, bu əlaqə itir; <Code>data</Code> bütün variant-ların type-larının
            union-u olaraq qalır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Boolean discriminant: 7-ci sətirdə r nədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="true və false literal type-lardır, ona görə ok discriminant kimi işləyir. ok: true olan variant 6-cı sətirdə return etdi; 7-ci sətrə yalnız ok: false variant-ı çatır."
          />
          <Quiz
            question="Bir variant-da kind: string-dir. Nə baş verir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="A-nın da kind-ı 'b' ola bilər, çünki onun kind-ı istənilən string-dir. Check A-nı istisna edə bilmir, ona görə x A | B qalır və b hər üzvdə yoxdur."
          />
          <Quiz
            question="default yoxdur, never yoxdur: compile olunurmu?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="'amber' üçün case yoxdur, ona görə funksiya sonuna çatıb undefined qaytara bilər. Elan olunmuş Light return type-ı buna icazə vermir. Error çatışmayan case-də yox, signature-dadır."
          />
        </div>
      </Section>
    </Article>
  )
}
