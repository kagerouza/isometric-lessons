import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Utility types under the hood". Technical terms (utility type, Partial, Pick,
 * Omit, Record, Exclude, mapped type, conditional type, key, union, never…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Input: User',
    caption: 'Üç key-i olan object type. Aşağıdakı hər utility type onu key-lərinə ayırır və yeni object type qurur.',
  },
  {
    title: 'Partial: mapped type',
    caption: 'K in keyof T T-nin hər key-i üzərində dövr edir. Hər biri üçün eyni value type-ı, T[K]-nı yazır, ? isə onu optional edir.',
  },
  {
    title: 'Draft: hər key optional',
    caption: 'Eyni üç key, eyni value type-lar, indi hamısı optional. strict rejimdə optional key undefined da qəbul edir, ona görə tsc | undefined yazır.',
  },
  {
    title: 'Pick keyof T-ni yox, K-nı gəzir',
    caption: "Partial-dan yeganə fərq: dövr K üzərində gedir, key-lərin bir hissəsi. K extends keyof T yalnız mövcud key-ləri istəməyini təmin edir.",
  },
  {
    title: 'Card: iki key qalır',
    caption: "K 'id' | 'name'-dir, ona görə dövr iki key-ə baş çəkir. email-ə heç baxılmır və o, sadəcə nəticədə olmur.",
  },
  {
    title: 'Exclude: conditional type',
    caption: 'Exclude object-lərlə yox, union-larla işləyir. T extends U-dakı çılpaq T paylanır: şərt hər üzv üçün bir dəfə işləyir.',
  },
  {
    title: "Keys: 'email' never olur",
    caption: "'id' və 'name' 'email'-i extend etmir, ona görə qalırlar. 'email' edir, never-ə çevrilir, never isə union-dan yox olur.",
  },
  {
    title: 'Omit = Pick + Exclude',
    caption: 'Omit-in öz dövrü yoxdur. Saxlanacaq key-ləri Exclude ilə hesablayır, sonra onları Pick-ə ötürür.',
  },
  {
    title: 'Public: email silinib',
    caption: "Exclude keyof User-i 'id' | 'name'-ə çevirir, Pick o ikisini saxlayır. Card ilə eyni forma, sadəcə o biri tərəfdən.",
  },
  {
    title: 'Record: key-lər istənilən yerdən',
    caption: 'Record-un key oxuyacağı T-si yoxdur. Key-ləri özün verirsən və hər biri eyni value type-ı, V-ni alır.',
  },
  {
    title: 'Perms: hər üzv üçün bir key',
    caption: "'admin' | 'guest' union-u iki required key-ə çevrilir, ikisi də boolean.",
  },
  {
    title: "Omit-də typo: error yoxdur",
    caption: "Omit-in K-sı User-in key-i olmalı deyil, sadəcə hər hansı key type olmalıdır. 'emial' heç nəyə uyğun gəlmir, heç nə çıxarılmır və bütün User geri qayıdır.",
  },
  {
    title: 'Pick-də eyni typo: tutulur',
    caption: "Pick-in K-sı keyof T-ni extend edir, ona görə 'emial' constraint-dən keçmir. Built-in Omit-in K-sı da bizimki kimi boşdur.",
  },
]

export const legend = ['indi hesablanır', 'input type-da', 'nəticədə', 'çıxarılıb', 'error']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Built-in utility type-lar compiler sehri deyil. <Code>lib.es5.d.ts</Code>-i aç: hər biri artıq bildiyin iki
          alətdən qurulmuş bir sətirdir. <Term>Mapped type</Term> key-lər set-i üzərində dövr edir və hər key üçün bir
          property yazır; <Term>conditional type</Term> isə union-u üzv-üzv süzür.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Mapped type">
            <Code>{'{ [K in Keys]: … }'}</Code> object qurur. Partial, Pick və Record fərqli key set-ləri və
            modifier-lərlə eyni şeydir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Conditional type">
            union üzərində <Code>T extends U ? never : T</Code> hər üzv üçün bir dəfə işləyir. Exclude və Extract
            budur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Kompozisiya">
            Omit sadəcə Exclude-un saxladığı key-lərin Pick-idir. Öz utility type-larının çoxu da belə qurulur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            <>
              <Code>{'{ [K in keyof T]: T[K] }'}</Code> T-ni köçürür. Modifier qoymaq üçün <Code>?</Code> və ya{' '}
              <Code>readonly</Code>, silmək üçün <Code>-?</Code> / <Code>-readonly</Code> əlavə et.
            </>,
            <>
              <Code>keyof T</Code> üzərində dövr hər property-nin modifier-lərini saxlayır (homomorphic mapped type).
              Record kimi adi key union-u üzərində dövr isə sıfırdan başlayır.
            </>,
            <>
              Yoxlanan type-ı çılpaq type parametri olan conditional type union üzərində paylanır.{' '}
              <Code>never</Code> nəticələr union-dan yox olur, üzvlər belə süzülür.
            </>,
            <>
              <Code>Pick</Code>-in K-sı <Code>keyof T</Code>-ni extend etməlidir. <Code>Omit</Code>-in K-sı isə yalnız{' '}
              <Code>keyof any</Code>-ni (string | number | symbol) extend edir, ona görə səhv yazılmış key səssizcə
              qəbul olunur.
            </>,
            <>
              Utility type-lar compile time-da elan olunmuş type üzərində işləyir. <Code>Partial</Code> runtime
              object-dən heç vaxt heç nə silmir.
            </>,
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Omit key-lərini yoxlamır">
            <Code>Omit&lt;User, 'emial'&gt;</Code> compile olur və User-i dəyişmədən qaytarır. Typo-ların tutulmasını
            istəyirsənsə, sərt versiya yaz: <Code>{'type StrictOmit<T, K extends keyof T> = Omit<T, K>'}</Code>.
          </Trap>
          <Trap title="Union üzərində Omit onu çökdürür">
            <Code>keyof (A | B)</Code> yalnız ikisinin ortaq key-ləridir, ona görə union üzərində Omit yalnız ortaq
            property-ləri saxlayır və variant-ları itirir. Özün paylandır:{' '}
            <Code>{'T extends unknown ? Omit<T, K> : never'}</Code>.
          </Trap>
          <Trap title="Partial bir səviyyə dərindir">
            İç-içə object-lər required key-lərini saxlayır. Deep versiya recursion tələb edir, bu da növbəti dərsdir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Exclude və Extract: A və B nədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="İkisi də union üzərində paylanır. Exclude string-i extend edən hər üzvü atır, Extract isə məhz onları saxlayır. Bu, branch-ləri yerini dəyişmiş eyni conditional type-dır."
          />
          <Quiz
            question="-? modifier-i: R nədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="-? hər key-dən optional-lığı silir, built-in Required də belə yazılıb. O, ?-in a-ya əlavə etdiyi | undefined-i də silir."
          />
          <Quiz
            question="Union üzərində Omit: NoKind nədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="keyof Shape yalnız ortaq key-dir, 'kind'. Exclude onu silir, ona görə Pick heç bir key almır və boş object type qurur. r və side itir."
          />
        </div>
      </Section>
    </Article>
  )
}
