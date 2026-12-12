import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Shortest paths with Dijkstra". Technical terms (graph, node, edge, weight, priority
 * queue, dist, settle, relax, stale entry, lazy deletion, sort, shift, BFS, binary heap, Bellman–Ford…)
 * stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Qiyməti olan edge-lər',
    caption:
      'Hər edge-in weight-i var: S-dən A-ya 4, S-dən B-yə 1, B-dən A-ya 2. Sual hop-ların ən az sayı deyil, S-dən hər node-a ən ucuz ümumi qiymətdir.',
  },
  {
    title: 'S 0, qalan hər şey ∞',
    caption:
      'dist S-in 0 olması ilə başlayır; dist-də olmayan istənilən node Infinity sayılır. Priority queue bir entry saxlayır, [0, S]: məsafə və onun apardığı node.',
  },
  {
    title: 'Ən kiçiyi götür: S-i settle et',
    caption:
      'Məsafəyə görə sırala, ən kiçiyi shift et. S hələ done deyil, ona görə settle olunur: onun məsafəsi, 0, son qərardır. Heç nə S-ə daha ucuz çata bilməz.',
  },
  {
    title: 'S-in edge-lərini relax et',
    caption:
      'S-dən çıxan hər edge üçün d + w-ni yoxla. 0 + 4 = 4 A üçün ∞-u üstələyir, 0 + 1 = 1 isə B üçün. Hər iki yeni məsafə dist-ə yazılır və queue-ya push olunur.',
  },
  {
    title: 'Sort: birinci B gəlir',
    caption: 'Queue hər shift-dən əvvəl məsafəyə görə sıralanır. [1, B] [4, A]-nın qabağına keçir: ən yaxın settle olunmamış node həmişə növbəti çıxır.',
  },
  {
    title: 'B-ni 1-də settle et',
    caption:
      'B 1 ilə çıxır. B-yə hər başqa yol S-dən artıq ən azı 1 qiymətində olan edge ilə başlayardı, ona görə 1 son qərardır.',
  },
  {
    title: 'A-ya daha ucuz yol',
    caption:
      'B vasitəsilə A 1 + 2 = 3 tutur, 4-dən az. dist.A 3 olur və [3, A] push olunur. Köhnə [4, A]-nı ucuz yolla tapıb silmək olmur, ona görə o, queue-da stale olaraq qalır. T 7 alır.',
  },
  {
    title: 'A-nı 3-də settle et',
    caption: 'Sıralamadan sonra [3, A] birincidir. A stale 4 ilə yox, təzə entry ilə, 3-də settle olunur.',
  },
  {
    title: 'T 7-dən 4-ə düşür',
    caption: 'A-dan T-yə 1 tutur, ona görə T-yə 3 + 1 = 4-ə çatmaq olar. Bu 7-ni üstələyir: dist.T 4 olur və [4, T] queue-ya qoşulur. [7, T] də indi stale-dir.',
  },
  {
    title: 'Stale [4, A]: ötür',
    caption:
      'Sıralama [4, A]-nı birinci qoyur; sort stable-dir, ona görə o, sonra push olunan [4, T]-nin qabağında qalır. Amma A artıq done-dır. Entry ötürülür: bu lazy deletion queue-da axtarışdan ucuzdur.',
  },
  {
    title: 'T-ni 4-də settle et',
    caption: 'T 4 ilə çıxır və settle olunur. Ən ucuz yol S → B → A → T-dir, üç edge, halbuki S → B → T cəmi ikidir.',
  },
  {
    title: 'Stale [7, T]: ötür',
    caption: 'Son entry artıq settle olunmuş node-a aiddir. O ötürülür və queue boşdur, ona görə loop bitir.',
  },
  {
    title: 'Hər məsafə son qərardır',
    caption: 'dijkstra dist-i qaytarır. Key-lər ilk yazıldıqları sıradadır, A-nın B-dən əvvəl çap olunmasının səbəbi budur.',
  },
  {
    title: 'Settle etmək niyə təhlükəsizdir',
    caption:
      'Node yalnız queue-da ondan kiçik məsafə qalmayanda çıxır. Weight-lər 0 və ya daha çox olanda hər başqa yol ən azı o qədər uzaq node-dan keçir və yalnız qiymət əlavə edə bilər. Mənfi weight-lər bunu sındırır.',
  },
]

