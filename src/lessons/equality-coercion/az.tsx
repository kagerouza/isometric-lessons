import type { StepCopy } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for the equality and coercion lesson. Technical terms (coercion, truthy, falsy, primitive,
 * NaN, typeof…), code and scene labels stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'null yalnız undefined-ə bərabərdir',
    caption:
      'null == undefined xüsusi qayda ilə true olur. null == 0 isə false-dur: qayda null-u öz stansiyasında saxlayır. O heç vaxt number-ə çevrilmir, ona görə başqa heç nəyə bərabər deyil.',
  },
  {
    title: 'String number ilə qarşılaşır',
    caption:
      "== ilə string number ilə müqayisə olunanda əvvəlcə number-ə çevrilir: '5' 5 olur və 5 5-ə bərabərdir. === heç bir stansiyaya girmir: type-lar fərqlidir, cavab false-dur.",
  },
  {
    title: 'Boolean əvvəlcə number olur',
    caption:
      "Boolean heç vaxt boolean kimi müqayisə olunmur. true 1 olur, sonra '1' də 1 olur və 1 == 1. 2 == true-nun false olmasının səbəbi də budur: true 'istənilən truthy' yox, 1-dir.",
  },
  {
    title: '[] == false, stansiya-stansiya',
    caption:
      "false 0 olur. Array number ilə qarşılaşır, ona görə primitive-ə çevrilir: [].toString() '' verir. String number ilə qarşılaşır: '' 0 olur. 0 == 0, yəni boş array false-a bərabərdir.",
  },
  {
    title: 'Obyekt əvvəl valueOf, sonra toString soruşur',
    caption:
      "Primitive ilə müqayisə olunan obyektdən primitive istənilir. ToPrimitive əvvəl valueOf-u çağırır, o obyekt qaytarsa toString-i. box 42 verir; sonra '42' 42 olur və tutuşurlar.",
  },
  {
    title: "typeof null 'object' deyir",
    caption:
      "typeof null 'object'-dir: JavaScript-in ilk versiyasından qalan, heç vaxt düzəlməyəcək bug. null-u yoxlamaq üçün müqayisə et: x === null. x == null isə null və undefined-i birlikdə tutur.",
  },
  {
    title: 'NaN özünə bərabər deyil',
    caption:
      'Hər iki tərəf compare-ə dəyişmədən çatır, number qaydaları isə deyir ki, NaN heç nəyə, özünə də bərabər deyil. Object.is(NaN, NaN) true-dur: o "bərabər ədədlərdir?" yox, "eyni dəyərdir?" soruşur.',
  },
  {
    title: '0 və -0',
    caption:
      "Number qaydalarına görə 0 və -0 bərabərdir, ona görə === true deyir. Object.is onları ayırır. Onu yalnız sıfırın işarəsi və ya NaN vacib olanda işlət; qalan hər yerdə === düzdür.",
  },
  {
    title: '0.1 + 0.2 0.3 deyil',
    caption:
      'Burada coercion yoxdur: ədədlər ikilik floating point-dir, 0.1 və 0.2-nin dəqiq ikilik forması yoxdur. Cəmləri 0.30000000000000004 olur. Pulu tam sentlərlə, ya da müəyyən dəqiqliklə müqayisə et.',
  },
  {
    title: 'Truthiness: falsy siyahısı qısadır',
    caption:
      "if (x) x-i boolean-a çevirir. Falsy olanlar: false, 0, -0, 0n, '', NaN, null, undefined. Qalan hər şey truthy-dir: [], {} və '0' string-i də.",
  },
]

