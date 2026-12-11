import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Constraints, keyof and indexed access". Technical terms (constraint,
 * extends, keyof, indexed access, property, key, slot, literal, union, argument, error…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Tələb olunan forma',
    caption: 'HasLength number tipli length property-si olan hər şeyi təsvir edir: string-lər, array-lər və onu olan adi obyektlər.',
  },
  {
    title: 'Slot-un qapısı olur',
    caption: 'T extends HasLength constraint-dir. T yenə hər call-da doldurulur, amma yalnız HasLength-ə assignable olan type-larla.',
  },
  {
    title: 'Body length-i işlədə bilər',
    caption: 'Constraint olmasaydı, a.length error olardı: ixtiyari T-də o olmaya bilər. Constraint ilə hər T-nin number length-i olduğu məlumdur.',
  },
  {
    title: 'String-lər qapıdan keçir',
    caption: 'İki string-in də length-i var, ona görə keçirlər. T return type-ın özüdür, ona görə TypeScript literal-ları saxlayır: w "ab" | "abc"-dir.',
  },
  {
    title: 'Array-lər də keçir',
    caption: 'number[]-in də length-i var. Constraint yalnız formanı yoxlayır; T-nin özü HasLength yox, number[] olur.',
  },
  {
    title: 'number geri qaytarılır',
    caption: 'number-ın length property-si yoxdur, ona görə HasLength-ə assignable deyil. Call argument-də rədd edilir.',
  },
  {
    title: 'keyof key-ləri sıralayır',
    caption: 'keyof User User-in property adlarından ibarət type-dır: "id" | "name" union-u. Hər key öz-özlüyündə literal type-dır.',
  },
  {
    title: 'Key type-lı dəyişən',
    caption: "key 'id' və ya 'name' qəbul edir, başqa heç nə. tsc type-ı keyof User kimi yazır; bu \"id\" | \"name\" ilə eyni set-dir.",
  },
  {
    title: 'Bir slot digərini məhdudlaşdırır',
    caption: 'getProp-un iki slot-u var. K extends keyof T: T-ni nə doldurursa, K-nın hansı key-lər ola biləcəyini o həll edir. T[K] return type-ı indexed access-dir.',
  },
  {
    title: "K = 'id', deməli T[K] number-dır",
    caption: 'u T-ni User ilə doldurur, ona görə K User-in key-i olmalıdır. \'id\' K-nı doldurur və T[K] User["id"] olur: number, property-nin dəqiq type-ı.',
  },
  {
    title: "K = 'name', deməli string",
    caption: 'Eyni funksiya, başqa key. User["name"] string-dir, ona görə nm string-dir. Union yox, any yox: hər call bir property-nin dəqiq type-ını oxuyur.',
  },
  {
    title: 'Key deyil: error',
    caption: "'age' keyof User-də yoxdur, ona görə K-nı doldura bilməz. Hərf səhvi o[k] işləməmişdən call-da tutulur.",
  },
]

export const legend = ['indi yoxlanır', 'məlum type', 'keçir / uyğundur', 'rədd edilib', 'hələ doldurulmayıb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Adi type parameter hər şeyi qəbul edir, ona görə body onun haqqında heç nə fərz edə bilməz.{' '}
          <Term>Constraint</Term>, yəni <Code>T extends Shape</Code>, slot-un qarşısına qapı qoyur: call onu yalnız{' '}
          <Code>Shape</Code>-ə assignable type ilə doldura bilər, əvəzində body <Code>Shape</Code>-in vəd etdiyi hər şeyi
          işlədə bilər. <Code>keyof T</Code> obyekt type-ını onun key-lərinin union-una çevirir, <Code>T[K]</Code> (
          <Term>indexed access</Term>) isə bir property-nin type-ını geri oxuyur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Constraint">
            qapı: <Code>T extends HasLength</Code>, <Code>K extends keyof T</Code>.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="keyof">
            literal key type-larının union-u: <Code>keyof User</Code> <Code>"id" | "name"</Code>-dir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="T[K]">
            həmin key-dəki property type-ı: <Code>User["id"]</Code> <Code>number</Code>-dır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'T extends X o deməkdir ki, T X-ə assignable olmalıdır. Bu type deyil, alt həddir: T yenə argument-in dəqiq type-ı ilə doldurulur.',
            'Body-də constraint-li T X kimi işlədilə bilər (onun property-ləri və method-ları əlçatandır).',
            'Constraint-ə uymayan argument həmin argument-də error-dur.',
            'keyof T T-nin məlum key-lərinin literal type kimi union-udur; index signature ilə string | number (və ya number) olur.',
            'T[K] property type-ını tapır; K union olanda həmin property type-larının union-unu verir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Constraint nəticə deyil">
            <Code>longest([1, 2], [3])</Code> <Code>HasLength</Code> yox, <Code>number[]</Code> qaytarır. Parametri
            constraint-li <Code>T</Code> əvəzinə <Code>a: HasLength</Code> kimi yazsan, dəqiq type return-də itir.
          </Trap>
          <Trap title="Union key union dəyər verir">
            Key yalnız <Code>'id' | 'name'</Code> kimi məlumdursa, <Code>T[K]</Code> <Code>number | string</Code>-dir.
            Dəqiq nəticə üçün call-da dəqiq key lazımdır.
          </Trap>
          <Trap title="Index signature-ın keyof-u number-ı da daxil edir">
            <Code>{'keyof { [key: string]: boolean }'}</Code> <Code>string | number</Code>-dır, çünki JavaScript rəqəm
            key-lərini string-ə çevirir. Key-lərdən string qurursansa, <Code>{'K & string'}</Code> ilə süz.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Hansı call-lar qapıdan keçir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="String-lərin, array-lərin və length property-si olan obyekt literal-ının hamısında length: number var. Yalnız 5-də yoxdur, ona görə yalnız 7-ci sətir error-dur."
          />
          <Quiz
            question="Qeyri-dəqiq key: v-nin type-ı nədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="K 'id' | 'name' ilə doldurulur, ona görə T[K] User['id' | 'name']-dir, bu da iki property type-ının union-udur: number | string, string | number kimi yazılır."
          />
          <Quiz
            question="Dictionary-nin keyof-u: dk-nın type-ı nədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="String index signature rəqəm key-lərini də qəbul edir, çünki runtime-da obj[1] obj['1'] ilə eynidir. Ona görə keyof string | number verir."
          />
        </div>
      </Section>
    </Article>
  )
}
