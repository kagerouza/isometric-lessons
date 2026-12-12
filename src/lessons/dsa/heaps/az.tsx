import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Heaps and priority queues". Technical terms (heap, min-heap, max-heap, binary heap,
 * priority queue, push, pop, peek, sift up, sift down, root, index, swap, heapsort, comparator…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Həm array, həm ağac',
    caption:
      'push(5) array-in sonuna əlavə edir. Array-i ağac kimi oxu: index 0 root-dur, i index-inin uşaqları isə 2i + 1 və 2i + 2-dədir. Pointer lazım deyil.',
  },
  {
    title: 'Heap qaydası: valideyn ≤ uşaq',
    caption:
      'push(8) 5-in altına, index 1-ə düşür. Min-heap-də yeganə qayda budur: hər valideyn uşaqlarından ≤-dir. 5 ≤ 8, ona görə loop dərhal dayanır.',
  },
  {
    title: '3 5-in altına düşür',
    caption: 'push(3) index 2-yə əlavə edir. Onun valideyni (2 − 1) >> 1 = 0 index-idir, orada 5 var. İndi 5 > 3: qayda pozulub.',
  },
  {
    title: 'Sift up: valideynlə yer dəyiş',
    caption: 'swap(0, 2) 3 ilə 5-in yerini dəyişir. 3 indi root-dur və yoxlanacaq valideyn qalmayıb. Bu yuxarı qalxmaya sift up deyilir.',
  },
  {
    title: '9 düşdüyü yerdə qalır',
    caption: 'push(9) index 3-ə gedir, onun valideyni index 1-dir: 8. 8 ≤ 9, ona görə heç nə tərpənmir. Push-ların çoxu belə tez dayanır.',
  },
  {
    title: '1 8-in altına düşür',
    caption: 'push(1) index 4-ə gedir. Onun valideyni (4 − 1) >> 1 = 1 index-idir, orada 8 var. 8 > 1, ona görə 1 qalxmalıdır.',
  },
  {
    title: 'Bir səviyyə yuxarı',
    caption: 'swap(1, 4): 1 index 1-ə keçir, 8 isə index 4-ə düşür. İndi 1-in valideyni root-dur, 3, və 3 > 1.',
  },
  {
    title: 'Root-a qədər',
    caption:
      'swap(0, 1): 1 root-a çatır. O, iki səviyyə qalxdı, hər birində bir swap. Ağac təxminən log₂ n səviyyə hündürlüyündədir, ona görə push O(log n)-dir.',
  },
  {
    title: 'Ən kiçik birinci, amma sıralı deyil',
    caption:
      'Array 1 3 5 9 8 çap edir. 9 8-dən əvvəl gəlir, yəni sıralı deyil, olmalı da deyil. Heap yalnız index 0-ın minimum olmasını vəd edir.',
  },
  {
    title: 'pop root-u götürür',
    caption:
      'pop() heap[0]-ı qaytarır. Boşluğu ucuz doldurmaq üçün son elementi, 8-i, root-a köçürür və array-i bir qısaldır. İndi 8 3 və 5-in üstündədir.',
  },
  {
    title: 'Sift down: kiçik uşaqla yer dəyiş',
    caption:
      'Index 0-ın uşaqları 3 və 5-dir. Kiçik olan, 3, valideyn olmalıdır, yoxsa qayda o biri tərəfdə pozulur. swap(0, 1).',
  },
  {
    title: '8 9-un üstündə yerləşir',
    caption: '8-in yeganə uşağı indi 9-dur. 8 < 9, ona görə m i olaraq qalır və pop 1 qaytarır. Yeni minimum, 3, artıq root-dadır.',
  },
  {
    title: 'Yenə pop',
    caption: 'pop() 3 qaytarır. Son element, 9, root-a keçir, onun uşaqları 8 və 5-dir.',
  },
  {
    title: 'Bir swap aşağı',
    caption:
      'Kiçik uşaq 5-dir, ona görə 9 onunla yer dəyişir və yarpağa çevrilir. Hər pop da root-dan yarpağa ən çoxu bir yol keçir: O(log n).',
  },
  {
    title: 'Priority queue',
    caption:
      'Minimuma baxmaq O(1), push və ya pop O(log n). Dijkstra, scheduler-lər və top-k məhz bunu tələb edir. JavaScript-də daxili heap yoxdur, ona görə bu array fəndini özün yazırsan.',
  },
]