export const legend = ['bu addımda çevrilən', 'olduğu kimi işlənən', 'əvvəlki forması', 'true', 'false']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>===</Code> heç nəyi çevirmədən müqayisə edir: fərqli type-lar sadəcə bərabər deyil. <Code>==</Code>{' '}
          isə <Term>abstract equality</Term> alqoritmini (spec-də IsLooselyEqual) işlədir: hər dəfə bir tərəfi çevirir
          və hər iki tərəfin type-ı eyni olana qədər yenidən başlayır. Bu, sənin nə demək istədiyini təxmin etmək yox,
          qısa və sabit stansiya siyahısıdır. Obyektlər üçün <Code>===</Code>-in nə demək olduğu (eyni reference){' '}
          <LessonLink course="js" slug="values-references">Dəyərlər və reference-lar</LessonLink> dərsindədir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-[#334155]" name="null?">
            <Code>null</Code> və <Code>undefined</Code> bir-birinə bərabərdir, başqa heç nəyə yox. Onlar heç vaxt
            çevrilmir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="bool→num">
            hansı tərəfdə olursa olsun boolean əvvəlcə number olur: <Code>true</Code> 1, <Code>false</Code> 0.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="obj→prim">
            primitive ilə müqayisə olunan obyektdən primitive istənilir: <Code>valueOf()</Code>, sonra{' '}
            <Code>toString()</Code> (varsa, <Code>Symbol.toPrimitive</Code>).
          </KeyItem>
          <KeyItem swatch="bg-stack" name="str→num">
            number ilə müqayisə olunan string number olur: <Code>''</Code> 0, <Code>'abc'</Code> NaN.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="compare">
            artıq type-lar eynidir, müqayisə strict-dir. İki obyekt yalnız eyni obyekt olanda bərabərdir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Default olaraq === işlət. Yeganə geniş yayılmış istisna x == null-dur: "null və ya undefined" deməkdir, başqa heç nə.',
            '== ilə boolean-lar hər şeydən əvvəl number olur, ona görə x == true yalnız 1-ə çevrilən dəyərlər üçün true-dur.',
            "typeof null 'object'-dir. null-u x === null ilə yoxla.",
            'NaN özünə bərabər olmayan yeganə dəyərdir. Number.isNaN(x) işlət, "eyni dəyər" lazım olanda isə Object.is.',
            "Truthiness ayrıca çevrilmədir (ToBoolean): yalnız false, 0, -0, 0n, '', NaN, null və undefined falsy-dir.",
            'Number hesabı ikilik floating point-dir: hesablanmış onluq kəsrləri heç vaxt === ilə müqayisə etmə.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="if (!x) 0 və '' dəyərlərini də yox sayır">
            <Code>if (!count)</Code> və ya <Code>if (count == false)</Code> kimi yoxlama <Code>0</Code>,{' '}
            <Code>''</Code> və <Code>NaN</Code>-ı da tutur. 0 real dəyər olanda (qiymət, say, index) nəyi nəzərdə
            tutursansa onu yoxla: <Code>count == null</Code>, default üçün isə <Code>||</Code> əvəzinə <Code>??</Code>.
          </Trap>
          <Trap title="null == 0 false-dur, amma null >= 0 true">
            Müqayisə operatorları (<Code>&lt; &gt; &lt;= &gt;=</Code>) bərabərlik qaydalarını işlətmir: onlar{' '}
            <Code>null</Code>-u 0-a çevirir. Beləliklə <Code>null</Code> 0-a nə bərabərdir, nə də ondan böyükdür, amma
            "böyük və ya bərabər"dir.
          </Trap>
          <Trap title="indexOf NaN-ı tapa bilmir">
            <Code>indexOf</Code> <Code>===</Code> işlədir, ona görə NaN üçün -1 qaytarır. <Code>includes</Code>,{' '}
            <Code>Set</Code> və <Code>Map</Code> SameValueZero işlədir: NaN NaN-a, 0 isə -0-a uyğun gəlir.
          </Trap>
          <Trap title="Obyekt nəyə bərabər olacağını özü seçə bilər">
            <Code>==</Code> sənin <Code>valueOf</Code> və ya <Code>toString</Code> metodunu çağırır, ona görə istənilən
            obyekt istənilən string-ə və ya number-ə bərabər edilə bilər. Review etdiyin koddan <Code>==</Code>-i
            uzaq tutmaq üçün bir səbəb də budur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Array-lər, null və >=: nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="[1] əvvəlcə '1', sonra 1 olur; [1, 2] '1,2' olur. null yalnız undefined-ə bərabərdir, undefined == 0 isə heç nəyi çevirmir, ona görə hər ikisi false-dur. Amma >= null-u 0-a çevirir: null >= 0 true, null > 0 false."
          />
          <Quiz
            question="Array və Set-də NaN: nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="indexOf === ilə müqayisə edir, ona görə NaN-ı heç vaxt tapmır. includes və Set SameValueZero işlədir: NaN NaN-a, -0 isə 0-a uyğun gəlir. Set bir NaN və bir sıfır saxlayır."
          />
          <Quiz
            question="Bu priceLabel-i təsdiqləyərdinmi? Mağazada bəzi mallar pulsuzdur."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Yox. !price 0 üçün true-dur, ona görə pulsuz mal da qiyməti qoyulmamış mal kimi 'price on request' göstərir. if (price == false) də eyni bug-ı verir. Nəyi nəzərdə tutursansa onu yoxla: if (price == null)."
          />
        </div>
      </Section>
    </Article>
  )
}
