import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "From declared to used value". Technical terms (specified, computed, used value,
 * cascade, inherit, initial, unset, em, font-size, layout, content box…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir property, beş element',
    caption:
      'font-size-ı bu ağac boyu izlə. Hər element üçün brauzer declaration-u üç mərhələdə dəyərə çevirir: specified, computed, used. Uşaqlar yalnız ortadakını görür.',
  },
  {
    title: 'Specified: cascade-in qalibi',
    caption:
      'Specified value .a üçün cascade-də qalib gələn dəyərdir: 20px. O, artıq absolute uzunluqdur, ona görə compute və istifadə etmək heç nəyi dəyişmir.',
  },
  {
    title: 'Computed: em px-ə çevrilir',
    caption:
      'font-size-da em valideynin font ölçüsü deməkdir. Compute onu həll edir: 1.5 × 20px = 30px. Computed value absolute-dur və .b-nin uşaqları məhz onu inherit edəcək.',
  },
  {
    title: 'em yığılır',
    caption:
      '.c-dəki eyni 1.5em ilkin 20px-i yox, .b-nin computed 30px-ini vurur: 45px. Hər iç-içə səviyyə yuxarıdakını böyüdür, iç-içə em ölçülərinin nəzarətdən çıxması buna görədir.',
  },
  {
    title: 'Başqa yerdə em sənin öz ölçündür',
    caption:
      'font-size-dan kənarda em elementin öz computed font ölçüsünə istinad edir. .c-nin padding: 1em-i 30px yox, 45px-dir. Uzunluqlar məhz buna görə font-size-dan sonra compute olunur.',
  },
  {
    title: 'initial ağaca baxmır',
    caption:
      'initial property-nin spec-dəki ilkin dəyəri deməkdir: valideynin dəyəri yox, brauzer stylesheet-i də yox. font-size üçün bu medium-dur: .c nə qədər böyük olsa da, 16px.',
  },
  {
    title: 'Inherit olunan property-də unset',
    caption:
      'unset inherit olunan property-lərdə (font-size, color) inherit, olunmayanlarda (padding, width) initial kimi işləyir. Ona görə .e .c-nin computed 45px-ini alır.',
  },
  {
    title: 'Used: layout-un qərarı',
    caption:
      'width: 50% layout container-i bilməyincə piksellərə çevrilə bilmir, ona görə computed value 50% qalır. Sonra layout used value-nu təyin edir: .c-nin 694px content box-unun yarısı, 347px.',
  },
  {
    title: 'Computed font ölçülərini oxu',
    caption:
      'getComputedStyle font-size üçün computed px-i qaytarır: 20, 30, 45. Hər sətir valideynin üstünə daha bir 1.5 × deməkdir.',
  },
  {
    title: 'Padding, initial, unset',
    caption:
      '.c-nin öz ölçüsündən padding 45px, initial-dan 16px, unset vasitəsilə inherit olunan 45px. Heç birində artıq em görünmür.',
  },
  {
    title: 'width used value kimi qayıdır',
    caption:
      'width üçün getComputedStyle render olunan box-un used value-sunu qaytarır: 50% yox, 347px. Spec qaytarılanı resolved value adlandırır: əksər property-lər üçün computed, belə ölçülər üçün used.',
  },
  {
    title: 'Inheritance computed value-ları ötürür',
    caption:
      'Uşaq heç vaxt valideynin 1.5em-ini almır, yalnız onun computed 30px-ini. Dəyəri təxmin etmək üçün root-dan aşağı en və növbətiyə keçməzdən əvvəl hər səviyyəni compute et.',
  },
]

