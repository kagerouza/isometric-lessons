import type { StepCopy } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for the property-descriptors lesson. Technical terms (property, descriptor,
 * writable/enumerable/configurable, getter/setter, accessor, freeze/seal/preventExtensions,
 * strict/sloppy mode…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'Mənimsətmə data property yaradır',
    caption:
      'Hər property-nin descriptor-u var: dəyəri üstəgəl üç flag. Literal və ya mənimsətmə ilə yaranan property-də writable, enumerable və configurable hamısı true olur.',
  },
  {
    title: 'defineProperty default olaraq false verir',
    caption:
      'Object.defineProperty yazmadığın hər şeyi false ilə doldurur. { value: 7 } id-ni read-only edir, siyahılardan gizlədir, silinməz və yenidən təyin olunmaz edir.',
  },
  {
    title: 'name-in descriptor-unu oxumaq',
    caption: 'getOwnPropertyDescriptor descriptor-u adi obyekt kimi qaytarır. name üçün hər flag true-dur.',
  },
  {
    title: 'id-nin descriptor-unu oxumaq',
    caption: 'Eyni property forması, əks flag-lar. Dəyişməyə cəhd edənə qədər user.id-də heç nə fərqli görünmür.',
  },
  {
    title: 'user.id = 8 səssizcə uğursuz olur',
    caption:
      'writable false-dur, ona görə mənimsətmə rədd edilir. Bu fayl sloppy mode-da işləyir, orada rədd edilən yazma sadəcə atılır: xəta yoxdur, id 7 qalır.',
  },
  {
    title: 'Object.keys id-ni ötürür',
    caption:
      'enumerable false-dur, ona görə Object.keys, for…in, JSON.stringify və object spread hamısı id-ni ötürür. O yenə də mövcuddur: user.id 7 oxuyur.',
  },
  {
    title: 'Accessor property',
    caption:
      'get və ya set olan descriptor accessor-dur: onda value və writable yoxdur. enumerable true verilib; configurable yazılmayıb, ona görə false-dur.',
  },
  {
    title: 'upper-i oxumaq getter-i işlədir',
    caption:
      'user.upper get-i this = user ilə çağırır və nəticəsini qaytarır. upper enumerable olduğu üçün Object.keys indi onu da göstərir.',
  },
  {
    title: 'Object.freeze hər şeyi kilidləyir',
    caption:
      'freeze = yeni property yoxdur, hər property non-configurable, hər data property non-writable. Getter yenə işləyir; yalnız onun tərifi kilidlənib.',
  },
  {
    title: "user.name = 'Bob' atılır",
    caption: 'name artıq writable deyil. Hələ də sloppy mode-dur, ona görə bu yazma səssizcə nəzərə alınmır.',
  },
  {
    title: 'Heç nə dəyişmədi',
    caption: "name hələ də 'Ada'-dır və Object.isFrozen true deyir. Sloppy mode bug-larını tapmağın çətin olması məhz belə səssiz uğursuzluqlardandır.",
  },
  {
    title: 'Strict mode xəta atır',
    caption:
      "Eyni yazma 'use strict' funksiyasının içində TypeError atır. ES module-lar və class gövdələri həmişə strict-dir, ona görə orada da xəta atır.",
  },
  {
    title: 'Xəta qaydanı adlandırır',
    caption: 'catch bloku mesajı log edir: property read-only-dir. Əvvəlki kimi rədd, amma indi bundan xəbər tutursan.',
  },
  {
    title: 'Hazırdır',
    caption:
      'Mənimsətmə true flag-lar verir, defineProperty isə false. writable dəyəri, enumerable siyahıları, configurable isə descriptor-un özünü qoruyur.',
  },
]

