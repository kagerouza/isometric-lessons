import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "BFS and DFS". Technical terms (graph, node, edge, BFS, DFS, queue, stack, shift, pop,
 * push, seen set, adjacency list, frontier, recursion, O(V + E)…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Altı node, altı edge',
    caption:
      'Graph adjacency list-dir: hər node öz qonşularına map olunur. Hər edge hər iki ucdan yazılıb. B və C A-dan bir hop, D və E iki, F isə üç hop uzaqdadır.',
  },
  {
    title: 'BFS: A çıxır, B və C girir',
    caption:
      'BFS queue-da A ilə başlayır və onu seen kimi işarələyir. shift A-nı öndən götürür, onun görülməmiş qonşuları B və C isə arxaya girir.',
  },
  {
    title: 'B çıxır, D girir',
    caption: 'Öndə B var, ona görə növbəti B-dir. A artıq görülüb və ötürülür; D yenidir və queue-nun arxasına, C-nin ardınca qoşulur.',
  },
  {
    title: 'C çıxır, E girir',
    caption: 'C D-dən əvvəl queue-ya girib, ona görə C D-dən əvvəl çıxır. A-dan bir hop uzaqdakı hər şey iki hop uzaqdakı istənilən şeydən əvvəl çıxır.',
  },
  {
    title: 'D çıxır, F girir',
    caption: 'D F-i əlavə edir. F artıq seen kimi işarələnib, ona görə E sonra ona baxanda o, ikinci dəfə queue-ya düşməyəcək.',
  },
  {
    title: 'E çıxır, yeni heç nə',
    caption:
      'E-nin hər iki qonşusu, C və F, artıq görülüb. Node-ları ziyarət olunanda yox, queue-ya girəndə işarələmək hər node-u queue-da ən çoxu bir dəfə saxlayır.',
  },
  {
    title: 'BFS sırası: A ətrafında halqalar',
    caption:
      'F sonuncu çıxır və queue boşdur. Sıra A, sonra B C, sonra D E, sonra F-dir: halqa-halqa, hop sayına görə. BFS-in çəkisiz graph-larda ən qısa yolları tapmasının səbəbi budur.',
  },
  {
    title: 'DFS: eyni loop, stack',
    caption:
      'dfs queue-nu stack ilə əvəz edir: pop sondan götürür. A çıxır, B və C push olunur. Sonuncu push olunan C üstdədir.',
  },
  {
    title: 'B-dən əvvəl C',
    caption: 'pop B-ni yox, C-ni götürür. C öz qonşuları A və E-ni push edir və indi üstdə E var. B dibdə gözləyir.',
  },
  {
    title: 'Dərinə: E, sonra F',
    caption:
      'E pop olunur və C ilə F-i push edir. Sonra F pop olunur və D ilə E-ni push edir. Hər addım A-nın qonşularını bitirmək əvəzinə A-dan bir hop da uzağa gedir.',
  },
  {
    title: 'Yenə E: ötür',
    caption:
      'Bu dfs node-u pop olunanda seen kimi işarələyir, ona görə stack-də dublikatlar ola bilər. E ikinci dəfə çıxır, seen.has(E) true-dur və loop davam edir.',
  },
  {
    title: 'D, sonra nəhayət B',
    caption: 'D pop olunur və B ilə F-i push edir. F ötürülür, hamıdan əvvəl push olunan B isə sonuncu ziyarət olunur.',
  },
  {
    title: 'Qalıqları boşalt',
    caption: 'Qalan beş entry-nin hamısı görülmüş node-lardır, bir-bir pop olunub ötürülür. Stack boşalır və dfs A C E F D B qaytarır.',
  },
  {
    title: 'Konteyner alqoritmin özüdür',
    caption:
      'Eyni graph, eyni loop, iki sıra. Queue (ilk girən ilk çıxır) halqa-halqa yayılır. Stack (son girən ilk çıxır) bir yolu sonuna qədər izləyir. Hər ikisi hər node-u bir dəfə ziyarət edir: O(V + E).',
  },
]

