import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Custom properties". Technical terms (custom property, var(), cascade, inherit,
 * computed value, unset, initial, token, fallback, @property…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Custom property də property-dir',
    caption:
      ':root-dakı --gap eynilə color kimi cascade olunur və inherit olunur. html-dən aşağı hər element eyni computed --gap alır: 8px.',
  },
  {
    title: 'card onu əvəz edir',
    caption:
      'card --gap: 2em elan edir. Brauzer onu 2em mətni kimi saxlayır: qeydiyyatsız custom property-nin tipi yoxdur, ona görə card-ın font-size-ı 10px olsa da, heç nə onu px-ə çevirmir.',
  },
  {
    title: 'Mətn kimi inherit olunur',
    caption:
      'item card-ın computed --gap-ını inherit edir və həmin computed value hələ də 20px yox, 2em token-idir. em hələ heç nəyə görə ölçülməyib.',
  },
  {
    title: 'var() computed-value vaxtı əvəz olunur',
    caption:
      'item-in padding-i compute olunanda var(--gap) item-in öz --gap-ı ilə əvəz olunur: padding: 2em. em yalnız bundan sonra, item-in 20px font-una görə həll olunur: 40px.',
  },
  {
    title: '--gap-ı oxu',
    caption: 'getPropertyValue custom property-nin computed value-sunu oxuyur: html-də 8px, item-də isə çevrilməmiş 2em.',
  },
  {
    title: 'padding-i oxu',
    caption: 'padding əsl uzunluq property-sidir, ona görə computed value-su px-dir: card-ın 2 × 10px-i yox, 2 × 20px = 40px.',
  },
  {
    title: 'Yuxarıda dəyiş',
    caption:
      'setProperty card-ın inline style-ına --gap: 4px qoyur. --gap-ı inherit edən hər element yenidən compute olunur, item-in padding-inə toxunmadan o da dəyişir.',
  },
  {
    title: 'padding arxasınca gəlir',
    caption: 'item-in padding-i indi 4px-dir. Theme-lər belə dəyişir: yuxarıda bir custom property-ni dəyiş, aşağıdakı hər var() yenidən compute olunsun.',
  },
  {
    title: 'Cascade var()-ı yoxlaya bilmir',
    caption:
      'bad-in iki color declaration-u var. Parse vaxtı var() olan dəyər yoxlanmadan qəbul olunur, ona görə hər ikisi etibarlıdır və sonrakı qalib gəlir. color: red atılır.',
  },
  {
    title: 'Computed-value vaxtı etibarsız',
    caption:
      'Əvəzetmə color: 4px verir, bu isə rəng deyil. Brauzer bunu yalnız indi, cascade bitəndən çox sonra görür. color: red-ə qayıda bilməz: o declaration artıq uduzub.',
  },
  {
    title: 'O, unset kimi davranır',
    caption:
      'Computed-value vaxtı etibarsız olan declaration unset kimi işləyir. color inherit olunur, ona görə unset inherit deməkdir: bad card-ın yaşılını, rgb(0, 128, 0)-ı alır. Qırmızını yox.',
  },
  {
    title: 'Dəyərlər istifadə olunana qədər token-dir',
    caption:
      'Custom property ağac boyu mətn daşıyır. Bu mətnin məna kəsb edib-etmədiyi hər var()-da, onu işlədən property-də ayrıca həll olunur və uyğunsuzluğu cascade tutmur.',
  },
]

