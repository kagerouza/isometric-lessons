import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Template literal types". Technical terms (template literal type, union, key,
 * Capitalize, infer, route, param, pattern, mapped type, string literal…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Key-lərdən ibarət union',
    caption: 'Key iki string literal-dan ibarət union-dur. Aşağıdakı hər şey bu iki parçadan yeni string-lər qurur.',
  },
  {
    title: 'Hər üzvü Capitalize et',
    caption: 'Capitalize built-in string type-dır: ilk hərfi böyüdür. Union verəndə hər üzv üzərində ayrıca işləyir.',
  },
  {
    title: "Önə 'on' yapışdır",
    caption: 'Template literal type sabit mətni və type boşluqlarını birləşdirir, runtime-dakı template string kimi, amma nəticə type-dır.',
  },
  {
    title: 'İkinci union',
    caption: 'Phase daha iki üzv əlavə edir. İndi doldurulacaq iki boşluq var, hər biri öz union-undan.',
  },
  {
    title: 'İki boşluq: bütün kombinasiyalar',
    caption: 'Hər boşluqda union olanda TypeScript cross product qurur: 2 key × 2 phase = 4 string. 10 üzvlü üç union 1000 edərdi.',
  },
  {
    title: 'İndi string-i parçala',
    caption: 'Params route ilə çağırılacaq. Parça-parça oxusan, onda sabit path hissələri və union kimi almaq istədiyimiz iki :param var.',
  },
  {
    title: 'İlk :param-ı tut',
    caption: "Pattern soldan sağa oxunur. ${string} '/users/'-i udur, infer P növbəti '/'-ə qədər hər şeyi götürür, yəni P = 'id', Rest isə qalan hissədir.",
  },
  {
    title: 'P-ni saxla, qalanında recursion et',
    caption: "True branch P-ni qalan hissənin Params-ı ilə union edib qaytarır. 'id' saxlanır; type '/posts/:postId' üzərində özünü çağırır.",
  },
  {
    title: "Son :param: ardınca slash yoxdur",
    caption: "Birinci pattern param-dan sonra '/' tələb edir və uğursuz olur. İkincidə slash yoxdur, ona görə infer P qalanı götürür: 'postId'.",
  },
  {
    title: 'Param-lar union kimi',
    caption: "Tutulacaq heç nə qalmayıb, recursion bitir. R hər iki tutulanı toplayır: 'id' | 'postId'.",
  },
  {
    title: 'Union → object key-ləri',
    caption: 'Mapped type union-u hər param üçün bir string property-si olan object-ə çevirir: router-in sənə verdiyi forma.',
  },
  {
    title: 'Uyğun gələn handler adı',
    caption: "name yalnız Handler-in üzvlərini qəbul edir. 'onClick' onlardan biridir.",
  },
  {
    title: 'Bir səhv hərf',
    caption: "'onclick' 'onClick' deyil. String literal type-lar dəqiq müqayisə olunur, ona görə səhv yazılmış event adı compile time-da tutulur.",
  },
]

export const legend = ['indi tutulur / qurulur', 'daxil olan parça', 'nəticə string type', 'tutulub, atılıb', 'error']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Template literal type</Term> type checker-in hesabladığı template string-dir. Boşluqlara dəyər yox, type
          qoyulur, nəticə isə string literal type və ya onların union-udur. İrəli işlət, adlar qurur; boşluqlara{' '}
          <Code>infer</Code> qoy, geriyə işləyir: string-i pattern ilə tutur və parçaları çıxarır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Qurmaq">
            <Code>{'`on${Capitalize<K>}`'}</Code> hər boşluğu öz union-unun hər üzvü ilə doldurur. Bir neçə boşluq cross
            product verir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Parçalamaq">
            <Code>{'S extends `${string}:${infer P}/${infer Rest}`'}</Code> soldan sağa tutur və P ilə Rest-i sabit
            hissələr arasındakı mətnə bağlayır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Nəticə">
            string literal type-lar: onları mapped type-a key kimi ötürə və ya parametrin type-ı kimi işlədə bilərsən.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            <>
              Boşluq string, number, bigint, boolean, null, undefined və onların literal-larını qəbul edir. Number-lar
              runtime-dakı kimi yazılır: <Code>{'`${1 | 2}`'}</Code> <Code>"1" | "2"</Code>-dir.
            </>,
            <>
              Boşluqdakı union paylanır: hər üzv üçün bir nəticə. İki boşluq vurulur. On rəqəmdən ibarət beş boşluq
              (100,000 string) artıq TS2590 ilə uğursuz olur: "union type that is too complex to represent".
            </>,
            <>
              <Code>Uppercase</Code>, <Code>Lowercase</Code>, <Code>Capitalize</Code> və <Code>Uncapitalize</Code>{' '}
              built-in-dir. Yalnız hərfləri dəyişirlər, başqa heç nəyi.
            </>,
            <>
              Tutanda ardınca sabit mətn gələn hər <Code>infer</Code> o mətnə qədər ən qısa uyğunluğu götürür. Ən sonda
              duran <Code>infer</Code> qalan hər şeyi götürür.
            </>,
            <>
              Pattern-də <Code>{'${string}'}</Code> istənilən mətnə, boş string-ə də uyğun gəlir, ona görə{' '}
              <Code>{'`get${string}`'}</Code> sadəcə <Code>'get'</Code>-i də qəbul edir.
            </>,
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Sonuncu yox, ilk uyğunluq qalib gəlir">
            <Code>{'`${infer A}.${infer B}`'}</Code> <Code>'a.b.c'</Code>-ni ilk nöqtədən bölür. Hər nöqtədən bölmək
            üçün B üzərində recursion et.
          </Trap>
          <Trap title="Cross product sürətlə böyüyür">
            10 üzvlü üç union 1000 string edir və onlarla hər yoxlama vaxt aparır. Dəqiq siyahı yox, yalnız forma
            lazımdırsa, <Code>{'`on${string}`'}</Code> kimi pattern seç.
          </Trap>
          <Trap title="Capitalize<string> hər şeyə icazə vermir">
            <Code>{'`on${Capitalize<string>}`'}</Code> <Code>on</Code>-dan sonrakı hərfi yenə yoxlayır:{' '}
            <Code>'onclick'</Code> rədd olunur. Mətn naməlum olsa da, type qaydanı saxlayır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Bir template-də iki union: Cell nədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Hər boşluq öz union-u üzərində paylanır, ona görə bütün cütləri alırsan: 2 × 3 = 6 string. 1, 2, 3 number-ları mətn kimi yazılır."
          />
          <Quiz
            question="infer ilə parçalamaq: T nədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="A-dan sonra sabit '.' gəlir, ona görə ən qısa uyğunluğu götürür: 'a'. B sondadır, qalan hər şeyi götürür: 'b.c'. Bölmə ilk nöqtədə olur."
          />
          <Quiz
            question="Type kimi pattern-lər: hansı sətirlər error-dur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="${string} istənilən mətnə, boşa da uyğun gəlir, ona görə 'getName' və 'get' keçir. 'Get'-in ilk hərfi səhvdir. 'onclick' keçmir, çünki Capitalize<string> on-dan sonra yenə böyük hərf tələb edir."
          />
        </div>
      </Section>
    </Article>
  )
}
