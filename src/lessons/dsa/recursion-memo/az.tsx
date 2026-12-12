import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Recursion and memoization". Technical terms (recursion, memo, memoization, call stack,
 * call tree, base case, frame, Map, RangeError, dynamic programming…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'fib(4) çağırılır',
    caption:
      'fib(4) başlayır və özünü sayır: calls 1 olur. 4 2-dən kiçik deyil, ona görə hələ cavab verə bilmir. Əvvəlcə fib(3) və fib(2) lazımdır.',
  },
  {
    title: 'O, fib(3)-ü gözləyir',
    caption:
      'Əvvəlcə fib(n - 1) işləyir. fib(4) 5-ci sətrin ortasında dayanıb call stack-də qalır, ta ki fib(3) qayıdana qədər.',
  },
  {
    title: 'fib(3) də fib(2)-ni gözləyir',
    caption: 'Bir səviyyə aşağıda eyni şey. Stack-də indi üç açıq call var, hər biri altındakını gözləyir.',
  },
  {
    title: 'Base case-lər dərhal qayıdır',
    caption:
      'fib(1) və fib(0) n < 2 şərtinə düşür və heç nə çağırmadan n qaytarır. Recursion məhz bu yarpaqlarda dayanır.',
  },
  {
    title: 'fib(2) onları toplayır',
    caption: '1 + 0 = 1. fib(2) 1 qaytarır və stack-dən çıxır. İdarə fib(3)-ə qayıdır, ona hələ fib(1) lazımdır.',
  },
  {
    title: 'fib(3) 2 qaytarır',
    caption: 'fib(1) base case-dir, ona görə fib(3) 1 + 1 = 2 alır və qayıdır. İndi fib(4) ikinci uşağını çağırır: fib(2).',
  },
  {
    title: 'Yenə fib(2), sıfırdan',
    caption:
      'fib(2) artıq fib(3)-ün içində hesablanmışdı, amma onu heç nə yadda saxlamadı. Bütün subtree yenidən işləyir: əlimizdə olan cavab üçün daha üç call.',
  },
  {
    title: '9 call-dan sonra fib(4) = 3',
    caption:
      'Hər call daha iki call yaradır, ona görə ağac hər səviyyədə təxminən ikiqat artır. fib(n) üçün bu, təxminən 1.6ⁿ call-dır və onların çoxu işi təkrarlayır.',
  },
  {
    title: 'Eyni recursion, üstəgəl memo',
    caption:
      'fast() Map ilə fib()-dir. Recursion-dan əvvəl memo-dan soruşur, hesabladıqdan sonra cavabı ora yazır. İlk enmə eyni görünür: 4, 3, 2.',
  },
  {
    title: 'fast(2) yazılır',
    caption: 'Base case-lər 1 və 0 qaytarır, fast(2) onları toplayır, memo.set(2, 1) isə qayıtmazdan əvvəl nəticəni saxlayır.',
  },
  {
    title: 'fast(3) də yazılır',
    caption: 'fast(1) base case-dir, fast(3) = 2 və memo.set(3, 2). fast(4)-ə qayıdanda ikinci uşaq fast(2)-dir.',
  },
  {
    title: 'fast(2): artıq məlumdur',
    caption:
      'memo.has(2) true-dur, ona görə fast(2) 1-i birbaşa Map-dən qaytarır. Onun subtree-si heç qurulmur. Üç call əvəzinə bir.',
  },
  {
    title: '7 call-dan sonra fast(4) = 3',
    caption: 'fast(4) öz cavabını saxlayır və qayıdır. Hər n bir dəfə hesablanır; sonrakı hər sorğu Map lookup-dır.',
  },
  {
    title: 'n = 25-də fərq böyükdür',
    caption:
      'Memo olmadan: 242 785 call. Memo ilə: 49, hər n üçün iki. Memo eksponensial işi xətti işə çevirir, qiyməti isə hər n üçün bir Map entry-sidir.',
  },
  {
    title: 'Memo-nun düzəldə bilmədiyi',
    caption:
      'Call-lar yenə iç-içədir: fast(25) ən dərin nöqtəsində 25 frame açıq saxlayır. Recursion dərinliyini call stack məhdudlaşdırır, ona görə çox böyük n üçün loop lazımdır.',
  },
]

