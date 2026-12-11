import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "How inference works". Technical terms (inference, infer, candidate,
 * contextual typing, widening, literal, const type parameter, tuple, callback, error…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir slot, iki input',
    caption: 'pair-in bir type parameter-i və onu işlədən iki parametri var. a və b nə olursa olsun, tək bir T-də razılaşmalıdırlar.',
  },
  {
    title: 'Hər argument bir candidate-dir',
    caption: 'Call-da <…> yoxdur, ona görə TypeScript T-ni infer edir. Argument-ləri gəzir və T-nin göründüyü hər yerdən bir candidate yığır: 1 və 2.',
  },
  {
    title: 'Candidate-lər razılaşır: number',
    caption: 'İki literal da number-a genişlənir və number ikisini də əhatə edir. T = number, ona görə p number[]-dir.',
  },
  {
    title: 'Candidate-lər razılaşmır: error',
    caption: "1 və 'x'-in ortaq type-ı yoxdur. TypeScript T üçün union uydurmur: birinci candidate-i, number-ı götürür, sonra 'x'-i ona qarşı yoxlayır.",
  },
  {
    title: 'Array literal union yaradır',
    caption: 'Burada type parameter yoxdur. Array literal elementlərinin best common type-ını götürür, heç biri qalanlarını əhatə etmirsə, onların union-unu.',
  },
  {
    title: 's type-ını kontekstdən alır',
    caption: 's-in annotation-u yoxdur, amma string-dir. map-in signature-ı deyir ki, callback hər elementi alır, ona görə type s-ə kənardan axır.',
  },
  {
    title: 'Callback map-in slot-unu doldurur',
    caption: 'İndi inference irəli işləyir: s.length number-dır, ona görə map-in öz type parameter-i U number olur və lens number[]-dir.',
  },
  {
    title: 'let literal-ı genişləndirir',
    caption: "let-ə sonra yenidən dəyər verilə bilər, ona görə TypeScript 'GET'-i string-ə genişləndirir. Sonra ora istənilən string yazıla bilər.",
  },
  {
    title: 'const onu saxlayır',
    caption: 'const heç vaxt dəyişə bilməz, ona görə literal type dəqiqdir: exact "GET"-dir, içində bir dəyər olan type.',
  },
  {
    title: 'Adi T genişlənir',
    caption: "keep(['a', 1]) T-ni array literal-dan infer edir, o da (string | number)[]-dir. Sıra və dəqiq dəyərlər itir.",
  },
  {
    title: 'const T literal istəyir',
    caption: 'Type parameter-dəki const modifier-i TypeScript-ə deyir ki, call edən as const yazıbmış kimi infer etsin.',
  },
  {
    title: 'readonly tuple çıxır',
    caption: 'Eyni argument, amma indi T readonly ["a", 1]-dir: düz iki element, əvvəl "a", sonra 1. Call yerində as const yoxdur.',
  },
]

export const legend = ['indi infer olunur', 'məlum type', 'seçilib / uyğundur', 'rədd edilib', 'qərar verilməyib']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Inference</Term> yazmadığın type-ı yazdığın bir şeyə baxaraq doldurur. Generic call-da <Code>T</Code>-nin
          göründüyü yerdəki hər argument bir <Term>candidate</Term> təklif edir və TypeScript onların hamısını əhatə edən bir
          type seçir. Annotation-suz callback parametrində type əks istiqamətdə, callback-in ötürüldüyü signature-dan gəlir:
          bu <Term>contextual typing</Term>-dir. Literal-larda isə elan etdiyin açar söz <Code>'GET'</Code>-in{' '}
          <Code>"GET"</Code> qalacağını, yoxsa <Code>string</Code>-ə <Term>widening</Term> olacağını həll edir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Candidate-lər">
            argument-lərdən yığılan type-lar, type parameter-in göründüyü hər yerdən biri.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Seçilən type">
            qalan hamısını əhatə edən candidate. Belə biri yoxdursa, birincisi qalib gəlir, qalanları ona qarşı yoxlanır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Kontekst">
            ətrafın artıq gözlədiyi type, məsələn map-in callback parametri. O, annotation-suz parametrə axır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Bir neçə candidate-i olan type parameter hamısının supertype-ı olan birini alır; belə candidate yoxdursa, birincisi işlənir və digərləri error verə bilər.',
            'Array literal-ın element type-ı elementlərinin best common type-ı, ya da onların union-udur.',
            'Annotation-suz callback parametri type-ını ötürüldüyü funksiya type-ından alır.',
            "let və dəyişdirilə bilən obyekt property-ləri literal-ları genişləndirir (1 → number, 'GET' → string); const dəyişənlər saxlayır.",
            'const type parameter (<const T>) argument as const ilə yazılıbmış kimi infer edir: readonly tuple-lar və literal property-lər.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Candidate-lər union-a birləşmir">
            <Code>pair(1, 'x')</Code> error-dur, <Code>{'pair<string | number>'}</Code> deyil. Union istəyirsənsə, onu type
            argument kimi yaz. Array literal-lar başqa cür davranır: <Code>[1, 'x']</Code> rahatca{' '}
            <Code>(string | number)[]</Code> olur.
          </Trap>
          <Trap title="Dəyişəndəki const obyektdəki const deyil">
            <Code>{"const req = { method: 'GET' }"}</Code> yenə <Code>method: string</Code> verir, çünki property-yə
            yenidən dəyər verilə bilər. <Code>"GET"</Code>-i saxlamaq üçün <Code>as const</Code> və ya{' '}
            <Code>const T</Code> parametri işlət.
          </Trap>
          <Trap title="Contextual typing-ə kontekst lazımdır">
            Callback-i ayrıca dəyişənə çıxar, <Code>{'const f = (s) => s.length'}</Code>, və <Code>s</Code>-in oxumağa heç
            nəyi qalmır: strict rejimdə bu implicit <Code>any</Code> error-udur. Konteksti itirəndə annotation yaz.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="DOM-dan contextual typing: e-nin type-ı nədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="addEventListener-in event adına görə overload-u var. DOM-un event map-ində 'click' MouseEvent-ə uyğundur və bu type annotation-suz e-yə axır."
          />
          <Quiz
            question="const-un içində widening: req-in type-ı nədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="const yalnız req binding-ini dondurur. Onun method property-sinə yenə dəyər verilə bilər, ona görə 'GET' literal-ı string-ə genişlənir."
          />
          <Quiz
            question="Obyektdə const T: c-nin type-ı nədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="const type parameter argument-i as const yazılıbmış kimi infer edir: hər property readonly və literal olur, array isə readonly [1, 2] tuple-ına çevrilir."
          />
        </div>
      </Section>
    </Article>
  )
}
