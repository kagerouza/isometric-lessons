import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Recursive types". Technical terms (recursive type, JSON, readonly, deep,
 * instantiation, mapped type, conditional type, tuple, primitive, base case, branch…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Özünü adlandıran type',
    caption: 'Json primitive-ləri, sonra Json array-lərini və value-ları Json olan object-ləri sayır. Ad öz tərifinin içində işlənir.',
  },
  {
    title: 'Hər dəfə bir səviyyə yoxlanır',
    caption: 'Checker Json-u heç vaxt tam açmır. Dəyəri gəzir: object, sonra array, sonra object, sonra null, hər səviyyədə Json-u yenidən oxuyur.',
  },
  {
    title: 'Function Json deyil',
    caption: 'İkinci səviyyədə checker () => 1 ilə qarşılaşır. O, Json-un heç bir üzvü deyil, ona görə bütün dəyər rədd olunur.',
  },
  {
    title: 'Recursive mapped type',
    caption: 'DeepReadonly hər key-i readonly edir, sonra özünü hər value-ya tətbiq edir. Primitive üzərində mapped type primitive-i qaytarır, bu da onu dayandırır.',
  },
  {
    title: 'Lazy açılır',
    caption: 'cfg-in üzərinə gəl: yalnız üst səviyyə yazılıb. İçəridəki object hələ DeepReadonly<…> kimi oxunur, kimsə içinə baxanda açılacağı vədi.',
  },
  {
    title: 'İçinə bax, açılır',
    caption: 'cfg.db-ni oxumaq checker-i növbəti səviyyəni açmağa məcbur edir: host və port da readonly-dir. Onların value-ları primitive-dir, recursion orada dayanır.',
  },
  {
    title: 'İki səviyyə aşağıda readonly',
    caption: 'Adi Readonly yalnız db-nin özünü qoruyardı. Type recursion etdiyi üçün iç-içə port da readonly-dir.',
  },
  {
    title: 'Sayğaclı dövr',
    caption: "Type-larda dövr yoxdur, ona görə Build recursion edir. T sayğac kimi işlənən tuple-dır: uzunluğu N-dirsə, dayan və T-ni qaytar; deyilsə, Build-i daha bir 0 ilə çağır.",
  },
  {
    title: 'Build<3>: boşdan başla',
    caption: "T-nin default-u []-dir. Uzunluğu 0-dır, 3 deyil, ona görə false branch işləyir.",
  },
  {
    title: 'Daha bir 0',
    caption: 'False branch Build-i [...T, 0] ilə yenidən instantiate edir. Uzunluq 1, hələ 3 deyil: daha bir səviyyə.',
  },
  {
    title: 'Və daha biri',
    caption: 'Uzunluq 2. Hər səviyyə checker-in yadda saxlamalı olduğu yeni instantiation-dır.',
  },
  {
    title: 'Uzunluq 3: dayan',
    caption: "T['length'] indi 3-dür, true branch T-ni qaytarır. Three üç sıfırdan ibarət tuple-dır, uzunluğu isə type kimi 3 rəqəmidir.",
  },
  {
    title: '999 səviyyə hələ işləyir',
    caption: 'Build özünü tail mövqeyində, bütöv false branch kimi çağırır, ona görə checker iç-içə getmək əvəzinə dövr edir. Bu, 1000-ə qədər instantiation-a icazə verir.',
  },
  {
    title: 'Compiler dayanır',
    caption: 'Build<1000> bir səviyyə artıq tələb edir. tsc TS2589 ilə təslim olur və type any olur. Bu sabit limitdir, type-ının səhv olması demək deyil.',
  },
]

