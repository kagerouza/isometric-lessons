import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Mapped types". Technical terms (mapped type, key, modifier, readonly,
 * optional, key remapping, homomorphic, template literal, never, tuple, union…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: "User-in üç key-i var",
    caption:
      'keyof User onun key-lərinin union-udur: "id" | "name" | "email". Hər key öz modifier-lərini daşıyır: id readonly-dir, email optional-dır.',
  },
  {
    title: 'K hər key-i növbə ilə alır',
    caption: '[K in keyof T] dövrdür. K əvvəlcə "id"-yə bağlanır, sağ tərəf, T[K], isə həmin key-in value type-ını verir: number.',
  },
  {
    title: 'Modifier-lər də gəlir',
    caption:
      'keyof T üzərində mapped type homomorphic-dir: başqa cür deməsən, hər key-in readonly və ?-ini köçürür. Same<User> yenə User-dir.',
  },
  {
    title: '-readonly readonly-ni silir',
    caption: 'readonly-nin qarşısındakı mənfi onu toxunduğu hər key-dən çıxarır. id yazıla bilən olur; digərlərində silinəcək heç nə yox idi.',
  },
  {
    title: '-? key-ləri required edir',
    caption: '-? optional-lığı silir. email required olur və ?-in əlavə etdiyi | undefined da onunla gedir: email: string.',
  },
  {
    title: '+ onları əlavə edir',
    caption: '+readonly və +? modifier-i hər key-ə əlavə edir. Sadə readonly və ya ? + ilə eyni mənanı verir. Bu, bir addımda Readonly<Partial<User>>-dır.',
  },
  {
    title: 'as key-in adını dəyişir',
    caption: 'as hissəsi K-dən yeni key hesablayır. K = "id" üçün template literal "getId" verir. Value getter-ə çevrilir: () => T[K].',
  },
  {
    title: 'Yeni adlı key-lər modifier-ləri saxlayır',
    caption: 'getName və getEmail ardınca gəlir. Hər yeni key gəldiyi key-in modifier-lərini miras alır: getId readonly qalır, getEmail optional qalır.',
  },
  {
    title: 'Key-i atmaq üçün never-ə remap et',
    caption: 'Bu as hissəsi hər key üçün sual verir. id üçün T[K] number-dır, string deyil, ona görə yeni key never olur. never key sadəcə buraxılır.',
  },
  {
    title: 'name keçir',
    caption: 'name üçün T[K] string-dir. Check keçir və key K olaraq qalır: name öz value type-ı ilə saxlanılır.',
  },
  {
    title: 'email keçmir',
    caption:
      'email optional-dır, ona görə T[K] string | undefined kimi oxunur. Bu string-ə assignable deyil, ona görə email də never-ə remap olunur və atılır.',
  },
  {
    title: 'Yalnız name qalır',
    caption: 'never key-lər nəticədən yox olur. Strings<User> { name: string }-dir: mapped type kimi yazılmış key filtri.',
  },
]

export const legend = ['K indi bu key-dir', 'User-in key-i', 'nəticədəki key', 'never-ə remap olunub', 'bitib']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Mapped type</Term> object type quran for dövrüdür. <Code>[K in keyof T]</Code> <Code>T</Code>-nin
          key-lərini bir-bir gəzir; hər biri üçün sağ tərəf value type-ın nə olacağını deyir. İki əlavə nəticəni dəyişir:
          qarşısında + və ya − olan <Term>modifier</Term>-lər (<Code>readonly</Code>, <Code>?</Code>) və yeni key
          hesablayan <Code>as</Code> hissəsi.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="K">
            dövr dəyişəni. Hər dəfə bir key saxlayır, <Code>"id"</Code> kimi literal type olaraq.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="T[K]">
            həmin key-dəki value type. Onu bük, əvəz et və ya olduğu kimi saxla.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="as … never">
            key remapping. as hissəsi nə versə, key o olur; <Code>never</Code> key-in buraxıldığı deməkdir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'keyof T üzərində (homomorphic mapped type) hər key, sən dəyişməsən, öz readonly və ?-ini saxlayır.',
            '-readonly və -? modifier-i silir; +readonly və +? (və ya sadə readonly və ?) onu əlavə edir.',
            '-? həm də ?-in value type-a əlavə etdiyi undefined-ı silir.',
            'as yeni key-i K-dən hesablayır, çox vaxt template literal ilə: `get${Capitalize<K & string>}`. Yeni key mənbə key-in modifier-lərini saxlayır.',
            'never-ə remap olunan key atılır. T[K] üzərində conditional ilə birlikdə bu, key-ləri value type-a görə filtrləyir.',
            'Array və tuple-lar üzərində homomorphic mapped type-lar index key-li object yox, array və tuple verir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Optional | undefined deməkdir">
            strict altında optional key-i oxumaq <Code>string | undefined</Code> verir. <Code>T[K] extends string</Code>{' '}
            kimi filtr hər optional string key-i səssizcə atır, dərsdəki email kimi.
          </Trap>
          <Trap title="Hər mapped type modifier-ləri köçürmür">
            <Code>{"{ [K in 'id' | 'email']: User[K] }"}</Code> <Code>keyof User</Code> üzərində yox, sadə union
            üzərində map edir. tsc <Code>{'{ id: number; email: string | undefined; }'}</Code> verir: id artıq readonly
            deyil, email isə artıq optional deyil.
          </Trap>
          <Trap title="Template-lərdə K & string">
            Generic baxımından <Code>keyof T</Code> <Code>string | number | symbol</Code>-dur, <Code>Capitalize</Code> isə
            yalnız string qəbul edir: intersection olmadan tsc TS2344 verir. <Code>K & string</Code> yalnız string
            key-ləri saxlayır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Tuple üzərində map: R nədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="T tuple olanda homomorphic mapped type yalnız element mövqelərini map edir və nəticəni tuple saxlayır. Hər element öz bir elementli tuple-ına bükülür; length və array method-larına toxunulmur."
          />
          <Quiz
            question="Method-ları at: R nədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="move üçün T[K] funksiya type-ıdır, ona görə as hissəsi never verir və key atılır. x və label check-dən keçmir və öz adlarını saxlayır."
          />
          <Quiz
            question="Hər iki modifier-i sil: R nədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="-readonly readonly-ni, -? isə sual işarəsini silir. -? value type-dan undefined-ı da silir, Opts | undefined-ı açıq yazsa belə, ona görə port sadə number-dır."
          />
        </div>
      </Section>
    </Article>
  )
}
