import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Stacks and queues". Technical terms (stack, queue, ring buffer, head, push, pop, shift,
 * unshift, slot, index, O(n)…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Stack bir ucdan istifadə edir',
    caption: 'Stack yalnız sonuna toxunduğun array-dir: push son slot-dan sonra əlavə edir, pop isə son slot-u geri götürür. Dörd dəyər, dörd slot.',
  },
  {
    title: 'pop() son slot-u götürür',
    caption: 'pop() 3-cü slot-u oxuyur və array-i bir qısaldır. d-nin qarşısında neçə dəyər olduğunu bilməsinə ehtiyac yoxdur.',
  },
  {
    title: 'Başqa heç nə yerindən tərpənmir',
    caption: 'a, b və c index-lərini saxlayır. moves sayğacı hələ də 0-dır: stack nə qədər uzun olsa da, push və pop O(1)-dir.',
  },
  {
    title: 'Queue öndən götürür',
    caption: 'Queue first in, first out-dur: dəyərlər gəldikləri sıra ilə çıxır. Adi array ilə bu, shift() ilə 0-cı slot-u götürmək deməkdir.',
  },
  {
    title: 'shift() 0-cı slot-u oxuyur',
    caption: 'shift() 0-cı slot-dakı a-nı saxlayır. Amma array 0 index-indən başlamalıdır, ona görə 0-cı slot-u sadəcə boş qoymaq olmaz.',
  },
  {
    title: 'b 0-a düşür',
    caption: 'Loop 1-ci slot-u 0-cı slot-a kopyalayır. b-nin index-i indi 0-dır. Bu bir move-dur, arxasındakı hər dəyər də onun ardınca getməlidir.',
  },
  {
    title: 'c və d ardınca gəlir',
    caption: 'c 1-ə, d 2-yə keçir, length 3-ə düşür. Öndən bir dəyər götürmək 3 move-a başa gəldi: arxada qalan hər dəyər üçün bir.',
  },
  {
    title: 'shift() O(n)-dir',
    caption: '10 000 dəyərlə bir shift 9 999 move edir. Bütün queue-nu belə boşaltmaq təxminən n² / 2 move edir: 50 milyon.',
  },
  {
    title: 'Ring buffer head saxlayır',
    caption: 'Ring buffer sabit slot sırası və iki ədəddir: head, ən köhnə dəyərin index-i, və count. Dörd push 0-dan 3-ə qədər slot-ları doldurur.',
  },
  {
    title: 'shift() dəyərləri yox, head-i tərpədir',
    caption: 'ring.shift() slots[head]-i oxuyur, sonra head 1 olur. b, c və d yerində qalır. Sayğac hələ 3-dür: bu shift heç bir move etmədi.',
  },
  {
    title: 'push başa qayıdır',
    caption: 'push("e") (head + count) % 4 = (1 + 3) % 4 = 0 slot-una yazır. a-dan qalan slot yenidən istifadə olunur, ona görə buffer heç vaxt böyüməli və ya sürüşməli olmur.',
  },
  {
    title: 'Sıra head-dən başlayır',
    caption: 'Slot-lar e b c d çap olunur, amma queue head = 1-dən oxuyur: b, c, d, sonra e. Index sırası ilə queue sırası artıq eyni deyil.',
  },
  {
    title: 'Hansı ucdan sildiyini seç',
    caption: 'Sondan silmək pulsuzdur. Öndən silmək hər şeyi sürüşdürür, əgər əvəzində head index-i izləmirsənsə. Bu bir ideya O(n) queue-nu O(1)-ə çevirir.',
  },
]

