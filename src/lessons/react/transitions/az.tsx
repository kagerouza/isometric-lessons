import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Transitions and priorities". Technical terms (transition, lane, urgent update,
 * isPending, render, commit, memo, state, component, concurrent rendering…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'Mount: App render olur',
    caption: 'İki state eyni mətni saxlayır: text input-u, query isə list-i idarə edir. useTransition isPending və startTransition verir.',
  },
  {
    title: 'Yavaş list',
    caption: 'List üç Item render edir, hər Item busy loop-da 4 ms yandırır. Real app-də yüzlərlə sətir əsl iş görərdi.',
  },
  {
    title: 'Commit',
    caption: 'İlk render bitdi, səhifədə boş input və list görünür. Heç nə pending deyil.',
  },
  {
    title: '"a" yaz: urgent update',
    caption: 'onChange işləyir. setText istifadəçi event-indən gələn adi update-dir, ona görə urgent lane-ə düşür: React onu dərhal, dayanmadan render edəcək.',
  },
  {
    title: 'startTransition',
    caption:
      'startTransition içindəki setQuery isə transition lane-ə düşür. React həm də isPending = true-nu urgent, isPending = false-u isə transition ilə birlikdə növbəyə qoyur.',
  },
  {
    title: 'Urgent render',
    caption:
      'React yalnız urgent lane-i render edir. App text = "a" və isPending = true görür, amma query hələ ""-dir, ona görə memo List-i keçir. Dərhal commit edir: input "a" göstərir.',
  },
  {
    title: 'Transition render başlayır',
    caption: 'İndi React transition lane üzərində işləyir. App query = "a" və isPending = false ilə yenidən render olur, List yeni query ilə render olur.',
  },
  {
    title: 'Hissə-hissə render',
    caption:
      'Transition render dayandırıla biləndir. Component-lər arasında React saata baxır və təxminən hər 5 ms-dən bir brauzerə növbə verir. Bu run-da Item 1-dən sonra dayanır.',
  },
  {
    title: 'Render ortasında "b" yaz',
    caption:
      'Fasilə zamanı növbəti düymə gəlir: text = "ab" urgent, query = "ab" transition. Urgent iş transition-dan üstündür, ona görə React yarımçıq render-i atır. Item 2 "a" üçün heç işləmədi.',
  },
  {
    title: 'Yenə əvvəlcə urgent',
    caption: 'Urgent render təkbaşına işləyir və commit olur: input dərhal "ab" göstərir. List hələ köhnə nəticələri göstərir, isPending true qalır.',
  },
  {
    title: 'Transition yenidən başlayır',
    caption:
      'React transition-ı başdan başlayır. Gözləyən hər iki transition update-i birlikdə işlənir, ona görə List birbaşa "ab" ilə render olur. "a" list-i heç vaxt commit olunmur.',
  },
  {
    title: 'Daha kəsinti yoxdur',
    caption: 'Bu dəfə urgent heç nə gəlmir, ona görə render hər üç Item-i keçir, yenə də hissələr arasında növbə verərək.',
  },
  {
    title: 'Transition commit olur',
    caption: 'Bitmiş render bir dəfəyə commit olur: list "ab" nəticələrini göstərir, isPending yenidən false olur. Yazı heç vaxt list-i gözləmədi.',
  },
]

export const legend = ['indi render olur', 'bu dəfə render olub', 'memo keçib', 'update növbədə']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Hər update bir <Term>lane</Term>, yəni prioritet alır. React həmişə işi olan ən yüksək prioritetli lane-i
          render edir və həmin keçiddə yalnız o lane-in update-lərini götürür. Burada iki lane vacibdir:
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Urgent">
            klikdən, düymə basışından və ya digər discrete event-dən gələn setState. Synchronous render olur, əvvəldən
            commit-ə qədər, dayanmadan. İstifadəçi onu indi görməlidir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Transition">
            <Code>startTransition</Code> içindəki setState. Hissə-hissə render olur: React bir neçə millisaniyədən bir
            brauzerə növbə verir və urgent iş gəlibsə, yarımçıq render-i atıb sonra ən son state ilə yenidən başlayır.
          </KeyItem>
        </KeyList>
        <p>
          Transition render yaddaşdakı ağac surəti üzərində işləyir, ona görə commit-ə qədər gördüyü heç nə görünmür.
          Onu atmağı təhlükəsiz edən də budur, istifadəçi heç vaxt yarımçıq yenilənmiş list görmür.{' '}
          <Code>isPending</Code> transition növbəyə düşdüyü andan commit olunana qədər true-dur.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Yalnız startTransition callback-i daxilində synchronous edilən setState çağırışları transition kimi işarələnir.',
            'Urgent update-lər gözləyən transition-lardan həmişə əvvəl render olur, sonra növbəyə düşsələr belə.',
            'Kəsilmiş transition dayandığı yerdən davam etmir, bütün gözləyən transition update-ləri ilə başdan başlayır.',
            'isPending urgent render-də true, transition commit-ində false olur, ona görə input-u bloklamadan spinner göstərə bilərsən.',
            'Transition controlled input-u idarə edə bilməz: input value-su urgent state-dən gəlməlidir, yoxsa yazı gecikir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="memo olmadan yavaş hissə urgent keçiddə də render olur">
            Urgent render-də App yenidən render olur, qaytardığı hər child da. <Code>List</Code> <Code>memo</Code> ilə
            bükülməsəydi, urgent keçiddə köhnə query ilə render olardı və hər düymə basışı yenə yavaş list-in haqqını
            ödəyərdi. Transition yalnız yavaş subtree urgent render-də keçilə bilirsə kömək edir.
          </Trap>
          <Trap title="await-dən sonrakı və ya timer içindəki kod transition deyil">
            startTransition yalnız callback-i işləyərkən edilən update-ləri işarələyir. <Code>setTimeout</Code> içindəki
            və ya async callback-də <Code>await</Code>-dən sonrakı setState sonra baş verir və adi update-dir. O sonrakı
            setState-i öz <Code>startTransition</Code>-ına bük.
          </Trap>
          <Trap title="Kəsinti render-ə aiddir, sənin koduna yox">
            React yalnız component-lər arasında dayana bilər. 200 ms bloklayan tək component transition olsa da, olmasa
            da 200 ms bloklayır. İşi çoxlu component-ə böl (və ya main thread-dən çıxar) ki, dayanmaq üçün yer olsun.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Sürətli transition ətrafında isPending: nə log olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="startTransition isPending = true-nu urgent update kimi növbəyə qoyur, ona görə App köhnə n və isPending true ilə bir dəfə render olur. Sonra transition lane render olur: n 1 olur və isPending eyni commit-də false-a qayıdır."
          />
          <Quiz
            question="Əvvəl növbəyə düşən, sonra render olan: nə log olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="setB(1) urgent, setA(1) isə transition-dır. React əvvəlcə urgent lane-i render edir, ona görə setA əvvəl çağırılsa da b dəyişir, a isə hələ 0-dır. Transition sonra render olur."
          />
          <Quiz
            question="startTransition içində timer: nə log olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Callback özü heç bir update növbəyə qoymur, sadəcə timer başladır. Ona görə transition boş bitir: isPending true, sonra false olur, n hələ 0-dır. On ms sonra setN(1) heç bir transition-dan kənarda, adi update kimi işləyir."
          />
        </div>
      </Section>
    </Article>
  )
}
