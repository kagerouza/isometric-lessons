import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Function overloads". Technical terms (overload, signature, implementation,
 * call, argument, return type, union, error…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Overload #1',
    caption: 'Body-si olmayan signature overload-dur. Bu biri vəd edir: parse-a string ver, number geri al.',
  },
  {
    title: 'Overload #2',
    caption: 'Eyni ad üçün ikinci vəd: number girir, string çıxır. Call edənlər ikisini də bu sıra ilə görür.',
  },
  {
    title: 'Implementation',
    caption: 'Body sonuncu signature-dadır. O, hər overload-u idarə etməlidir, amma call edənlər onu heç vaxt görmür: o call signature-lardan biri deyil.',
  },
  {
    title: "parse('42') #1-i yoxlayır",
    caption: 'Call-da checker overload-ları yuxarıdan aşağı gəzir. Birincisi string istəyir və argument string-dir.',
  },
  {
    title: '#1 uyğun gəlir: number',
    caption: 'İlk uyğun gələn qalib gəlir və axtarış dayanır. Onun return type-ı call-un type-ıdır, ona görə a number-dır.',
  },
  {
    title: 'parse(42) #1-dən keçmir',
    caption: '42 string deyil, ona görə overload #1 ötürülür. Bu hələ error deyil: yoxlanacaq başqa overload var.',
  },
  {
    title: '#2 uyğun gəlir: string',
    caption: 'İkinci overload number alır. Uyğun gəlir, ona görə b string-dir: hər argument type-ı öz return type-ını alır.',
  },
  {
    title: 'Union #1-dən keçmir…',
    caption: 'v number ola bilər, #1-ə isə mütləq string lazımdır. Ötürülür.',
  },
  {
    title: '…#2-dən də keçmir',
    caption: 'v string də ola bilər, #2-yə isə number lazımdır. Hər overload bütöv yoxlanır; TypeScript union-u onlar arasında bölmür.',
  },
  {
    title: 'Implementation ehtiyat variant deyil',
    caption: 'string | number implementation-a uyğun gələrdi, amma o, call edənlərdən gizlidir. Overload qalmayıb: no overload matches this call.',
  },
  {
    title: 'Əvvəldə geniş overload',
    caption: 'wrap birinci unknown → unknown, ikinci isə daha dar string → string yazır. İkisi də düzgün elandır.',
  },
  {
    title: '#1 call-u udur',
    caption: "'hi' unknown-a assignable-dır, ona görə #1 uyğun gəlir və axtarış dayanır. w unknown-dır; overload #2-yə heç vaxt çatılmır.",
  },
  {
    title: 'Əvvəl dar, sonda geniş',
    caption: 'İlk uyğun gələn qalib gəldiyinə görə overload-ları ən konkretdən ən ümumiyə sırala. Burada #1 ilə #2-nin yerini dəyiş, w string olar.',
  },
]

export const legend = ['indi yoxlanır', 'call oluna bilən signature', 'uyğun gəldi, seçildi', 'uyğun deyil / error', 'gizli və ya yoxlanmayıb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Overload olunmuş funksiya call edənlərə <Term>signature</Term>-lar siyahısı göstərir, arxasında isə bir{' '}
          <Term>implementation</Term> olur. Hər call-da checker siyahını yuxarıdan aşağı gəzir, argument-ləri növbə ilə
          hər signature-a qarşı yoxlayır və uyğun gələn ilkində dayanır. Call-un return type-ını təkcə həmin signature
          həll edir. Implementation-un öz signature-ı siyahıda yoxdur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Overload signature-lar">
            body-siz elanlar. Call edənlərin işlədə bildiyi məhz bunlardır, bu sıra ilə.
          </KeyItem>
          <KeyItem swatch="bg-muted" name="Implementation signature">
            body-si olan signature. Hər overload ilə uyğun olmalıdır və kənardan görünmür.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Seçim">
            ilk uyğun gələn qalib gəlir. Biri uyğun gələndən sonra sonrakı overload-lara baxılmır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Overload-lar body-siz signature kimi yazılır və dərhal ardınca bir implementation gəlir.',
            'Call-lar overload-lara mənbədəki sıra ilə yoxlanır; argument-ləri qəbul edən ilki seçilir.',
            'Argument bir overload-a bütöv uyğun gəlməlidir. Union argument bir neçə overload arasında bölünmür.',
            'Implementation signature call oluna bilməz. Heç bir overload uyğun gəlmirsə, implementation qəbul etsə belə, call error-dur.',
            'Hər overload implementation signature ilə uyğun olmalıdır, əks halda overload-un özü error-dur.',
            'Tək signature tələb edən type sorğuları (ReturnType, Parameters, callback kimi ötürülən typeof f) sonuncu overload-u işlədir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Əvvəldəki geniş overload qalanlarını kölgədə qoyur">
            Birinci yazılmış <Code>wrap(x: unknown)</Code> hər call-a uyğun gəlir, ona görə aşağıdakı{' '}
            <Code>wrap(x: string)</Code> ölü koddur. Ən konkret signature-ları yuxarı qoy.
          </Trap>
          <Trap title="Union-a öz overload-u lazımdır">
            <Code>v: string | number</Code> ilə <Code>parse(v)</Code> uğursuz olur, halbuki hər üzv əhatə olunub. Üçüncü{' '}
            <Code>(x: string | number): string | number</Code> overload-unu əlavə et, ya da conditional və ya union return
            type-lı tək signature işlət.
          </Trap>
          <Trap title="Implementation yumşaq yoxlanır">
            Body yalnız implementation signature-a qarşı yoxlanır. <Code>parse('42')</Code>-nin runtime-da həqiqətən number
            qaytardığını heç nə yoxlamır: overload-lar sənin əllə tutduğun vədlərdir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Hər overload implementation-a uyğun olmalıdırmı?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Implementation yalnız string alır, ona görə number overload-una heç vaxt xidmət edə bilməz. TypeScript hər overload-u implementation signature-a qarşı yoxlayır və uyğun gəlməyəni göstərir."
          />
          <Quiz
            question="Overload olunmuş funksiyanın ReturnType-ı: r-in type-ı nədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="ReturnType bir signature seçməlidir və overload-larda TypeScript sonuncunu işlədir: (x: number): string. Bu number | string deyil."
          />
          <Quiz
            question="Bir argument, amma bir və iki parametrli overload-lar: tsc nə deyir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Tək argument-i yalnız overload #1 qəbul edir, ona görə yeganə candidate odur və onun error-u birbaşa göstərilir: 'x' number deyil. String overload-una iki argument lazımdır və heç oyuna girmir."
          />
        </div>
      </Section>
    </Article>
  )
}
