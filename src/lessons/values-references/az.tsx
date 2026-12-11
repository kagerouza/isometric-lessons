import type { StepCopy } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for the values & references lesson. Technical terms (primitive, reference,
 * binding, heap, garbage collector…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'a 1 ədədini saxlayır',
    caption: 'Primitive saxlayan binding dəyərin özünü saxlayır. Heap tərəfində göstəriləcək heç nə yoxdur.',
  },
  {
    title: 'let b = a dəyəri kopyalayır',
    caption:
      'Mənimsətmə a-da olanı kopyalayır. Bu 1 ədədi olduğu üçün b öz 1-ini alır. İki binding artıq bir-biri ilə bağlı deyil.',
  },
  {
    title: 'b = 2 yalnız b-ni dəyişir',
    caption: "b-yə yazmaq b-dəki dəyəri əvəz edir. a bundan xəbər tutmur.",
  },
  {
    title: 'Çap olundu: 1 2',
    caption:
      'Primitive-lər (number, string, boolean, null, undefined, bigint, symbol) həmişə belə davranır: mənimsətmədə kopyalanır, bölüşmə yoxdur.',
  },
  {
    title: 'Obyekt heap-ə düşür',
    caption:
      'Obyekt literal-ı heap-də obyekt yaradır. user obyekti saxlamır; ona reference saxlayır, şəkildə ox kimi çəkilib.',
  },
  {
    title: 'const admin = user oxu kopyalayır',
    caption:
      'Mənimsətmə yenə binding-in saxladığını kopyalayır. Burada bu reference-dır, ona görə admin eyni obyektə ikinci ox alır. Yeni obyekt yaranmır.',
  },
  {
    title: 'admin.name = ... obyekti dəyişir',
    caption:
      'admin const-dur, amma const yalnız admin-in başqa yerə yönəlməsinin qarşısını alır. Onun göstərdiyi obyektin property-sini dəyişmək olar.',
  },
  {
    title: 'user dəyişikliyi görür',
    caption: "user öz oxu ilə eyni obyektə gedir və 'Grace' oxuyur. Əvvəldən bəri yalnız bir obyekt olub.",
  },
  {
    title: 'Obyektlərdə === identity-ni müqayisə edir',
    caption: 'Hər iki ox eyni obyektdə bitir, ona görə user === admin true-dur. === heç vaxt obyektin içinə baxmır.',
  },
  {
    title: 'Eyni məzmun, fərqli obyekt',
    caption: 'Literal tamamilə yeni obyekt qurur. Məzmunu eynidir, amma fərqli obyektdir, ona görə === false-dur.',
  },
  {
    title: 'rename(user) reference-ı ötürür',
    caption:
      'obj parametri user-in saxladığının, yəni reference-ın kopyasını alan yeni binding-dir. İndi üç ox bir obyektə çatır.',
  },
  {
    title: 'obj.name = ... paylaşılan obyektə çatır',
    caption: 'obj-un oxu ilə getsən, çağıranın obyektinə çıxırsan, ona görə bu yazı user və admin vasitəsilə də görünür.',
  },
  {
    title: 'obj = {...} yalnız obj-u yerindən oynadır',
    caption:
      'Parametrə yenidən mənimsətmək həmin lokal binding-i yeni obyektə yönəldir. user-in oxu toxunulmaz qalır; çağıran bunu görə bilmir.',
  },
  {
    title: 'Çağırış qayıdır',
    caption:
      "obj çağırışla birlikdə yox olur. { name: 'Ken' }-ə artıq heç nə göstərmir, ona görə garbage collector onu silə bilər.",
  },
  {
    title: 'Çap olundu: Linus',
    caption:
      'Mutasiya çağırışdan sağ çıxdı, yenidən mənimsətmə yox. Obyektləri funksiyaya ötürməyin bütün qaydası budur.',
  },
  {
    title: 'Hazırdır',
    caption:
      'Hər mənimsətmə binding-in saxladığını kopyalayır. Primitive-lər üçün bu dəyərdir; obyektlər üçün reference-dır, ona görə obyekt bölüşülür.',
  },
]