export const legend = ['fokusda', 'dəyər mərhələsi', 'qalib, nəticə', 'kənara düşüb', 'etibarsız']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Custom property</Term> dəyərini brauzerin başa düşmədiyi adi property-dir. O, cascade olunur, inherit
          olunur və computed value-su sənin yazdığın mətndir, yalnız içindəki <Code>var()</Code>-lar əvəz olunub. Əsl
          property-dəki <Code>var()</Code> isə <Term>computed-value vaxtı</Term>, compute olunan elementin üzərində, həmin
          elementin öz custom property dəyəri ilə doldurulan boşluqdur. Brauzer nəticənin property üçün məna kəsb
          edib-etmədiyini yalnız boşluq dolandan sonra öyrənir. O vaxta cascade bitib, ona görə uyğunsuzluq əvvəlki
          declaration-a qayıda bilməz.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Declared">
            <Code>var()</Code> olan istənilən dəyər parse vaxtı yoxlanmadan qəbul olunur. O, cascade-ə daxil olur və
            digərləri kimi specificity və sıraya görə başqa declaration-ları üstələyə bilər.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Substituted">
            property compute olunanda hər <Code>var(--x)</Code> elementin computed <Code>--x</Code>-i ilə, ya da{' '}
            <Code>--x</Code> heç təyin olunmayıbsa, vergüldən sonrakı fallback ilə əvəz olunur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Computed">
            əvəz olunmuş mətn property-nin dəyəri kimi parse olunur və adi qaydada compute olunur (<Code>2em</Code> →{' '}
            <Code>40px</Code>). Parse olunmursa, property <Code>unset</Code> kimi davranır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Custom property-lər həmişə inherit olunur (@property ilə inherits: false qeydiyyatdan keçməyibsə).',
            'Qeydiyyatsız custom property-nin computed value-su onun token-ləridir: 2em 2em qalır və sonra onu işlədən hər property tərəfindən həmin elementin font ölçüsünə görə həll olunur.',
            'Custom property-nin içindəki var() onu elan edən elementdə əvəz olunur; uşaqlar formulu yox, nəticəni inherit edir.',
            'var(--x, fallback)-dakı fallback yalnız --x olmayanda (guaranteed-invalid value) işlənir, dəyəri yanlış tipdə olanda yox.',
            'Computed-value vaxtı etibarsız olan declaration unset olur: inherit olunan property-lər üçün inherit, qalanları üçün initial. Uduzan declaration-lar uduzmuş qalır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Fallback yanlış tipi düzəltmir">
            <Code>--size: 12px</Code> olanda <Code>color: var(--size, blue)</Code> 12px qoyur, bu etibarsızdır və
            element valideyninin rəngini inherit edir. blue heç yoxlanmır.
          </Trap>
          <Trap title="İki declaration təhlükəsizlik toru deyil">
            Əvvəl sadə dəyər, sonra daha mürəkkəbini yazmaq hiyləsi parser-in rədd edə biləcəyi dəyərlər üçün işləyir.{' '}
            <Code>var()</Code> olan dəyər parse vaxtı heç vaxt rədd olunmur, ona görə sonradan cəfəngiyat olduğu bilinsə
            də, sadəni həmişə əvəz edir. Əvəzində <Code>@supports</Code> və ya <Code>var()</Code>-ın içində fallback
            işlət.
          </Trap>
          <Trap title="@property ona tip verir">
            <Code>@property --gap {'{'} syntax: '&lt;length&gt;'; inherits: true; initial-value: 0px {'}'}</Code>{' '}
            <Code>--gap</Code>-ı onu elan edən elementdə px-ə compute edir: bu nümunədə card-ın 2em-i 20px olur, item 20px-i
            inherit edir və padding-i 40px yox, 20px olur. Tipli property animasiya da oluna bilir.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            <Code>getPropertyValue('--gap')</Code> custom property-nin computed value-sunu mətn kimi qaytarır.
            Rənglər <Code>rgb()</Code> kimi qayıdır: green <Code>rgb(0, 128, 0)</Code>-dır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="Hər iki paraqrafın fallback-i blue-dur. Hər biri hansı rəngdədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="--missing heç yerdə təyin olunmayıb, ona görə a fallback-i işlədir: blue. --c təyin olunub, ona görə b 12px qoyur və fallback-ə heç baxmır. color: 12px computed-value vaxtı etibarsızdır, ona görə unset kimi işləyir və default qaranı inherit edir."
          />
          <Quiz
            filename="predict.html"
            question="İkinci margin-left red-ə bərabər custom property işlədir. p hansı margin-i alır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="margin-left: var(--w) sonra gəldiyi və var() yoxlanmadan qəbul olunduğu üçün cascade-də 30px-i üstələyir. O, red qoyur, bu isə uzunluq deyil, ona görə declaration unset kimi işləyir. margin-left inherit olunmur, ona görə unset initial-dır: 0px. 30px itib."
          />
          <Quiz
            filename="predict.html"
            question="kid --n-i 5 edir. Onun eni nə qədərdir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="--w :root-da compute olunur, orada var(--n) 1-dir, ona görə computed value-su calc(1 * 10px)-dir. kid bu hazır mətni inherit edir; onun öz --n: 5-i --w-ya geri çatmır. --w-nın --n-in arxasınca getməsi üçün --w-nı --n-i təyin edən elementdə (və ya * ilə hər elementdə) elan et."
          />
        </div>
      </Section>
    </Article>
  )
}
