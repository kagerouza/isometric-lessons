import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "as const, satisfies and literal widening". Technical terms (literal, widening,
 * as const, satisfies, annotation, tuple, readonly, config, type, key, error…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'let literal-ı genişləndirir',
    caption: "Dəyər 'get'-dir, amma let-ə sonra başqa dəyər verilə bilər. TypeScript literal type-ı string-ə genişləndirir ki, a = 'post' icazəli qalsın.",
  },
  {
    title: 'const onu saxlayır',
    caption: 'const heç vaxt başqa şey saxlaya bilməz, ona görə type-ı literal-ın özüdür: "get". Widening yoxdur.',
  },
  {
    title: 'Object property-ləri genişlənir',
    caption: "Object const-dur, amma property-ləri yox: runtime-da obj.method = 'put' icazəlidir. Ona görə const-un içində belə hər property genişlənir.",
  },
  {
    title: 'as const: readonly literal-lar',
    caption: 'as const TypeScript-ə dəyərin heç vaxt dəyişməyəcəyini deyir: hər property readonly olur, hər literal olduğu kimi qalır.',
  },
  {
    title: 'Array-lər readonly tuple olur',
    caption: 'as const olmasaydı, bu string[] olardı. Onunla uzunluq və hər mövqe sabitdir: readonly ["get", "post"].',
  },
  {
    title: 'Yoxlamaq üçün type',
    caption: 'Route route-un necə görünməli olduğunu deyir. İndi object-i ona uyğunlaşdırmağın iki yolunu müqayisə et.',
  },
  {
    title: 'Annotation type-ı əvəz edir',
    caption: 'Object Record<string, Route> ilə yoxlanır, sonra onun type-ı elə bu olur. home key-i unudulur: indi istənilən string key-dir.',
  },
  {
    title: 'Heç kimin tutmadığı typo',
    caption: 'annotated.hmoe düzgün string key-dir, ona görə tsc sənə Route verir. Runtime-da isə undefined-dir.',
  },
  {
    title: 'satisfies yoxlayır, sonra kənara çəkilir',
    caption: "Hər value əvvəlki kimi Route ilə yoxlanır. Amma dəyişən object-in öz type-ını saxlayır: hər iki key və literal-ına qədər daraldılmış method.",
  },
  {
    title: 'Literal sağ qalır',
    caption: "routes.home.method string deyil, 'get' | 'post' də deyil, \"get\"-dir. Route-un union-u context rolunu oynadı, ona görə literal genişlənmədi.",
  },
  {
    title: 'İndi typo tutulur',
    caption: 'routes-da yalnız home və login var, ona görə hmoe səssiz undefined yox, error-dur.',
  },
  {
    title: 'satisfies formanı yenə yoxlayır',
    caption: 'Object-in içində səhv yazılmış property Route ilə yoxlamadan keçmir, üstəlik təklif də alırsan. Həm dəqiq type, həm də təhlükəsizlik səndə qalır.',
  },
]

export const legend = ['indi type alır', 'elan olunmuş type', 'dəqiq saxlanılıb', 'genişlənib, literal itib', 'error']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Hər literal ən dəqiq type ilə başlayır: <Code>'get'</Code> <Code>"get"</Code> type-ıdır. Sonra TypeScript
          soruşur: düşdüyü yer nə vaxtsa başqa şey saxlaya bilərmi? Bilərsə, literal <Term>widening</Term> ilə{' '}
          <Code>string</Code>-ə genişlənir. <Code>as const</Code> və <Code>satisfies</Code> yoxlamanı itirmədən dəqiq
          type-ı saxlamağın iki yoludur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-[#475569]" name="Widening">
            <Code>let</Code> dəyişənləri və object property-ləri dəyişkəndir, ona görə onların literal-ları genişlənir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="as const">
            dəyəri dondurulmuş elan edir: readonly property-lər, readonly tuple-lar, ən dərinə qədər saxlanmış
            literal-lar.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="satisfies">
            dəyəri type ilə yoxlayır, amma infer olunmuş type-ı yerində saxlayır. Annotation tərsini edir: dəyişənin
            type-ı annotation-ın özü olur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            <>
              <Code>const x = 'a'</Code> <Code>"a"</Code>-dır; <Code>let x = 'a'</Code> <Code>string</Code>-dir. const-u{' '}
              <Code>let</Code>-ə köçürmək onu yenidən genişləndirir.
            </>,
            <>
              Object və array literal-ları <Code>const</Code>-a mənimsədiləndə belə içindəkiləri genişləndirir: binding
              sabitdir, object isə yox.
            </>,
            <>
              <Code>as const</Code> object property-lərini <Code>readonly</Code> edir, array-ləri <Code>readonly</Code>{' '}
              tuple-a çevirir və ifadənin içində bütün widening-i dayandırır.
            </>,
            <>
              <Code>x: T = value</Code> dəyəri yoxlayır, sonra x-ə T type-ı verir. <Code>value satisfies T</Code> dəyəri
              yoxlayır və x-ə dəyərin öz infer olunmuş type-ını verir.
            </>,
            <>
              <Code>satisfies</Code> excess property check-i də işlədir, ona görə literal-ın içində səhv yazılmış key-lər
              error-dur.
            </>,
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Tək satisfies dondurmur">
            <Code>satisfies</Code> altında literal yalnız hədəf type-da orada literal union olanda sağ qalır,{' '}
            <Code>'get' | 'post'</Code> kimi. Adi <Code>string</Code>-ə qarşı həmişəki kimi genişlənir. İkisini birdən
            almaq üçün <Code>as const satisfies T</Code> yaz.
          </Trap>
          <Trap title="as const Object.freeze deyil">
            Yalnız type-ı dəyişir. Object runtime-da hər hansı başqası qədər dəyişkəndir; adi JavaScript-in ona yazmasına
            heç nə mane olmur.
          </Trap>
          <Trap title="Record<string, T> key uydurur">
            <Code>Record&lt;string, T&gt;</Code> annotation-ı TypeScript-ə hər string-in key olduğunu deyir, ona görə
            typo-lar T kimi oxunur. Real key-ləri saxlamaq üçün <Code>satisfies</Code> işlət, ya da heç olmasa{' '}
            <Code>T | undefined</Code> almaq üçün <Code>noUncheckedIndexedAccess</Code>-i aç.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="const-u köçürmək: y və z nədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="x-in literal type-ı &quot;a&quot;-dır. Onu let-ə mənimsətmək genişləndirir, çünki y-ə yenidən dəyər verilə bilər. Başqa const onu saxlayır."
          />
          <Quiz
            question="Array-dən union: Dir nədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="as const dirs-i readonly [&quot;up&quot;, &quot;down&quot;] tuple-ı edir. Onu number ilə index etmək elementlərinin union-unu verir. as const olmasaydı, string[] olardı və Dir string olardı."
          />
          <Quiz
            question="as const ilə və onsuz satisfies: m1 və m2 nədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Theme-in mode-u adi string-dir, ona görə literal context vermir və t1-də 'dark' genişlənir. t2-də as const əvvəlcə widening-i dayandırır, satisfies isə sadəcə yoxlayır."
          />
        </div>
      </Section>
    </Article>
  )
}
