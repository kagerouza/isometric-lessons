import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Conditional types". Technical terms (conditional type, extends, union,
 * distribution, distributive, never, branch, type parameter, tuple, assignable…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İçində çəngəl olan type',
    caption:
      'IsString<T> T haqqında bir sual verir: o, string-ə assignable-dırmı? "Hə" true branch-ə gedib true verir, "yox" false branch-ə gedib false verir.',
  },
  {
    title: "Ona 'hi' ver",
    caption: "TypeScript T = 'hi' yerinə qoyur və check-i işlədir. 'hi' literal-ı string-in subtype-ıdır.",
  },
  {
    title: "'hi' true branch-ə gedir",
    caption: 'Check keçir, ona görə bütün conditional true branch-ə çevrilir: A true type-ıdır.',
  },
  {
    title: '42 false branch-ə gedir',
    caption: '42 string-ə assignable deyil, ona görə B false olur. Bir input, bir check, bir branch.',
  },
  {
    title: 'İçəri union girir',
    caption:
      'T extends-in solunda çılpaq type parameter-dir, ona görə conditional distributive-dir. TypeScript string | number-ı bölür və hər üzvü ayrıca yoxlayır.',
  },
  {
    title: 'Üzv-üzv',
    caption:
      'string true-ya, number false-a gedir. Nəticələr yenidən union-a birləşir: true | false, TypeScript bunu boolean kimi göstərir.',
  },
  {
    title: 'Distribution union-u map edir',
    caption:
      'extends unknown həmişə doğrudur, deməli bu, sadəcə üzvlər üzərində dövrdür. Hər üzv öz array-inə çevrilir: (string | number)[] yox, string[] | number[].',
  },
  {
    title: 'Dayandırmaq üçün T-ni bük',
    caption:
      '[T] artıq çılpaq type parameter deyil, ona görə heç nə bölünmür. Union check-ə bir blok kimi girir: [string | number] [string]-ə assignable-dırmı?',
  },
  {
    title: 'Bir check, bir cavab',
    caption: 'number string deyil, ona görə bütün union birlikdə uğursuz olur: E boolean yox, false-dur.',
  },
  {
    title: 'never boş union-dur',
    caption:
      'Distribution check-i hər üzv üçün bir dəfə işlədir. never-in üzvü yoxdur, ona görə check heç işləmir və nəticə boş union-dur: never. Nə true, nə false.',
  },
  {
    title: 'Bükülmüş never yoxlanılır',
    caption: '[never] həqiqi bir elementli tuple type-ıdır və never hər şeyə assignable-dır. Ona görə [never] extends [string] doğrudur: G true-dur.',
  },
  {
    title: 'Union-u filtrləmək',
    caption: 'NonNull null və undefined-ı never-ə göndərir, qalan hər şeyi olduğu kimi saxlayır. Üç üzv girir, hərəsi ayrıca yoxlanılır.',
  },
  {
    title: 'never union-dan yox olur',
    caption:
      'null və undefined never olur; string string qalır. string | never | never string-ə yığılır. Daxili Exclude məhz belə işləyir.',
  },
]

export const legend = ['indi hesablanır', 'input üzvü', 'branch nəticəsi', 'never oldu', 'boşda']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Conditional type</Term> compiler-in type-lar üzərində işlətdiyi if-dir:{' '}
          <Code>T extends U ? X : Y</Code>. <Code>T</Code> məlum olan kimi TypeScript onun <Code>U</Code>-ya
          assignable olub-olmadığını soruşur və bütün ifadəni <Code>X</Code> və ya <Code>Y</Code> ilə əvəz edir. Əsas
          məqam union-lardır: <Code>T</Code> çılpaq type parameter olanda check hər üzv üçün bir dəfə işləyir və cavablar
          yenidən union-a birləşir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Check type">
            <Code>extends</Code>-in solundakı hissə. Çılpaq type parameter-dirsə, conditional <Term>distributive</Term>-dir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Extends type">
            test. Keçmək assignable olmaq deməkdir, <Code>const x: U = t</Code> ilə eyni münasibət.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Branch-lər">
            keçən (true) və ya keçməyən (false) üzvlər üçün yaranan type. <Code>never</Code> branch-i üzvü nəticədən
            çıxarır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Konkret input ilə T extends U ? X : Y dəqiq bir branch-ə çevrilir.',
            'Check type çılpaq type parameter-dirsə və argument union-dursa, hər üzv ayrıca yoxlanılır və nəticələr union-a birləşir: IsString<string | number> true | false-dur, boolean kimi göstərilir.',
            'Distribution yalnız type parameter vasitəsilə baş verir. Union-u birbaşa yazsan, (string | number) extends string, o, bir type kimi yoxlanılır.',
            'Hər iki tərəfi bükmək, [T] extends [U], distribution-u söndürür.',
            'never boş union-dur. never üzərində distributive conditional sıfır dəfə işləyir və never verir.',
            'T hələ həll olunmamış type parameter-dirsə (generic funksiyanın içində), conditional T məlum olana qədər təxirə salınır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="boolean union-dur">
            <Code>boolean</Code> <Code>true | false</Code>-dur, ona görə o da paylanır. <Code>boolean</Code> verilən
            conditional çox vaxt bir branch gözlədiyin yerdə <Code>boolean</Code> qaytarır.
          </Trap>
          <Trap title="never-i yoxlamaq üçün mötərizə lazımdır">
            <Code>T extends never ? true : false</Code> <Code>never</Code> üçün <Code>true</Code> yox,{' '}
            <Code>never</Code> verir. <Code>[T] extends [never]</Code> yaz.
          </Trap>
          <Trap title="Distribution ToArray-i təəccübləndirə bilər">
            <Code>T extends unknown ? T[] : never</Code> <Code>string | number</Code>-ı{' '}
            <Code>string[] | number[]</Code>-a çevirir: hərəsi bir növ saxlayan array-lər. Bir qarışıq array
            istəyirdinsə, T-ni bük və ya conditional olmadan <Code>T[]</Code> yaz.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="boolean-ı çevir: R nədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="boolean true | false-dur, ona görə Flip paylanır. true true branch-ə gedib false olur; false false branch-ə gedib true olur. false | true yenə boolean-dır."
          />
          <Quiz
            question="Parametr vasitəsilə və birbaşa: R1 və R2 nədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Is<SN> union-u T type parameter-i vasitəsilə ötürür, ona görə paylanır: string 'yes', number 'no' verir. R2-də check type birbaşa yazılıb; paylanacaq type parameter yoxdur, ona görə string | number bütöv yoxlanılır və keçmir."
          />
          <Quiz
            question="never-i yoxlamaq: R nədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="T çılpaqdır, ona görə conditional üzvü olmayan never üzərində paylanır. Sıfır check boş union verir: never. [T] extends [never] true verərdi."
          />
        </div>
      </Section>
    </Article>
  )
}