export const legend = ['push və ya sift olunan dəyər', 'saxlanan dəyər', 'yenicə yer dəyişdi', 'pop olundu']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Binary heap</Term> array-də düz saxlanan complete binary tree-dir: root index 0-da, <Code>i</Code>{' '}
          index-inin uşaqları <Code>2i + 1</Code> və <Code>2i + 2</Code>-də, valideyni{' '}
          <Code>(i − 1) {'>>'} 1</Code>-də. <Term>Min-heap</Term> bir qaydanı qoruyur: hər valideyn uşaqlarından
          ≤-dir, ona görə ən kiçik dəyər həmişə index 0-dadır. Push və pop qaydanı ağacın bir ucunda pozur və onu bircə
          yol boyunca swap edərək bərpa edir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Sift up (push)">
            sona əlavə et, sonra valideyn böyük olduqca onunla yer dəyiş. Hər səviyyədə ən çoxu bir swap.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Sift down (pop)">
            son dəyəri root-a köçür, sonra uşaqlardan biri kiçik olduqca kiçik uşaqla yer dəyiş. Həmişə kiçik olanla,
            yoxsa qayda o biri tərəfdə pozulur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Priority queue">
            heap-in verdiyi interfeys: minimuma O(1)-də bax, push və pop O(log n)-də. Eyni priority-li dəyərlər
            müəyyən sırasız çıxır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Heap yalnız qismən sıralıdır: valideyn uşaqdan əvvəl. Qardaşlar və əmioğlular istənilən sırada ola bilər.',
            'Ağac həmişə complete-dir (soldan sağa dolur), boşluqsuz array-in onu saxlaya bilməsinin səbəbi budur.',
            'push və pop O(log n)-dir, çünki ağac təxminən log₂ n səviyyə hündürlüyündədir; peek O(1)-dir.',
            'n dəyəri bir-bir push edərək heap qurmaq O(n log n)-dir; hamısını pop etmək onları sıralı qaytarır (heapsort).',
            'Max-heap üçün müqayisələri tərsinə çevir və ya min-heap-ə mənfi ədədlər push et.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Hər insert-də sıralamaq heap deyil">
            <Code>{'queue.push(x); queue.sort(...)'}</Code> işləyir, amma hər insert O(n log n) tutur, öndəkini götürmək
            üçün <Code>shift()</Code> isə daha O(n). Heap hər ikisini O(log n)-də edir.
          </Trap>
          <Trap title="undefined ilə müqayisələr false-dur">
            <Code>l</Code> sondan kənardadırsa, <Code>heap[l] {'<'} heap[m]</Code> false-dur, çünki{' '}
            <Code>undefined</Code> hər şeylə müqayisədə false verir. Nümunə olmayan uşaqları ötürmək üçün buna
            güvənir; sərhəd yoxlaması bunu daha aydın deyir.
          </Trap>
          <Trap title="Obyektlərə comparator lazımdır">
            Task-lar və ya qraf node-ları üçün obyektlərin özünü yox, priority sahəsini müqayisə et (
            <Code>a.dist {'<'} b.dist</Code>). <Code>{'<'}</Code> ilə müqayisə olunan iki obyekt əvvəlcə string-ə
            çevrilir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Index 1-in uşaqları və index 5-in valideyni hansılardır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Index 1-in uşaqları 2 × 1 + 1 = 3 və 4-dədir: 9 və 7 dəyərləri. Index 5-in valideyni (5 − 1) >> 1 = 2-dir, orada 3 var."
          />
          <Quiz
            question="Bu array-lərdən hansılar düzgün min-heap-dir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Birincisi: 5 2-dən əvvəl dursa da, hər valideyn uşaqlarından ≤-dir. İkincisi dərhal uğursuz olur: 6 5-in valideynidir. Üçüncüdə index 4-də 1 var, amma onun valideyni, index 1, 3 saxlayır."
          />
          <Quiz
            question="Heap-də bir dəyər var. İki pop nə qaytarır və sonra array-in uzunluğu nədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Birinci pop 4-ü öz üstünə köçürür, array-i boşaldır və 4 qaytarır. İkincisi heap[0]-ı undefined kimi oxuyur; heap[0]-a yazmaq array-i 1-ə böyüdür, pop() isə yenidən 0-a endirir. undefined ilə hər müqayisə false-dur, ona görə loop dərhal qayıdır."
          />
        </div>
      </Section>
    </Article>
  )
}