export const legend = ['indi ziyarət olunur', 'queue / stack-də gözləyir', 'ziyarət olunub (sırası ilə)', 'hələ çatılmayıb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Graph-ı gəzmək bir loop-dur: konteynerdən node götür, onu ziyarət et, görülməmiş qonşularını içəri qoy. Sıranı
          konteyner həll edir. <Term>Queue</Term> ən köhnə node-u qaytarır, ona görə axtarış başlanğıcın ətrafında
          halqa-halqa yayılır: <Term>breadth-first search</Term>. <Term>Stack</Term> ən yenisini qaytarır, ona görə
          axtarış geri qayıtmazdan əvvəl bir yolla daha da dərinə gedir: <Term>depth-first search</Term>.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Frontier">
            queue və ya stack: aşkar olunmuş, amma hələ ziyarət olunmamış node-lar. BFS ilə DFS arasındakı yeganə fərq
            onun formasıdır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Seen set">
            hansı node-ların artıq işləndiyini yadda saxlayır. Onsuz istənilən dövr (burada A–B–D–F–E–C–A) sonsuz
            fırlanır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Adjacency list">
            <Code>{'{ A: [\'B\', \'C\'], … }'}</Code>: hər node-un qonşuları, bərabərlikləri həll edən sıra ilə.
            İstiqamətsiz edge hər iki ucdan yazılır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər ikisi çatıla bilən hər node-u bir dəfə ziyarət edir və hər edge-ə bir-iki dəfə baxır: O(V + E).',
            'BFS node-ları başlanğıcdan hop sayı sırası ilə ziyarət edir, ona görə node-a ilk dəfə ən qısa yolla çatır (hər edge eyni qiymətdə olanda).',
            'DFS əvvəlcə bacardığı qədər dərinə gedir. Dövr tapmaq, topoloji sıra və “ümumiyyətlə yol varmı?” sualları üçün yaraşır.',
            'Açıq stack sonuncu push olunan qonşunu birinci pop edir; recursive DFS qonşuları list sırası ilə ziyarət edir. Eyni alqoritm, güzgü sırası.',
            'BFS-də node-u queue-ya girəndə seen kimi işarələ ki, heç vaxt iki dəfə queue-ya düşməsin.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="queue.shift() O(n)-dir">
            <Code>shift</Code> qalan hər elementi bir slot aşağı sürüşdürür. Böyük graph üçün head index (
            <Code>queue[head++]</Code>) və ya ring buffer istifadə et.
          </Trap>
          <Trap title="Recursion stack-i tükəndirir">
            Uzun yolda (100 000 node-luq linked list) recursive DFS{' '}
            <Code>RangeError: Maximum call stack size exceeded</Code> atır. Açıq stack versiyasında belə limit yoxdur.
          </Trap>
          <Trap title="Gec seen dublikat deməkdir">
            Node-u yalnız ziyarət olunanda seen kimi işarələmək onun frontier-ə bir neçə dəfə girməsinə imkan verir.
            Cavab düz qalır, amma iş artır: 3-cü quiz dörd node üçün beş dəfə shift edir.
          </Trap>
          <Trap title="Çatılmayan node-lar heç vaxt ziyarət olunmur">
            Gəzinti yalnız başlanğıcın bağlı hissəsini əhatə edir. Bütün graph üçün hər node üzərində loop et və hələ
            görülməmiş hər birindən yeni gəzinti başlat.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="BFS-ə görə T S-dən neçə hop uzaqdadır və node-lara hansı sıra ilə çatıldı?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="S 1 məsafədə A və B-yə çatır. B C-dən əvvəl shift olunur və T-ni 2 məsafəsində yazır. C sonra çıxanda T artıq dist-dədir, ona görə uzun yol (3 verərdi) heç vaxt yazılmır."
          />
          <Quiz
            question="Dərsdəki eyni graph, recursion ilə gəzilir. Hansı sıra çıxır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Recursion ilk görülməmiş qonşunun ardınca dərhal gedir: A, sonra B, sonra D, sonra F. F-dən E görülməyib, E-dən isə C. Açıq stack A C E F D B verirdi, çünki pop qonşu sırasını tərsinə çevirir."
          />
          <Quiz
            question="Bu BFS node-ları yalnız ziyarət olunanda seen kimi işarələyir. Neçə node görülür və neçə shift baş verir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="B və C hər ikisi D-dən əvvəl ziyarət olunur və hər ikisi D-ni push edir, çünki D hələ görülməyib. D iki dəfə çıxır: birinci dəfə ziyarət olunur, ikinci dəfə ötürülür. Dörd node, beş shift."
          />
        </div>
      </Section>
    </Article>
  )
}