export const legend = ['əməliyyat', 'property', 'flag açıq', 'flag bağlı', 'rədd edildi']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Property sadəcə açar və dəyər deyil. Hər own property-nin <Term>descriptor</Term>-u var: dəyərin (və ya
          getter və setter-in) üstəgəl onunla nə etmək olduğunu deyən flag-ların kiçik qeydi. Obyektin özünün daha bir
          flag-ı var, <Code>[[Extensible]]</Code>: yeni açarların əlavə oluna biləcəyini deyir. Prototype dərsi oxumanın
          harada axtardığını göstərdi; descriptor-lar isə yazma, siyahılama və silmə gəlib çatanda nəyə icazə verildiyini
          həll edir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="writable">
            dəyəri mənimsətmə ilə dəyişmək olarmı? Yalnız data property-lər üçün.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="enumerable">
            açar <Code>Object.keys</Code>, <Code>for…in</Code>, <Code>JSON.stringify</Code> və spread-də görünürmü?
          </KeyItem>
          <KeyItem swatch="bg-micro" name="configurable">
            property-ni silmək və ya descriptor-unu dəyişmək olarmı? Bir dəfə false olsa, false da qalır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Accessor">
            <Code>value</Code> və <Code>writable</Code> əvəzinə <Code>get</Code> və/və ya <Code>set</Code> olan
            descriptor. Oxuma getter-i <Code>this</Code> obyekt olmaqla çağırır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            <>
              Mənimsətmə və obyekt literal-ları üç flag-ın hamısı <Code>true</Code> olan property yaradır.{' '}
              <Code>Object.defineProperty</Code> yazmadığın hər flag-ı <Code>false</Code> edir.
            </>,
            <>
              <Code>Object.preventExtensions</Code> yeni açarları bloklayır. <Code>Object.seal</Code> hər property-yə{' '}
              <Code>configurable: false</Code> əlavə edir, ona görə heç nə silinə bilməz. <Code>Object.freeze</Code> həm
              də hər data property-yə <Code>writable: false</Code> qoyur.
            </>,
            <>
              Rədd edilən mənimsətmə, silmə və ya yeni açar sloppy mode-da səssizcə nəzərə alınmır, strict mode-da isə{' '}
              <Code>TypeError</Code> atır. CommonJS <Code>.js</Code> faylları <Code>'use strict'</Code> yazılmayıbsa
              sloppy-dir; ES module-lar və class gövdələri həmişə strict-dir.
            </>,
            <>
              Non-configurable property-də <Code>Object.defineProperty</Code> hər iki mode-da xəta atır ("Cannot
              redefine property"). Hələ də icazə verilən yeganə dəyişiklik <Code>writable</Code>-ı true-dan false-a
              çevirməkdir.
            </>,
            'Bu kilidlərin hamısı səthidir. Onlar ötürdüyün obyektə tətbiq olunur, property-lərinin göstərdiyi obyektlərə yox.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Səssiz uğursuzluq bug-ları gizlədir">
            Sloppy script-də frozen obyektə və ya yalnız getter-i olan property-yə yazmaq heç nə etmir və heç nə demir.
            Eyni kodu ES module kimi işlət, xəta atacaq. Dəyər "dəyişmirsə", məntiqdən əvvəl mode-u yoxla.
          </Trap>
          <Trap title="Zəncirdə yuxarıdakı read-only property-lər">
            Prototype-dakı non-writable property onu miras alan hər obyektdə mənimsətməni bloklayır: yazma own property
            yaratmır. Həqiqətən lazımdırsa, child-da <Code>Object.defineProperty</Code> istifadə et.
          </Trap>
          <Trap title="Getter-lər hər oxumada işləyir">
            Accessor-un saxlanmış dəyəri yoxdur. <Code>user.upper</Code> hər dəfə yenidən hesablanır və obyekti freeze
            etmək getter-in qaytardığını freeze etmir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Sloppy mode: hər obyektdən nə qalır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="a y qazana bilməz, amma x-i dəyişib silə bilər. b x-i dəyişə bilər, amma onu silə və ya y əlavə edə bilməz. c üçünü də rədd edir. Sloppy mode-da hər rədd səssizdir."
          />
          <Quiz
            question="Strict mode, frozen config: nə baş verir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Strict mode-da belə xəta yoxdur. freeze cfg-nin own tags property-sini kilidlədi, amma onun göstərdiyi array heç vaxt freeze olunmamış ayrıca obyektdir."
          />
          <Quiz
            question="Miras alınmış read-only property: nə çap olunur? (sloppy mode)"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="proto-dakı kind non-writable-dır (defineProperty default-u). Mənimsətmə zənciri yoxlayır, read-only kind tapır və own property yaratmaqdan imtina edir. Strict mode-da xəta atardı."
          />
        </div>
      </Section>
    </Article>
  )
}
