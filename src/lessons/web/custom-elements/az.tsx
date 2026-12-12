import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Custom elements". Technical terms (custom element, upgrade, constructor, callback,
 * attribute, prototype, registry, define, instanceof…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Naməlum tag yenə də element-dir',
    caption:
      'Parser <x-tag>-i heç bir script onu define etməzdən əvvəl görür. Defisli adlar etibarlı custom element adlarıdır, ona görə o, adi HTMLElement olur və attribute-ları ilə birlikdə gözləyir.',
  },
  {
    title: 'Hələ XTag deyil',
    caption:
      'Class mövcuddur, amma brauzer onu tag-ə bağlamayıb. instanceof XTag false-dur: bu element hələ undefined custom element-dir.',
  },
  {
    title: 'define() artıq mövcud olanı upgrade edir',
    caption:
      'customElements.define adı qeydiyyata alır. Sonra brauzer document-də artıq olan hər <x-tag>-i upgrade edir: constructor-u mövcud element üzərində işlədir. Element artıq connected-dir.',
  },
  {
    title: 'Mövcud attribute-lar əvvəl işləyir',
    caption:
      'size HTML-də var idi və size observe olunur. Upgrade zamanı attributeChangedCallback onun üçün köhnə dəyər null ilə, connectedCallback-dən əvvəl işləyir.',
  },
  {
    title: 'Sonra connectedCallback',
    caption:
      'Element document-dədir, ona görə connectedCallback sonuncu işləyir. Attribute-lara və ya DOM-a ehtiyacı olan setup-ı constructor-da yox, burada et.',
  },
  {
    title: 'İndi o, XTag-dir',
    caption:
      'Upgrade eyni obyektin prototype-ını dəyişdi. define()-dan əvvəl götürülən early reference-ı indi instanceof XTag yoxlamasından keçir; heç nə əvəz olunmayıb.',
  },
  {
    title: 'Observe olunan attribute dəyişir',
    caption: 'setAttribute("size", "l") attributeChangedCallback-i köhnə və yeni dəyərlə sinxron işlədir.',
  },
  {
    title: 'Observe olunmayan attribute-lar səssizdir',
    caption:
      'title observedAttributes-da yoxdur, ona görə attribute dəyişir, amma heç bir callback işləmir. Siyahı bir dəfə, define() anında oxunur.',
  },
  {
    title: 'createElement constructor-u dərhal işlədir',
    caption:
      'Ad define olunub, ona görə createElement dərhal XTag qurur. Constructor elə o an işləyir, amma element heç bir document-də deyil: isConnected false-dur.',
  },
  {
    title: 'Yaradılmaq connected olmaq deyil',
    caption:
      'createElement ilə append arasında heç bir connectedCallback işləməyib. Uşaqları və ya attribute-ları oxuyan constructor hələ heç nə görməzdi.',
  },
  {
    title: 'append onu connect edir',
    caption: 'Element-i document-ə əlavə etmək connectedCallback-i işlədir. Onun id-si yoxdur, ona görə "-" log edir.',
  },
  {
    title: 'remove disconnect edir',
    caption:
      'Element-i çıxarmaq disconnectedCallback-i işlədir. Onu başqa yerə köçürmək əvvəlcə disconnected, sonra yenidən connected işlədir, ona görə birində təmizlə, digərində qur.',
  },
  {
    title: 'Yadda saxlanacaq sıra',
    caption:
      'Upgrade və ya yaratma: constructor. Artıq mövcud olan observe olunan attribute-lar: attributeChangedCallback. Document-də: connectedCallback. Ondan çöldə: disconnectedCallback.',
  },
]