export const legend = ['indi settle / relax olunur', 'müvəqqəti məsafə / queue-da', 'settle olunub: son', 'çatılmayıb / stale entry']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Dijkstra alqoritmi</Term> adi queue əvəzinə <Term>priority queue</Term> ilə BFS-dir. Hər node-un
          bilinən ən yaxşı məsafəsi var. Queue həmişə hələ settle olunmamış ən yaxın node-u qaytarır və həmin node-un
          məsafəsi son qərara çevrilir. Sonra onun edge-ləri <Term>relax</Term> olunur: hər qonşu üçün “buradan keçmək
          əvvəlkindən ucuzdurmu?” Bəli olsa, yeni məsafəni yaz və qonşunu yenidən queue-ya qoy.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Müvəqqəti məsafə">
            indiyə qədər tapılan ən yaxşı yol. O yalnız azala bilər və node settle olunana qədər bir neçə dəfə dəyişə
            bilər.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Settle olunub">
            queue-dan ən kiçik entry kimi çıxarılıb. Mənfi olmayan weight-lərlə sonrakı heç bir yol onu üstələyə bilməz.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Stale entry">
            sonradan yaxşılaşmış node üçün köhnə, daha böyük məsafə. Onu silmək üçün queue-da axtarmaq əvəzinə loop o
            çıxanda onu ötürür (lazy deletion).
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Bütün edge weight-ləri 0 və ya daha çox olmalıdır. Bir mənfi edge settle olunmuş məsafəni səhv edə bilər.',
            'Priority queue kimi binary heap ilə qiymət O((V + E) log V)-dir. Bu nümunə hər shift-dən əvvəl bütün array-i sıralayır: daha sadədir, amma xeyli yavaşdır.',
            'Hər yaxşılaşma yeni entry push edir, ona görə queue node başına yox, edge başına bir entry saxlaya bilər.',
            'Məsafə yaxşılaşanda əvvəlki node-u yaz, onda istənilən node-dan geri gedib onun yolunu bərpa edə bilərsən.',
            'Bir hədəf tapmaq üçün o settle olunan kimi dayan: ondan sonrakı hər şey başqa node-lar üçün işdir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Compare function olmadan sort()">
            <Code>pq.sort()</Code> entry-ləri string-ə çevirir, ona görə <Code>[10, &apos;A&apos;]</Code>{' '}
            <Code>[9, &apos;B&apos;]</Code>-dən əvvəl düşür. Alqoritm yenə işləyir, amma node-ları səhv sıra ilə settle
            edir və səhv məsafələr verir (3-cü quiz).
          </Trap>
          <Trap title="Ən az hop ən ucuz deyil">
            S → B → T 7-yə iki edge-dir; S → B → A → T 4-ə üç edge. Adi BFS birincini cavab verərdi.
          </Trap>
          <Trap title="Mənfi weight-lər başqa alqoritm tələb edir">
            Bellman–Ford hər edge-i V − 1 dəfə relax edərək mənfi edge-ləri idarə edir (və mənfi dövrləri tapır): O(V ×
            E).
          </Trap>
          <Trap title="JavaScript-də hazır heap yoxdur">
            Böyük graph-lar üçün hər addımda array-i sıralamaq əvəzinə kiçik binary heap yaz (heap-lər dərsi birini
            qurur).
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Bir edge-in weight-i mənfidir. dijkstra nə qaytarır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="A 2-də settle olunur və A → T-ni relax edir, ona görə T 3 alır. Yalnız sonra B 5-də settle olunur və B → A 5 − 4 = 1 verir. dist.A 1 ilə əvəzlənir, amma A artıq done-dır, ona görə onun yeni entry-si ötürülür və T heç vaxt həqiqi 2-yə yenilənmir."
          />
          <Quiz
            question="Queue-dan neçə entry shift olunur, onlardan neçəsi stale-dir və dist.A nədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="S [10, A] və [1, B]-ni push edir. B [2, C]-ni push edir, C isə A-nı 3-ə tapır və [3, A]-nı push edir. Pop-lar S, B, C, 3-də A, sonra stale [10, A]-dır: beş pop, biri stale."
          />
          <Quiz
            question="Compare function yoxdur. Node-lar hansı sıra ilə settle olunur, dist.A və dist.T nədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Compare function olmadan sort string-ləri müqayisə edir: '10,A' < '9,B', çünki '1' < '9'. A 10-da settle olunur və T-yə 11 verir, '11,T' də '9,B'-dən əvvəl düşür. B nəhayət çıxanda dist.A-nı 9-a endirir, amma A və T artıq settle olunub, ona görə T 10 yox, 11 qalır."
          />
        </div>
      </Section>
    </Article>
  )
}
