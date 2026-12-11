import type { StepCopy } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for the symbols lesson. Technical terms (Symbol, well-known symbol, registry,
 * iterator, primitive, hint, property, prototype chain…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'Symbol() unikal açar yaradır',
    caption:
      "Symbol('id') tamamilə yeni dəyər yaradır; 'id' yalnız debugging üçün description-dır. Computed key kimi istifadə olunanda user-də string açar name-in yanında durur.",
  },
  {
    title: 'Object.keys onu ötürür',
    caption:
      'Object.keys, for…in və Object.entries yalnız string açarları siyahıya alır. Symbol açarı məxfilik üçün gizlədilmir; bu API-lar sadəcə symbol-lara heç baxmır.',
  },
  {
    title: 'JSON.stringify də elə',
    caption:
      'JSON-un symbol yazmaq imkanı yoxdur, ona görə stringify symbol açarlarını və dəyəri symbol olan istənilən property-ni səssizcə atır.',
  },
  {
    title: 'user[id] onu oxuyur',
    caption:
      'id dəyərini tutan hər kəs property-ni adi qaydada oxuya və yaza bilər. Object.getOwnPropertySymbols və Reflect.ownKeys da onu göstərərdi.',
  },
  {
    title: "Başqa Symbol('id') yaddır",
    caption:
      "İkinci Symbol('id')-nin description-ı eynidir, amma yenə fərqli dəyərdir. O id-yə bərabər deyil və user[Symbol('id')] undefined olardı.",
  },
  {
    title: 'Symbol.for birini bölüşür',
    caption:
      "Symbol.for('app') adı global registry-də axtarır və symbol-u yalnız ilk dəfə yaradır. Sonrakı hər çağırış, istənilən module-da, eyni dəyəri alır.",
  },
  {
    title: 'range Symbol.iterator təyin edir',
    caption:
      'for…of, spread və destructuring hamısı obj[Symbol.iterator]() çağırmaqla başlayır. range bu metodu generator kimi verir, ona görə hamısına qoşulur.',
  },
  {
    title: '[...range] hook-u çağırır',
    caption:
      'Spread Symbol.iterator-u tapır, onu this = range ilə çağırır və done true olana qədər next() çağırır. Generator from və to-nu this vasitəsilə oxuyur.',
  },
  {
    title: 'price Symbol.toPrimitive təyin edir',
    caption:
      "JavaScript-ə obyektdən primitive lazım olanda, varsa, əvvəlcə Symbol.toPrimitive-i hint ilə çağırır: 'number', 'string' və ya 'default'.",
  },
  {
    title: "+price: hint 'number'",
    caption: "Unary plus ədəd istəyir, ona görə hint 'number'-dir və hook 9.5 qaytarır.",
  },
  {
    title: "Template literal: hint 'string'",
    caption: "Template literal hint 'string' ilə çevirir, ona görə hook '$9.50' qaytarır.",
  },
  {
    title: "price + 1: hint 'default'",
    caption:
      "Binary + riyaziyyat, yoxsa mətn nəzərdə tutduğunu bilə bilmir, ona görə hint 'default'-dur. Bu hook onu mətn kimi qəbul edir: '$9.50' + 1 '$9.501' olur.",
  },
  {
    title: 'Symbol.toStringTag ona ad verir',
    caption:
      'Object.prototype.toString [object …]-u doldurmaq üçün Symbol.toStringTag-ı oxuyur. [object Map] da buradan gəlir. + və ya template literal-larda heç bir rolu yoxdur.',
  },
  {
    title: 'Hazırdır',
    caption:
      'Symbol-lar toqquşa bilməyən açarlardır. Well-known symbol-lar dilin özünün axtardığı açarlardır, ona görə onları təyin etmək built-in sintaksisin obyektinlə necə davrandığını dəyişir.',
  },
]

