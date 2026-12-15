import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Types vanish at runtime". Technical terms (type, cast, any, unknown, runtime,
 * validator, check, narrowing, discriminated union, string, number…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Data üçün type',
    caption:
      'User deyir ki, name string, age isə number-dır. Bu söz yalnız compiler-in içində yaşayır: tsc type-ları silib atandan sonra JavaScript-də User-dən heç nə qalmır.',
  },
  {
    title: 'JSON.parse any qaytarır',
    caption:
      'Body kənardan gələn mətndir: burada age "41" string-i kimi gəlib. JSON.parse içində nə olduğunu bilə bilməz, ona görə return type-ı any-dir və bu, yoxlamanı söndürür.',
  },
  {
    title: 'as User: tsc sözünə inanır',
    caption:
      'Cast çevirmə deyil. Heç bir kod yaratmır, sadəcə tsc-yə data-ya User kimi baxmağı deyir. 8-ci sətir eyni şeyi heç name-i olmayan object-ə edir və tsc yenə razıdır.',
  },
  {
    title: 'unknown qəbul edən check',
    caption:
      'parseUser unknown qəbul edir: istənilən dəyər, amma yoxlamayana qədər onunla heç nə etmək olmaz. JSON.parse-dan gələn any unknown-a sığır və yoxlama yenidən başlayır.',
  },
  {
    title: 'Hər test v-ni daraldır',
    caption:
      "typeof və 'in' real runtime testləridir və tsc onlara görə narrowing edir. Üç if-dən sonra v.name string, v.age number-dır, ona görə user bir dənə də cast olmadan qurulur.",
  },
  {
    title: 'Nəticə hansı olduğunu deyir',
    caption:
      'Parsed discriminated union-dur. Çağıran r.user-ə toxunmazdan əvvəl r.ok-u yoxlamalıdır. tsc bütün faylda heç bir error göstərmir, cast-lar da daxil.',
  },
  {
    title: 'Run: səhv data, error yoxdur',
    caption:
      'İndi JavaScript işləyir. ana.age-də "41" var, yəni string, ona görə + 1 mətni birləşdirir və 411 çap edir. Heç nə çökmədi; səhv rəqəm sadəcə proqramın qalanına gedir.',
  },
  {
    title: 'Run: cast çökür',
    caption:
      'ben-in name-i yoxdur, ona görə ben.name undefined-dir və toUpperCase throw edir. Error bu sətri göstərir, buna səbəb olan JSON-dan çox uzaqda.',
  },
  {
    title: 'Run: check rədd edir',
    caption:
      'Eyni body parseUser-dən keçir. typeof "41" number deyil, ona görə error variant-ı qaytarılır. Səhv dəyər sərhəddə dayanır və mesaj field-in adını deyir.',
  },
  {
    title: 'Run: düzgün data keçir',
    caption:
      'age 41 olanda hər test keçir və r.user həqiqətən User-dir. Type ilə dəyər ona görə uyğundur ki, onları kod yoxladı, cast elə dediyi üçün yox. 41 + 1 = 42.',
  },
]

