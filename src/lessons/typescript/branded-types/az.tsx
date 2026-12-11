import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Branded types". Technical terms (branded type, brand, nominal, structural,
 * runtime, intersection, cast, string, error…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Tag-lı string',
    caption:
      "UserId intersection-dır: həm string-dir, həm də dəyəri 'UserId' olan __brand property-si var. Heç bir real string-də bu property yoxdur, ona görə adi string uyğun gəlmir.",
  },
  {
    title: 'Eyni forma, başqa tag',
    caption:
      "OrderId də eyni cür qurulub. Fərq yalnız __brand-dakı literal-dadır və bu kifayətdir: checker 'UserId'-ni 'OrderId' ilə müqayisə edir, onlar uyğun gəlmir.",
  },
  {
    title: 'Əvvəlcə yoxla',
    caption: 'Real yoxlama constructor-dadır. Bu sətirdən yalnız u_ ilə başlayan string-lər keçir; qalanı throw edir.',
  },
  {
    title: 'as UserId: yeganə qapı',
    caption:
      'as checker-ə raw-a UserId kimi baxmağı deyir. Bu brand üçün yeganə cast-dır və düz yoxlamadan sonra gəlir, yəni hər UserId yoxlanılıb.',
  },
  {
    title: 'UserId almaq',
    caption: 'Birini almağın yolu constructor-u çağırmaqdır. u-nun üzərinə gəl: editor string-i və brand-i göstərir.',
  },
  {
    title: 'Bir də OrderId',
    caption: 'o digər constructor-dan gəlir. İkisi də mahiyyətcə string-dir, amma hərəsi öz tag-ını daşıyır.',
  },
  {
    title: 'Düzgün id keçir',
    caption: "loadUser UserId istəyir. u-nun __brand-ı 'UserId'-dir, ona görə çağırış type check-dən keçir.",
  },
  {
    title: 'Səhv id keçmir',
    caption:
      'o da string-dir, amma __brand-ı \'OrderId\'-dir. Checker "UserId" gözlədiyi yerdə "OrderId" tapır və çağırışı rədd edir.',
  },
  {
    title: 'Adi string də keçmir',
    caption: 'Hətta düzgün mətn də keçmir: string literal-da ümumiyyətlə __brand yoxdur. İçəri yeganə yol toUserId-dir.',
  },
  {
    title: 'Yenə də string-dir',
    caption: 'Əks istiqamət sərbəstdir. UserId string gözlənilən hər yerə gedir və bütün string method-ları onda işləyir.',
  },
  {
    title: 'Runtime-da sıfır xərc',
    caption:
      "Kod işləməmişdən əvvəl type-lar silinir. toUserId return raw; kimi compile olunur, u isə adi 'u_42' string-idir. Brand runtime-da heç vaxt olmayıb.",
  },
]

export const legend = ['bu sətirdə yoxlanılır', 'type', 'qəbul olunub / işləyir', 'rədd olunub', 'brand silinib']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          TypeScript <Term>structural</Term>-dır: eyni formalı iki type eyni type-dır. <Code>type UserId = string</Code>{' '}
          sadəcə ləqəbdir, ona görə istənilən string, o cümlədən order id də uyğun gəlir. <Term>Branded type</Term> formanı
          dəyişir: <Code>string</Code>-i heç bir real string-də olmayan property-si olan obyektlə kəsişdirir, type-ı unikal
          literal olan <Code>__brand</Code> ilə. İndi formalar fərqlidir və checker onları ayrı saxlayır. Structural
          qaydalardan <Term>nominal</Term> davranış alırsan.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Brand">
            <Code>{"{ readonly __brand: 'UserId' }"}</Code>. Yalnız type-da mövcuddur. Heç bir dəyər onu daşımır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Constructor">
            string-i yoxlayan və <Code>as UserId</Code> ilə cast edən yeganə funksiya. Qalan hər şey ondan keçməlidir.
          </KeyItem>
          <KeyItem swatch="bg-muted" name="Runtime-da">
            heç nə. Cast <Code>return raw;</Code> kimi compile olunur, dəyər adi string qalır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            <>Branded string <Code>string</Code> gözlənilən hər yerə gedir. Adi string isə brand gözlənilən yerə getmir.</>,
            <>Literal-ları fərqli iki brand uyğun deyil: <Code>__brand</Code> property-ləri üst-üstə düşmür.</>,
            <>Birini yaratmağın yeganə yolu cast-dır. O cast-ı bir constructor-a, onu doğru edən runtime yoxlamasının yanına qoy.</>,
            <>Əməliyyatlar adi type qaytarır: <Code>u.trim()</Code> və ya <Code>{'`${u}`'}</Code> yenə <Code>string</Code>-dir, <Code>UserId</Code> yox.</>,
            <>Brand-lər təmiz type məlumatıdır. Digər type-larla birlikdə silinir və runtime-da heç nəyə başa gəlmir.</>,
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Brand property-si runtime-da yalandır">
            Checker <Code>u.__brand</Code>-ın <Code>'UserId'</Code> olduğunu düşünür, amma dəyər belə property-si olmayan
            primitiv string-dir: oxusan <Code>undefined</Code> alırsan. Brand-i heç vaxt oxuma; o yalnız formaları fərqli
            etmək üçündür.
          </Trap>
          <Trap title="Eyni literal, eyni brand">
            Brand-lər yenə də structural müqayisə olunur. İki module eyni <Code>'Id'</Code> ilə brand edirsə, onların
            type-ları bir-birini əvəz edir. Hər brand üçün ayrı literal götür və ya başqa faylın təkrarlaya bilmədiyi{' '}
            <Code>declare const brand: unique symbol</Code> key-i işlət.
          </Trap>
          <Trap title="as constructor-u keçə bilər">
            Kodun başqa yerində <Code>{"'x' as UserId"}</Code> yazmağa heç nə mane olmur. Pattern yalnız cast bir yerdə
            olanda qoruyur; constructor-lardan kənarda <Code>as</Code>-ı qadağan edən lint qaydası kömək edir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Brand-i oxumaq: b-nin type-ı nədir və nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Intersection u-da type-ı 'UserId' olan __brand olduğunu deyir, ona görə b bu type-ı alır. Runtime-da u sadəcə 'u_42' string-idir, onda __brand property-si yoxdur, ona görə log undefined çap edir."
          />
          <Quiz
            question="a, b və c-dən hansı brand-i saxlayır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="a eyni dəyərdir, ona görə eyni type-ı saxlayır. trim() String-də string qaytaran kimi elan olunub, template literal da string verir, ona görə b və c brand-i itirir. Brand lazımdırsa, yenidən constructor-dan keç."
          />
          <Quiz
            question="İki komanda, bir literal: bu error-dur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="İki type da string & { readonly __brand: 'Id' }-dir. Brand-lər struktur vasitəsilə işləyir, ona görə eyni struktur eyni type-dır və mənimsətmə keçir. Hər brand-ə öz literal-ı lazımdır."
          />
        </div>
      </Section>
    </Article>
  )
}