export const legend = ['indi açılır', 'type-da səviyyə', 'nəticə / uyğundur', 'hələ açılmayıb', 'error']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Recursive type</Term> öz tərifində özünü çəkir. TypeScript onu heç vaxt tam açmır, çünki bu heç bitməzdi.
          İstinadı saxlayır və nəsə içinə baxmalı olanda bir səviyyə açır: yoxlanan dəyər, oxunan property, branch
          seçən conditional type.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Data formaları">
            <Code>Json</Code>, ağaclar, linked list-lər: bəzi üzvləri type-ın özünü saxlayan union.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Transformasiyalar">
            <Code>DeepReadonly</Code>, <Code>DeepPartial</Code>: özünü hər value-ya tətbiq edən və primitive-lərdə
            dayanan mapped type.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Hesablamalar">
            <Code>Build</Code>, string parser-lər: base case uyğun gələnə qədər özünü daha kiçik (və ya daha uzun)
            argument ilə çağıran conditional type.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            <>
              Type alias object, array, tuple, mapped və ya conditional type-ın içində özünə istinad edə bilər. Çılpaq{' '}
              <Code>type A = A | string</Code> isə yenə error-dur: təxirə salınacaq heç nə yoxdur.
            </>,
            <>
              Açılma lazy-dir. Hover üst səviyyəni göstərir, içəridəkiləri isə sən oxuyana qədər{' '}
              <Code>DeepReadonly&lt;…&gt;</Code> kimi saxlayır.
            </>,
            <>
              Primitive üzərində mapped type primitive-i qaytarır. <Code>DeepReadonly</Code> və oxşarlarını dayandıran
              base case budur.
            </>,
            <>
              Type səviyyəsində dövrlər tuple-larla sayır: <Code>[...T, 0]</Code> bir əlavə edir,{' '}
              <Code>T['length']</Code> sayı number literal kimi oxuyur.
            </>,
            <>
              Branch-i birbaşa recursive çağırışın özü olan conditional type tail-recursive-dir və 1000 instantiation-a
              qədər dərinə gedə bilər. Ondan o yana, başqa hallarda isə xeyli kiçik dərinlikdə tsc TS2589 verir və{' '}
              <Code>any</Code> işlədir.
            </>,
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Çağırışı bükmək tail mövqeyini pozur">
            <Code>{"T['length'] extends N ? T : [0, ...Build<N, [...T, 0]>]"}</Code> demək olar eyni görünür, amma
            recursive çağırış tuple-ın içindədir. TypeScript 6.0-da bu versiya 45 səviyyəni keçir, 50-də TS2589 ilə
            uğursuz olur. Recursive çağırışı bütöv branch kimi saxla, nəticəni isə accumulator parametrində daşı.
          </Trap>
          <Trap title="DeepReadonly array-ləri və funksiyaları da dondurur">
            Homomorphic mapped type <Code>string[]</Code>-i <Code>readonly string[]</Code>-ə çevirir, ona görə{' '}
            <Code>push</Code> yox olur. Function type-da isə (boş) property set-ini map edir və nəticəni artıq çağırmaq
            olmur. Production versiyaları funksiyaları ayrıca idarə edir.
          </Trap>
          <Trap title="TS2589 hökm deyil, limitdir">
            Type tam düzgün ola bilər, sadəcə checker üçün çox dərindir. Nəticə <Code>any</Code> olduğu üçün ondan
            asılı hər şey yoxlanmağı dayandırır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Array-lər boyunca recursion: F nədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Hər səviyyə infer U ilə bir []-i soyur və Flatten-i yenidən çağırır: number[][][] → number[][] → number[] → number. number array deyil, ona görə false branch onu qaytarır."
          />
          <Quiz
            question="Template literal-larla recursion: P nədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Hər key üçün object value key-in özünü və içindəki hər path-i 'key.' prefiksi ilə verir. d-nin value-su 2 object deyil, ona görə yalnız 'd'. Mapped type-ı [keyof T & string] ilə index etmək bütün union-ları toplayır."
          />
          <Quiz
            question="Array üzərində DeepReadonly: s nədir və 5-ci sətir compile olurmu?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Array-ə tətbiq olunan homomorphic mapped type array verir, readonly modifier-i isə onu readonly string[] edir. Readonly array-lərin dəyişdirən method-ları yoxdur, ona görə push mövcud deyil."
          />
        </div>
      </Section>
    </Article>
  )
}