export const legend = ['indi işləyir', 'stack-də, gözləyir', 'qayıtdı / memo-dan', 'təkrarlanan iş']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Recursive funksiya <Term>call tree</Term> çəkir. Hər call bir node-dur, onun etdiyi hər call bir uşaqdır,
          istənilən anda <Term>call stack</Term> isə root-dan indi işləyən node-a qədər olan yoldur. Qiymət ağacdakı
          node-ların sayıdır. Eyni alt məsələ bir neçə budaqda görünəndə ağac işi təkrarlayır, <Term>memo</Term> (input-dan
          cavaba cache) isə hər təkrarı bircə lookup-a endirir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Base case">
            birbaşa cavab vermək üçün kifayət qədər kiçik input (<Code>n {'<'} 2</Code>). O olmasa və ya call ona heç
            çatmasa, recursion stack daşana qədər davam edir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Call stack">
            başlamış, amma qayıtmamış bütün call-lar. Onun hündürlüyü ağacın ölçüsü yox, dərinliyidir: fib(25) 242 785
            call edir, amma eyni anda heç vaxt 25-dən çox açıq call olmur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Üst-üstə düşən alt məsələlər">
            müxtəlif yollarla çatılan eyni input. fib(n − 1) və fib(n − 2) hər ikisinə fib(n − 2) lazımdır, ona görə
            sadə ağac hər n ilə təxminən 1.6 dəfə böyüyür.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Qiyməti tapmaq üçün ağacdakı call-ları say: hər call-da iki call, n səviyyə dərinlik eksponensialdır.',
            'Memo yalnız alt məsələlər təkrarlananda kömək edir. Təkrarı olmayan ağacda o, sadəcə yaddaş yeyir.',
            'Memo bir call-dan uzun yaşamalıdır: onu funksiyadan kənarda saxla və ya eyni memo-nu aşağı ötür.',
            'Recursion-dan əvvəl memo-ya bax, qayıtmazdan əvvəl ona yaz.',
            'Memoized recursion yuxarıdan aşağı dynamic programming-dir; cədvəli dolduran loop isə aşağıdan yuxarı eyni ideyadır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Default parametr hər call-da yeni memo yaradır">
            <Code>{'function fib(n, memo = new Map())'}</Code> arqument verilməyəndə, recursive call-lar da daxil olmaqla,
            hər dəfə təzə Map yaradır. Heç nə tapılmır və qiymət sadə versiyanınkı qədər olur.
          </Trap>
          <Trap title="Stack-in limiti var">
            V8 frame ölçüsündən asılı olaraq təxminən on min frame-dən sonra{' '}
            <Code>RangeError: Maximum call stack size exceeded</Code> atır. JavaScript engine-ləri tail-call
            optimizasiyası etmir (yalnız Safari edir), ona görə böyük input-lar üzərində dərin recursion loop-a
            çevrilməlidir.
          </Trap>
          <Trap title="Key alt məsələni tam müəyyən etməlidir">
            İki və ya daha çox input olanda memo key-i hamısını daxil etməlidir (<Code>{'`${i},${j}`'}</Code>). Birini
            buraxan key başqa sualın cavabını qaytarır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="fib(6) və call-ların sayı nədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="fib(6) 8-dir. Sadə ağacda 2 × fib(7) − 1 = 25 node var: hər yarpaq fib(1) və ya fib(0)-dır, fib(7) = 13 yarpaq və 12 daxili call var."
          />
          <Quiz
            question="Bu fib-in memo-su var. fib(10) neçə call edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Recursive call-lar yalnız n ötürür, ona görə hər biri default parametrdən tamamilə yeni Map alır. memo.has heç nə tapmır və say sadə versiyadakı 2 × fib(11) − 1 = 177 olur. memo-nu aşağı ötürsən, 19 olardı."
          />
          <Quiz
            question="İki sətir nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="sum(1000) 1001 frame tələb edir, bu da limitin xeyli altındadır. sum(1e6) eyni anda milyon frame açıq saxlamalıdır və call stack-i daşdırır, V8 bunu RangeError kimi bildirir."
          />
        </div>
      </Section>
    </Article>
  )
}