export const legend = ['əməliyyat', 'string açar', 'symbol açar', 'well-known hook']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Property açarları iki növdür: string-lər və <Term>symbol</Term>-lar. Symbol yeganə xüsusiyyəti kimliyi olan
          primitive-dir: hər <Code>Symbol()</Code> çağırışı başqa heç nəyə bərabər olmayan dəyər qaytarır. Bu, symbol-ları
          başqalarının açarları ilə toqquşa bilməyən açarlar edir. Dil həm də özünün sənin obyektlərində axtardığı{' '}
          <Term>well-known symbol</Term>-lar dəstini saxlayır; spec-də onlar <Code>@@iterator</Code>,{' '}
          <Code>@@toPrimitive</Code> və s. kimi yazılır. Onlardan birini təyin etmək obyekti built-in sintaksisə qoşmağın
          yoludur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="String açarlar">
            <Code>obj.name</Code> kimi yazdığın hər şey. <Code>Object.keys</Code>, <Code>for…in</Code> və{' '}
            <Code>JSON.stringify</Code> onları göstərir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Symbol açarlar">
            <Code>obj[sym]</Code> kimi yazılır. Həmin API-lar onları ötürür, <Code>Object.getOwnPropertySymbols</Code> və{' '}
            <Code>Reflect.ownKeys</Code> göstərir, spread və <Code>Object.assign</Code> kopyalayır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Well-known hook-lar">
            <Code>Symbol.iterator</Code> (for…of, spread), <Code>Symbol.toPrimitive</Code> (+, template-lər,
            müqayisələr), <Code>Symbol.hasInstance</Code> (instanceof), <Code>Symbol.toStringTag</Code> (
            <Code>Object.prototype.toString</Code>).
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            <>
              <Code>Symbol(desc)</Code> həmişə yeni symbol yaradır. Description kimlik yox, debugging üçün etiketdir.{' '}
              <Code>new Symbol()</Code> xəta atır: symbol-lar primitive-dir.
            </>,
            <>
              <Code>Symbol.for(key)</Code> həmin string altında registry-də qeydə alınmış yeganə symbol-u qaytarır, ilk
              istifadədə onu yaradır. <Code>Symbol.keyFor(sym)</Code> string-i geri verir, qeydə alınmamış symbol-lar
              üçün isə <Code>undefined</Code>.
            </>,
            <>
              <Code>obj[Symbol.iterator]()</Code> iterator qaytarırsa, obyekt iterable-dır. Onu yazmağın ən qısa yolu
              generator metodudur.
            </>,
            <>
              Obyekti primitive-ə çevirmək, varsa, <Code>obj[Symbol.toPrimitive](hint)</Code>-i hint{' '}
              <Code>'number'</Code>, <Code>'string'</Code> və ya <Code>'default'</Code> ilə çağırır. O olmasa,
              JavaScript <Code>valueOf</Code> və <Code>toString</Code>-ə qayıdır.
            </>,
            <>
              <Code>x instanceof C</Code> <Code>C[Symbol.hasInstance](x)</Code>-i çağırır. Default davranış{' '}
              <Code>x</Code>-in prototype chain-i boyu <Code>C.prototype</Code>-u axtarır; static metod bu yoxlamanı
              tamamilə əvəz edə bilər.
            </>,
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Symbol-lar private deyil">
            Geniş yayılmış siyahı API-ları onları ötürür, amma <Code>Reflect.ownKeys</Code> onları göstərir və hər kəs
            oradan oxuya bilər. Həqiqi məxfilik üçün <Code>#private</Code> class sahələrindən və ya closure-dan istifadə
            et.
          </Trap>
          <Trap title="Symbol-lar gizli string çevrilməsini rədd edir">
            <Code>'' + sym</Code> və <Code>{'`${sym}`'}</Code> "Cannot convert a Symbol value to a string" atır. Mətn
            lazımdırsa, <Code>String(sym)</Code> və ya <Code>sym.description</Code> istifadə et.
          </Trap>
          <Trap title="'default' 'string' deyil">
            Binary <Code>+</Code> və <Code>==</Code> hint <Code>'default'</Code> ötürür. Yalnız <Code>'number'</Code>-i
            yoxlayan toPrimitive hook-u <Code>obj + 1</Code>-i mətn kimi qəbul edəcək, yuxarıda <Code>price + 1</Code>{' '}
            ilə olduğu kimi.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Symbol.hasInstance: nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="instanceof sadəcə Even[Symbol.hasInstance]-i çağırır. Prototype chain heç yoxlanmır, ona görə real Even instance-ı belə uğursuz olur: obyekt % 2 NaN-dır."
          />
          <Quiz
            question="Symbol açarlarını kopyalamaq: üç dəyər nədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Spread own enumerable property-ləri, symbol açarlar da daxil olmaqla, kopyalayır. JSON.stringify onları ötürür, amma getOwnPropertySymbols göstərdiyi kimi açar həqiqətən oradadır."
          />
          <Quiz
            question="Hər çevrilmə hansı hint-i ötürür?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Template-lər string istəyir. Binary + 'default' ötürür. * ədəd istəyir, 'number' mətnini alır və onu NaN-a çevirir. Array join hər elementi hint 'string' ilə çevirir."
          />
        </div>
      </Section>
    </Article>
  )
}
