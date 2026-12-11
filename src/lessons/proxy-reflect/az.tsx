import type { StepCopy } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for the proxy-reflect lesson. Technical terms (Proxy, Reflect, handler, trap,
 * target, receiver, invariant, getter/setter, strict/sloppy mode…) stay in English, as do code
 * and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'Adi target',
    caption: 'target adi obyektdir: bir data property və bir getter. Hələ heç nə tutulmur.',
  },
  {
    title: 'new Proxy(target, handler)',
    caption:
      'user target-in qarşısında dayanan yeni obyektdir. user üzərində hər əməliyyat əvvəlcə handler-dən soruşur. Handler-in yazmadığı trap-lər birbaşa keçib gedir.',
  },
  {
    title: 'user.greeting: get trap-i işə düşür',
    caption: 'Proxy-dən property oxumaq handler.get(target, key, receiver)-i çağırır. Trap hər şeydən əvvəl log yazır.',
  },
  {
    title: 'Reflect.get onu ötürür',
    caption:
      'Reflect.get target-də adi lookup edir. receiver-i ötürmək o deməkdir ki, getter this = target ilə yox, this = user, yəni proxy ilə işləyir.',
  },
  {
    title: 'this.name qapıdan yenidən keçir',
    caption:
      'Getter-in içində this proxy-dir, ona görə this.name ikinci tutulan oxumadır. receiver-siz ötürsən, this target olardı: oxuma trap-i keçər və heç nə log etməzdi.',
  },
  {
    title: "'hi Ada' çağırana qayıdır",
    caption: "Daxili oxuma name-i target-də tapır, getter 'hi Ada' qurur və dəyər proxy vasitəsilə geri çıxır.",
  },
  {
    title: 'user.age = 36: set trap-i yoxlayır',
    caption: 'Mənimsətmə handler.set-i çağırır. 36 tam ədəddir, ona görə yoxlama keçir.',
  },
  {
    title: 'Reflect.set target-ə yazır',
    caption:
      "Reflect.set adi mənimsətməni edir və true qaytarır. target own age property-si alır. Proxy-nin özündə isə hələ də heç nə yoxdur.",
  },
  {
    title: "user.age = 'old' rədd edilir",
    caption: 'Trap Reflect.set-ə çatmamış xəta atır. target yazmanı heç görmür; age 36 qalır.',
  },
  {
    title: 'Çağıran onu tutur',
    caption: 'TypeError hər hansı başqa exception kimi mənimsətmədən çölə çıxır və catch bloku onun mesajını log edir.',
  },
  {
    title: 'Birbaşa target-ə yazmaq',
    caption:
      'Bu sətir user-i yox, target-i istifadə edir, ona görə heç bir trap işləmir və yoxlama olmur. Proxy yalnız onun içindən keçən kodu qoruyur: target-i gizli saxla.',
  },
  {
    title: "'_token' in user: has trap-i onu gizlədir",
    caption: 'in operatoru handler.has-ı çağırır. _ ilə başlayan açarlar target-dən soruşulmadan false alır, halbuki target-də _token var.',
  },
  {
    title: "'age' in user ötürülür",
    caption: "age üçün Reflect.has target-dən soruşur, o da true deyir. target.age yenə proxy-ni keçir, ona görə 'get age' log olunmur.",
  },
  {
    title: 'Hazırdır',
    caption:
      'Proxy üzərində hər əməliyyat, varsa, trap işlədir. Trap qərar verir; Reflect default-u edir. target-i tutan kod bunların hamısını keçib gedir.',
  },
]