export const legend = ['dəyər saxlayır', 'reference saxlayır', 'paylaşılan obyekt', 'saxlanmayan obyekt', 'parametr']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          İki yer təsəvvür et. <Term>Dəyişənlər</Term> adlı slotlardır. <Term>Heap</Term> isə obyektlərin (array və
          funksiyalar da daxil) yaşadığı yerdir. Slot ya primitive dəyəri birbaşa, ya da reference-ı saxlayır: heap-dəki bir
          obyektə ox. Hər <Code>=</Code> slotda nə varsa onu kopyalayır, artıq heç nə.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Primitive">
            number, string, boolean, <Code>null</Code>, <Code>undefined</Code>, bigint və symbol. Onu kopyalayanda müstəqil
            dəyər alırsan. Onlar həm də dəyişməzdir: string metodları yeni string qaytarır.
          </KeyItem>
          <KeyItem swatch="bg-[#334155]" name="Reference">
            dəyəri obyekt olan dəyişənin saxladığı şey. Onu kopyalamaq ikinci obyekt yox, eyni obyektə ikinci ox yaradır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Paylaşılan obyekt">
            ona yönələn hər oxla çatmaq olan tək obyekt. Onlardan hər hansı biri ilə edilən dəyişiklik hamısında görünür.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Parametr">
            arqumentin kopyasını alan yeni lokal binding. Arqument obyekt olanda bu kopya reference-dır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Mənimsətmə və arqument ötürmə həmişə slotu kopyalayır. Obyektlərdə slot reference saxlayır, ona görə obyektin özü bölüşülür.',
            <>
              <Code>===</Code> primitive-ləri dəyərə, obyektləri identity-yə görə müqayisə edir: yalnız hər iki tərəf eyni
              obyekt olanda true-dur.
            </>,
            <>
              <Code>const</Code> binding-ə yenidən mənimsətməyə imkan vermir. Onun göstərdiyi obyektin dəyişməsinə isə heç
              bir mane olmur; bunun üçün <Code>Object.freeze</Code> işlət (səthi işləyir).
            </>,
            'Funksiyanın içində parametr obyektini mutasiya etmək çağıranın obyektini dəyişir. Parametrə yenidən mənimsətmək yalnız lokal binding-i dəyişir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Kopya olmayan kopyalar">
            <Code>{'{ ...obj }'}</Code>, <Code>[...arr]</Code> və <Code>Object.assign</Code> bir səviyyə kopyalayır. İç-içə
            obyektlər və array-lər orijinalla kopya arasında hələ də bölüşülür. Dərin kopya lazımdırsa,{' '}
            <Code>structuredClone</Code> işlət.
          </Trap>
          <Trap title="Eyni məzmun eyni obyekt demək deyil">
            <Code>{'{ a: 1 } === { a: 1 }'}</Code> false-dur, <Code>[] === []</Code> də. Elə buna görə{' '}
            <Code>includes</Code>, <Code>indexOf</Code>, <Code>Set</Code> və <Code>Map</Code> key-ləri obyekti məzmununa
            görə tapa bilmir, yalnız eyni reference-a görə tapır.
          </Trap>
          <Trap title="Paylaşılan default state">
            Çox çağırana verilən modul səviyyəli obyekt və ya array tək obyektdir. Hər hansı çağıran onu mutasiya etsə,
            dəyişikliyi hamı görür. Paylaşılan obyekti export etmək əvəzinə funksiyadan yeni obyekt qaytar.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="const və mutasiya: nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="push list-in göstərdiyi array-i dəyişir, const buna icazə verir. list = [9] binding-in özünü başqa yerə yönəltməyə çalışır və runtime-da TypeError atır."
          />
          <Quiz
            question="Identity: hansı müqayisələr true-dur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="x və y bir obyektə reference saxlayır. z eyni məzmunlu ikinci obyektdir, ona görə === deyil. String-lər primitive-dir və dəyərə görə müqayisə olunur."
          />
          <Quiz
            question="Yenidən mənimsətmə, yoxsa mutasiya: a və b-də nə qalır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="reset öz parametrini yeni array-ə yönəldir; çağıranın a-sına toxunulmur. clear reference ilə gedib çağıranın array-ini yerindəcə boşaldır."
          />
        </div>
      </Section>
    </Article>
  )
}