export const legend = ['işləyən callback / diqqətdə', 'XTag-ə upgrade olunub', 'qeydiyyatlı ad', 'adi HTMLElement']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Custom element</Term> adı qeydiyyata alınanda brauzerin prototype-ını dəyişdiyi adi element-dir. Tag-lər
          class-dan əvvəl görünə bilər: onlar adi element kimi gözləyir, <Code>customElements.define</Code> isə
          document-də artıq olan hər birini yerində <Term>upgrade</Term> edir. Bundan sonra brauzer class-ının dörd
          metodunu müəyyən anlarda, həmişə sinxron çağırır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-neutral" name="Undefined">
            class-ı hələ olmayan etibarlı custom ad. Inline element kimi render olunur və <Code>:not(:defined)</Code>-a
            uyğun gəlir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Dörd callback">
            <Code>constructor</Code> (upgrade və ya yaratma), <Code>attributeChangedCallback</Code> (yalnız observe olunan
            attribute-lar), <Code>connectedCallback</Code> (document-ə əlavə olunanda),{' '}
            <Code>disconnectedCallback</Code> (çıxarılanda).
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Upgrade olunub">
            eyni obyekt, indi <Code>XTag.prototype</Code> ilə. <Code>define()</Code>-dan əvvəl götürülən reference-lar
            işləməyə davam edir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Upgrade zamanı sıra belədir: constructor, sonra artıq mövcud olan hər observe olunan attribute üçün attributeChangedCallback, sonra connectedCallback.',
            'Ad define olunubsa, createElement constructor-u dərhal işlədir; connectedCallback isə əlavə olunanadək gözləyir.',
            'Yalnız static observedAttributes-da sadalanan attribute-lar attributeChangedCallback-i işə salır və siyahı define() anında bir dəfə oxunur.',
            'Element-i köçürmək (başqa valideynə append) əvvəlcə disconnectedCallback, sonra connectedCallback işlədir.',
            'Adlarda defis olmalıdır və hər registry-də yalnız bir dəfə define oluna bilər; ikinci define() xəta atır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="İşi constructor-da yox, connectedCallback-də et">
            <Code>createElement</Code>-in çağırdığı constructor heç bir attribute və uşaq görmür və onları əlavə etməyə
            icazəsi yoxdur. Attribute-ları <Code>connectedCallback</Code>-də oxu və render et, onun bir neçə dəfə işləməsinə
            qarşı da qoruma qoy.
          </Trap>
          <Trap title="Undefined məzmunun görünməsi">
            <Code>define()</Code>-dan əvvəl tag öz xam uşaqlarını stilsiz göstərir. Onu{' '}
            <Code>{':not(:defined) { visibility: hidden }'}</Code> ilə gizlət və ya <Code>customElements.whenDefined</Code>-i
            gözlə.
          </Trap>
          <Trap title="Upgrade-dən əvvəl təyin olunan property-lər">
            Undefined element-də <Code>el.value = 1</Code> sonradan class-ın setter-ini gizlədən own property yaradır.{' '}
            <Code>connectedCallback</Code>-də own property-ləri yoxla və onları yenidən tətbiq et.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            Callback-lər <Code>define()</Code>, <Code>setAttribute</Code>, <Code>append</Code> və <Code>remove</Code>{' '}
            içində sinxron işləyir, ona görə log sırası çağırış sırasıdır. Headless Edge-də işləyir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="Hər constructor nə log edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Birinci x-a define() tərəfindən upgrade olunur və onun data-n attribute-u çoxdan parse olunub, ona görə constructor 1 görür. createElement constructor-u setAttribute-dan əvvəl işlədir, ona görə ikincisi null görür."
          />
          <Quiz
            filename="predict.html"
            question="Element #a-dan #b-yə köçür. Nə log olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="define() #a-nın içindəki element-i upgrade edib connect edir. #b-yə append onu əvvəlcə çıxarır (out), sonra yenidən əlavə edir (in b): köçürmə disconnect üstəgəl connect-dir."
          />
          <Quiz
            filename="predict.html"
            question="Gizli element nə vaxt görünür?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation=":not(:defined) onu əvvəlcə gizlədir. define() onu sinxron upgrade edir, ona görə növbəti sətirdə o artıq :defined və inline-dır. whenDefined promise resolve edir, ona görə onun callback-i script-dən sonra işləyir və sonuncu log edir."
          />
        </div>
      </Section>
    </Article>
  )
}