export const legend = ['əməliyyat', 'handler trap-ləri', 'target', 'rədd / false']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          JavaScript-də hər obyekt əməliyyatı daxili metodun çağırışıdır: oxuma <Code>[[Get]]</Code>, mənimsətmə{' '}
          <Code>[[Set]]</Code>, <Code>in</Code> <Code>[[HasProperty]]</Code>, <Code>delete</Code> isə{' '}
          <Code>[[Delete]]</Code>-dir. <Term>Proxy</Term> daxili metodları bunun əvəzinə sənin handler-ini çağıran
          obyektdir. Prototype dərsi <Code>[[Get]]</Code>-in default olaraq nə etdiyini göstərdi; proxy onu əvəz etməyə
          imkan verir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-[#334155]" name="Çağıran">
            proxy-ni tutan istənilən kod. Kənar kömək olmadan proxy-ni adi obyektdən ayırd edə bilmir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Handler">
            trap funksiyalarından ibarət adi obyekt (<Code>get</Code>, <Code>set</Code>, <Code>has</Code>,{' '}
            <Code>deleteProperty</Code>, <Code>ownKeys</Code>, … cəmi 13). Trap yoxdursa, bu "target-də default-u et"
            deməkdir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Target">
            proxy-nin bürüdüyü obyekt. Real data onda saxlanır; proxy-də heç nə yoxdur.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Reflect">
            hər trap üçün bir funksiya: eyni ad, eyni arqumentlər, dəqiq default davranış. "İndi adi qaydada davam et"
            deməyin təbii yoludur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            <>
              Hər əməliyyat bir trap-ə uyğun gəlir: oxuma <Code>get</Code>-ə, mənimsətmə <Code>set</Code>-ə,{' '}
              <Code>in</Code> <Code>has</Code>-a, <Code>delete</Code> <Code>deleteProperty</Code>-yə,{' '}
              <Code>Object.keys</Code> və <Code>for…in</Code> <Code>ownKeys</Code>-a.
            </>,
            <>
              <Code>Reflect.trapName(...arguments)</Code> ilə ötür. <Code>receiver</Code>-i <Code>Reflect.get</Code> və{' '}
              <Code>Reflect.set</Code>-ə ötür ki, getter-lər, setter-lər və miras lookup-lar düzgün <Code>this</Code>-i
              görsün.
            </>,
            <>
              <Code>set</Code>, <Code>deleteProperty</Code> və <Code>defineProperty</Code> trap-ləri uğuru{' '}
              <Code>true</Code> qaytararaq bildirir. Falsy nəticə sloppy mode-da nəzərə alınmır, strict mode-da isə{' '}
              <Code>TypeError</Code> atır. Uyğun <Code>Reflect</Code> çağırışları bu boolean-ı sənin üçün qaytarır.
            </>,
            <>
              Engine trap nəticələrini <Term>invariant</Term>-lərlə yoxlayır. target-də non-configurable property varsa,{' '}
              <Code>has</Code> onu gizlədə bilməz, <Code>deleteProperty</Code> da onu sildiyini iddia edə bilməz. Əgər o
              həm də non-writable-dırsa, <Code>get</Code> onun real dəyərini qaytarmalıdır.
            </>,
            'Yalnız proxy üzərindəki əməliyyatlar tutulur. Hələ də target-i tutan kod handler-in yanından birbaşa keçir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="set trap-ində return-u unutmaq">
            <Code>set(t, k, v) {'{ t[k] = v; }'}</Code> sloppy script-də işləyir, sonra ES module-da "trap returned
            falsish for property" xətası ilə sınır. <Code>return Reflect.set(t, k, v, receiver)</Code> yaz, problem
            aradan qalxır.
          </Trap>
          <Trap title="Daxili slot-lu built-in-lər">
            Map öz elementlərini property-lərdə yox, daxili slot-da saxlayır.{' '}
            <Code>new Proxy(new Map(), {'{}'}).size</Code> "called on incompatible receiver" atır, çünki getter{' '}
            <Code>this</Code> = proxy ilə işləyir. Eyni şey Date, Set və <Code>#private</Code> sahəli class-larla da
            olur.
          </Trap>
          <Trap title="Proxy başqa obyektdir">
            <Code>proxy === target</Code> false-dur. Açarı target olan WeakMap proxy-ni tapmayacaq, target-i hər hansı
            yerə vermək isə validasiyanı heçə endirir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="receiver olsun, ya yox: p.n və q.n nədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="receiver olmadan Reflect.get getter-i this = base ilə işlədir, ona görə this._n birbaşa base-dən oxuyur. r ilə this proxy-dir və this._n yenidən trap-dən keçir."
          />
          <Quiz
            question="Invariant-lər: nə log olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="defineProperty id-ni non-writable və non-configurable etdi. Belə property üçün get trap-i real dəyəri qaytarmalıdır, ona görə id üçün 2 qaytarmaq xəta atır. other üçün belə qayda yoxdur."
          />
          <Quiz
            question="Prototype kimi proxy: nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="x obj-in own property-sidir, ona görə lookup orada dayanır. y yoxdur, ona görə lookup zəncirlə proxy-yə qalxır və onun get trap-i receiver kimi obj ilə cavab verir."
          />
        </div>
      </Section>
    </Article>
  )
}