export const legend = [
  'runtime dəyəri, yoxlanmayıb',
  'type və ya yoxlayan kod',
  'dəyər type-ına uyğundur',
  'dəyər type-ına ziddir',
  'silinib: runtime kodu yoxdur',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Type-lar silinir: tsc onları yoxlayır, sonra atır, ona görə işləyən JavaScript <Code>User</Code>-in nə olduğunu
          bilmir (bax: <LessonLink course="typescript" slug="how-tsc-works">tsc necə işləyir</LessonLink>). Proqramın
          içində bu problem deyil, çünki hər dəyəri tsc-nin yoxladığı kod qurub. <Term>Trust boundary</Term>-də isə
          problemdir: request body, <Code>JSON.parse</Code>, <Code>response.json()</Code>, <Code>localStorage</Code>,
          environment dəyişənləri və başqa pəncərədən gələn mesajlar sənə heç bir compiler-in görmədiyi dəyərlər verir.
          Orada onlara verdiyin istənilən type sadəcə iddiadır və onu yalnız runtime kodu yoxlaya bilər.
        </p>
        <KeyList>
          <KeyItem swatch="bg-neutral" name="any">
            <Code>JSON.parse</Code>-ın qaytardığı. Yoxlamanı söndürür və yayılır: ondan oxunan hər şey də{' '}
            <Code>any</Code> olur.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="as User">
            type assertion. Heç bir kod yaratmır, heç nəyi çevirmir; tsc sadəcə soruşmağı dayandırır. Data səhvdirsə,
            bunu sonra, başqa yerdə, ya da heç vaxt bilirsən.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="unknown">
            kənardan gələn data üçün dürüst type: istənilən şeyi saxlayır, amma check onu daraltmayana qədər istifadə
            edə bilməzsən.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Validator">
            <Code>unknown</Code>-dan sənin type-ına gedən və hər field-i həqiqətən yoxlayan funksiya; ya dəyəri, ya da
            error qaytarır. Onu bir dəfə, sərhəddə işlət, kodun qalanı type-a güvənə bilər.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Kənardan gələn data-ya yazılan type annotation və ya cast təxmindir. Onu yalnız işləyən kod yoxlaya bilər.',
            'Kənardan gələn data-ya any yox, unknown type-ı ver və validator onu sənin type-ına çevirsin.',
            'Sərhəddə bir dəfə yoxla və type-lı nəticəni içəri ötür. Hər istifadədə yenidən yoxlama.',
            'Çağıranın baxmalı olduğu nəticə qaytar ({ ok: true, … } | { ok: false, … }) və ya sərhəddə bir aydın error throw et.',
            'Çökməyən səhv dəyər çökəndən pisdir: "41" + 1 "411"-dir və o, yol boyu gedir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Generic fetch helper-ləri gizli cast-dır">
            <Code>{'async function get<T>(url): Promise<T> { return (await fetch(url)).json() }'}</Code> type check-dən
            keçir, çünki <Code>json()</Code> <Code>any</Code> qaytarır. <Code>{'get<User>(…)'}</Code> çağırmaq daha
            nəzakətli <Code>as User</Code>-dir. İkinci quiz bunu göstərir.
          </Trap>
          <Trap title="Type predicate gövdəsi qədər yaxşıdır">
            <Code>v is User</Code> tsc-ni funksiyanın qaytardığı hər şeyə inandırır (bax:{' '}
            <LessonLink course="typescript" slug="type-predicates">Type predicate-lər</LessonLink>). Güvəndiyin hər
            field-i yoxla, yoxsa predicate sadəcə başqa bir cast-dır.
          </Trap>
          <Trap title="Əllə iki dəfə yazma: zod və oxşarları">
            Əllə yazılmış validator ilə <Code>User</Code> interface-i bir-birindən ayrıla bilər. Schema kitabxanaları
            ikisini də bir tərifdən qurur. zod ilə:{' '}
            <Code>{'const User = z.object({ name: z.string(), age: z.number() })'}</Code>, sonra{' '}
            <Code>{'type User = z.infer<typeof User>'}</Code>, və <Code>User.safeParse(data)</Code>{' '}
            <Code>{'{ success: true, data }'}</Code> və ya <Code>{'{ success: false, error }'}</Code> qaytarır: buradakı{' '}
            <Code>parseUser</Code> ilə eyni fikir. Valibot və ArkType da eynisini edir. Dərs onu əllə yazır ki, belə
            kitabxananın sənin üçün nə etdiyini görəsən.
          </Trap>
          <Trap title="as unknown as T">
            Type-lar üst-üstə düşmədiyi üçün tsc cast-ı rədd edəndə <Code>unknown</Code> üzərindən ikiqat cast onu
            susdurur. Review-da bunu yoxlamanın çatışmadığının əlaməti kimi qəbul et.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="any və unknown: tsc hansı sətirləri rədd edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Runtime-da hər iki dəyər eyni object-dir və hər iki sətir 42 çap edərdi. Amma v unknown-dur, ona görə yoxlamayana qədər tsc v.age-ə icazə vermir. w any-dir, ona görə w.age icazəlidir, w.agee və ya w.age.toUpperCase() da icazəli olardı."
          />
          <Quiz
            question="Type-lı loader: tsc nə deyir və nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="JSON.parse any qaytarır, any isə T return type-ına sığır, ona görə load heç bir cast olmadan compile olur. tsc üçün ids number[]-dir, amma runtime-da 'oops' string-idir: length 4, typeof string."
          />
          <Quiz
            question="Az yoxlayan predicate: nə baş verir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="isUser yalnız name-in olduğunu yoxlayır. tsc v is User-ə inanır, ona görə onun bildiyinə görə u.age number-dır. Runtime-da age yoxdur, u.age undefined-dir və toFixed throw edir."
          />
        </div>
      </Section>
    </Article>
  )
}