export const legend = ['fokusda', 'dəyər mərhələsi', 'alınan dəyər', 'digər']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Cascade-də qalib gəlmək yalnız başlanğıcdır. Qalib declaration <Term>specified value</Term> verir. Sonra
          brauzer onu <Term>compute</Term> edir: <Code>em</Code> kimi nisbi vahidlər absolute uzunluğa çevrilir,{' '}
          <Code>inherit</Code> və <Code>initial</Code> kimi keyword-lər əvəz olunur, amma layout tələb edən hər şey
          (faizlə width) olduğu kimi qalır. Sonda layout bunu <Term>used value</Term>-ya, box-un əslində çəkildiyi
          rəqəmə çevirir. Inheritance valideyndən uşağa <em>computed</em> value-nu köçürür, ona görə ağacın hər səviyyəsi
          növbəti başlamazdan əvvəl tamamlanır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Specified">
            bu element və property üçün cascade-in qalibi; heç nə elan etmirsə, valideynin computed value-su (inherit
            olunan property-lər) və ya initial value (qalanları).
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Computed">
            layout-suz mümkün olan yerdə absolute: <Code>1.5em</Code> → <Code>30px</Code>, <Code>inherit</Code> →
            valideynin computed value-su, <Code>initial</Code> → spec-in initial value-su. <Code>50%</Code> width{' '}
            <Code>50%</Code> qalır. Uşaqlar məhz bunu inherit edir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Used">
            layout-dan sonra: hər uzunluq px-də, faizlər containing block-a görə həll olunub. Render olunan box-un{' '}
            <Code>width</Code> və <Code>height</Code>-i üçün <Code>getComputedStyle</Code>-ın qaytardığı budur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'font-size-da em və % valideynin computed font ölçüsünə istinad edir. Qalan bütün property-lərdə em elementin öz computed font ölçüsüdür.',
            'inherit istənilən property üçün, inherit olunsa da, olunmasa da, valideynin computed value-sunu götürür.',
            'initial property-nin spec-indəki initial value-nu götürür (font-size: medium = 16px, display: inline, color: canvastext), brauzer stylesheet-inin qoyduğunu yox.',
            'unset inherit olunan property-lər (color, font-*, line-height, visibility) üçün inherit, qalanları (margin, padding, width, border) üçün initial-dır.',
            'getComputedStyle resolved value qaytarır: əksər property-lər üçün computed value, element render olunanda isə width, height, margin, padding, top/left və bir neçə başqası üçün used value.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="İç-içə em nəzarətdən çıxır">
            <Code>li {'{'} font-size: 0.8em {'}'}</Code> list-lər iç-içə düşənə qədər zərərsiz görünür: hər səviyyə
            yuxarıdakını vurur. Yığılma istəmirsənsə, <Code>rem</Code> (root elementə nisbətən) işlət.
          </Trap>
          <Trap title="line-height: 1.5 və 1.5em">
            Vahidsiz line-height rəqəmin özü kimi compute olunur və hər uşaq onu öz font ölçüsünə vurur.{' '}
            <Code>1.5em</Code> isə valideyndə sabit uzunluğa compute olunur və uşaqların mətni xeyli böyük olsa da, onlar
            həmin uzunluğu inherit edir.
          </Trap>
          <Trap title="initial brauzerin default-u deyil">
            <Code>div</Code>-də <Code>display: initial</Code> <Code>inline</Code> verir, çünki <Code>display</Code>-in
            spec-dəki initial value-su inline-dır; <Code>block</Code> brauzer stylesheet-indən gəlir. Brauzerin öz
            stilinə qayıtmaq üçün <Code>revert</Code> işlət.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            Nümunə 800 × 600 viewport-da, default 8 px body margin ilə işləyir, ona görə <Code>.c</Code>-nin content
            box-u 784 − 2 × 45 = 694 px enindədir, yarısı isə 347 px.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="Hər iki paraqrafın mətni 30px-dir. Hər biri hansı line-height-ı inherit edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="1.5em .em-də uzunluq kimi compute olunur, 1.5 × 10px = 15px, uşaqlar da 15px-i inherit edir. Vahidsiz 1.5 rəqəm kimi inherit olunur, ona görə paraqraf onu öz 30px-inə vurur: 45px."
          />
          <Quiz
            filename="predict.html"
            question="Valideynin padding-i və rəngi var. unset uşağa nə verir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="padding inherit olunmur, ona görə unset initial deməkdir: 0px. color inherit olunur, ona görə unset inherit deməkdir və uşaq valideynin computed qırmızısını alır."
          />
          <Quiz
            filename="predict.html"
            question="Üç iç-içə list item, hər biri font-size: 0.8em. Ən dərindəki nə qədər böyükdür?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Hər li valideynin computed ölçüsünü vurur: 16 × 0.8 = 12.8, × 0.8 = 10.24, × 0.8 = 8.192px. Aradakı ul-ların font-size-ı yoxdur, onlar dəyəri sadəcə ötürür."
          />
        </div>
      </Section>
    </Article>
  )
}