export const legend = ['indi oxunan və ya yazılan dəyər / head', 'saxlanan dəyər', 'sürüşdürüldü (qiymət)', 'artıq götürülüb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Array 0 index-indən başlamalı olan nömrələnmiş slot-lar sırasıdır. Sıranın <em>sonunu</em> dəyişmək ucuzdur:
          başqa heç nəyin nömrəsi dəyişmir. <em>Önünü</em> dəyişmək arxadakı hər şeyi yenidən nömrələyir.{' '}
          <Term>Stack</Term> (last in, first out) yalnız sona toxunur, ona görə pulsuzdur. <Term>Queue</Term> (first in,
          first out) öndən silir, ona görə adi array-də hər silmə qalanını sürüşdürür, əgər dəyərləri yox, index-i
          tərpətməyə keçməsən.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Stack">
            eyni ucda <Code>push</Code> və <Code>pop</Code>. Undo tarixçəsi, call stack, mötərizələrin uyğunlaşdırılması,
            depth-first search.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="shift() ilə queue">
            düzgündür, amma hər silmə O(n)-dir: 0-cı slot-un arxasındakı hər dəyər bir aşağı düşür.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Ring buffer">
            sabit slot-lar, üstəgəl <Code>head</Code> və <Code>count</Code>. Silmək head-i tərpədir; əlavə etmək{' '}
            <Code>(head + count) % size</Code>-a yazır və başa qayıdır. Hər ikisi O(1)-dir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'push və pop O(1)-dir (amortised: array arabir yaddaşını böyüdür).',
            'shift və unshift O(n)-dir: spec digər hər elementi bir index sürüşdürür.',
            'Queue-ya head index lazımdır: ring buffer və ya arabir sıxışdırdığın array üstəgəl head pointer.',
            'Ring buffer-də ən köhnə dəyər 0 index-ində yox, head-dədir. Head-dən başlayaraq % size ilə dövr edib sıra ilə oxu.',
            'Dolu ring buffer ya push-u rədd etməli, ya ən köhnə dəyərin üstünə yazmalı, ya da daha böyük buffer-ə keçib bir dəfə kopyalamalıdır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="V8 bəzən qiyməti gizlədir">
            Kiçik array-lərdə V8 elementləri yox, array-in başlanğıcını tərpədə bilir, ona görə sürətli testdə{' '}
            <Code>shift()</Code> pulsuz görünür. Böyük array-lər yenə kopyalanır: bu maşında bir sınaqda 1 000 shift 10
            000 elementdə təxminən 0.05 ms, 400 000 elementdə isə təxminən 280 ms çəkdi.
          </Trap>
          <Trap title="unshift-in də eyni problemi var">
            Önə əlavə etmək hər elementi bir yuxarı sürüşdürür. Loop-da <Code>unshift</Code> ilə list qurmaq O(n²)-dir;{' '}
            <Code>push</Code>, sonra bir dəfə <Code>reverse()</Code> isə O(n).
          </Trap>
          <Trap title="Ring buffer dola bilər">
            Bütün slot-lar dolu olanda <Code>(head + count) % size</Code> <Code>head</Code>-ə düşür və ən köhnə dəyərin
            üstünə yazardı. Yazmazdan əvvəl <Code>count === size</Code>-ı yoxla və ya böyüt.
          </Trap>
          <Trap title="Bu nümunə öz move-larını sayır">
            Nümunədəki <Code>shift</Code> move-ları saymaq üçün əllə yazılıb. Built-in{' '}
            <Code>Array.prototype.shift</Code> spec-də eyni cür təsvir olunur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Hansı string-lər balanslıdır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Hər bağlanan mötərizə ən son uyğunlaşmamış açılana uyğun gəlməlidir, pop da məhz onu qaytarır. '([)]'-də ')' '['-i pop edir və uğursuz olur. '(('-də yol boyu heç nə uğursuz olmur, amma sonda stack boş deyil."
          />
          <Quiz
            question="Beş elementli queue-nu shift ilə boşaltmaq: cəmi neçə move?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Shift-lər 4, 3, 2, 1 və 0 dəyər sürüşdürür: cəmi 10. n element üçün bu n(n − 1) / 2-dir, ona görə shift üzərində qurulmuş queue-nu boşaltmaq O(n²)-dir."
          />
          <Quiz
            question="Slot-lar necə görünür və dəyərlər hansı sıra ilə çıxır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="İki shift-dən sonra head 2-dir və yalnız 3 qalıb. push(4) (2 + 1) % 3 = 0-a, push(5) isə (2 + 2) % 3 = 1-ə yazır, ona görə slot-lar 4 5 3 oxunur. Queue head-dən oxuyur: 3, sonra 4, sonra 5."
          />
        </div>
      </Section>
    </Article>
  )
}
