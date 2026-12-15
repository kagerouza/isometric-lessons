import type { StepCopy } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  LessonLink,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Topological sort". Technical terms (topological order, in-degree, Kahn's algorithm, queue,
 * edge, cycle, DFS, BFS, post-order, O(V + E)…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Beş task və hər birinə lazım olanlar',
    caption:
      'test-ə lint və types lazımdır, build-ə types, deploy-a test və build. Hər task ona lazım olan hər şeyin qarşısında durur. Məqsəd: heç nəyin ona lazım olandan əvvəl işləmədiyi sıra.',
  },
  {
    title: 'Hər task-ın nəyi gözlədiyini say',
    caption:
      'need[t] t-nin hələ neçə task gözlədiyidir: onun in-degree-si. unblocks eyni edge-lərin tərsidir: t-ni kim gözləyir. Hər ikisi bütün edge-lər üzərindən bir keçiddə qurulur.',
  },
  {
    title: 'Ready: heç nəyə ehtiyacı olmayan task-lar',
    caption:
      'lint və types-ın sayı 0-dır, ona görə indi işləyə bilərlər. Onlar ready queue-ya obyektin onları sadaladığı sıra ilə girir.',
  },
  {
    title: 'lint işləyir: test bir az az gözləyir',
    caption:
      'lint queue-dan çıxır və sıraya düşür. Onun azad etdiyi hər task-ın sayı bir azalır: test 2-dən 1-ə düşür. Hələ 0 deyil, ona görə test hələ types-ı gözləyir.',
  },
  {
    title: 'types işləyir: test və build azaddır',
    caption:
      'types test-i və build-i azad edir. Hər iki say 0-a çatır, ona görə hər ikisi queue-ya girir. Task queue-ya düz bir dəfə girir: son dependency-si bitdiyi anda.',
  },
  {
    title: 'test, sonra build işləyir: deploy azaddır',
    caption:
      'test deploy-u 1-ə endirir, sonra build onu 0-a endirir və deploy queue-ya girir. deploy heç vaxt tez işləmədi, çünki onun sayı yalnız hər iki dependency-dən sonra 0 olur.',
  },
  {
    title: 'Hər task yerində: düzgün sıra',
    caption:
      'deploy sonuncu işləyir və queue boşdur. Hər task queue-dan bir dəfə keçdi, hər edge isə bir sayı azaltmaq üçün bir dəfə istifadə olundu: O(V + E), V task və E dependency ilə.',
  },
  {
    title: 'İndi types-a deploy lazımdır',
    caption:
      'İkinci çağırış bir edge əlavə edir, qırıq xətlə çəkilib: types indi deploy-u gözləyir, deploy isə test və build vasitəsilə artıq types-ı gözləyir. Yenidən sayanda types-a 1 lazımdır və yalnız lint 0-dan başlayır.',
  },
  {
    title: 'lint-dən sonra heç nə hazır deyil',
    caption:
      'lint test-i 1-ə endirir və queue dörd task hələ gözləyərkən boşalır. Kahn alqoritmi cycle-ı belə aşkar edir: done-da qrafdakından az task var.',
  },
  {
    title: 'İlişən task-ları izlə və cycle-ı adlandır',
    caption:
      'İlişən hər task başqa ilişən task-ı gözləyir, ona görə types-dan gəzinti dövrə vurmalıdır: types → deploy → test → types. build də ilişib, amma yalnız types-ı gözlədiyi üçün.',
  },
]

export const legend = [
  'indi işləyən task',
  'gözləyir / ready queue',
  'bitib, sıraya düşüb',
  'cycle-ın üstündə ilişib',
  'cycle-ın arxasında ilişib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Topological order</Term> directed qrafın node-larını elə sıralayır ki, hər edge irəli baxsın: hər task
          ona lazım olan hər şeydən sonra gəlir. <Term>Kahn alqoritmi</Term> bunu sayaraq tapır. Task-ın{' '}
          <Term>in-degree</Term>-si onun hələ neçə task gözlədiyidir; 0-a çatanda task hazırdır. Hazır task-ı işlət, onu
          gözləyən task-ların saylarını azalt, təkrarla. Bu,{' '}
          <LessonLink course="dsa" slug="graph-traversal">
            BFS
          </LessonLink>
          -dir, sadəcə node queue-ya yalnız bütün gələn edge-ləri tükənəndən sonra girə bilər.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="In-degree">
            bitməmiş dependency-lərin sayı. Bir dəfə hesablanır, sonra yalnız bir-bir azalır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Ready queue">
            0-dakı task-lar. Onlardan istənilən biri növbəti işləyə bilər, ona görə qrafın çoxlu düzgün sırası ola
            bilər.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Cycle">
            queue boşalanda bəzi saylar hələ 0-dan böyükdürsə, həmin task-lar dövrə vurub bir-birini gözləyir. Bir task
            təkrarlanana qədər ilişən dependency-ləri bir-bir izlə: o dövrə bildirəcəyin cycle-dır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Kahn alqoritmi O(V + E)-dir: hər task bir dəfə queue-ya girir, hər edge bir sayı bir dəfə azaldır.',
            'Qrafın topological order-i yalnız və yalnız cycle olmayanda var. Sırada qrafdakından az task varsa, cycle var.',
            'İlişmək cycle-ın üstündə olmaq demək deyil: sadəcə cycle-ı gözləyən task-lar da ilişir. Əsl dövrəni adlandırmaq üçün ilişən dependency-ləri izlə.',
            'DFS versiyası task-ı ona lazım olan hər şeyə baş çəkdikdən sonra push edir (post-order). Cycle-ı aşkar etmək üçün ona üçüncü vəziyyət, "davam edir", lazımdır.',
            'Package manager-lər, bundler-lər, build alətləri və cədvəllər hamısı bunu işlədir: install sırası, module-ların evaluation sırası, hansı xanaların yenidən hesablanacağı.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Hər şeyi edge-in istiqaməti həll edir">
            Burada edge dependency-dən ona ehtiyacı olan task-a gedir. Edge-ləri tərsinə qursan, eyni kod tərs sıranı
            çap edir və test etmədən deploy edir. Map-ləri saxladıqları şeyə görə adlandır (<Code>need</Code>,{' '}
            <Code>unblocks</Code>) ki, istiqamət görünsün.
          </Trap>
          <Trap title="ready.shift() array üzərində queue-dur">
            <Code>shift</Code> qalan hər elementi sürüşdürür, ona görə böyük qraf hər task üçün O(n) ödəyir (bax:{' '}
            <LessonLink course="dsa" slug="stacks-queues">
              Stack-lər və queue-lar
            </LessonLink>
            ). Index ilə oxu və ya <Code>pop</Code> işlət: Kahn istənilən container ilə işləyir, yalnız bərabər hallarda
            sıra dəyişir.
          </Trap>
          <Trap title='Yalnız "seen" izləyən DFS cycle-ları qaçırır'>
            Bir <Code>seen</Code> set ilə (3-cü quiz) cycle <Code>visit</Code>-i tez qaytarır və o yenə də sıra çap
            edir. Dependency-lərinə baş çəkilən node-ları "davam edir" kimi işarələ; belə node-a çatmaq cycle deməkdir.
          </Trap>
          <Trap title="Düzgün sıralardan biri, yeganəsi yox">
            lint və types hər ikisi hazır idi; hansının əvvəl işləyəcəyini obyektin key sırası həll etdi. Kod bərabər
            halda konkret qayda vəd etmirsə, konkret sıra gözləyən test yazma.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Kahn alqoritmi hansı sıranı çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="lib və db-yə heç nə lazım deyil, ona görə onlar queue-da key sırası ilə başlayır. lib ui-ı azad edir (say 0) və api-ı 1-ə endirir. db api-ı azad edir. ui app-ı 1-ə, api isə 0-a endirir və app sonuncu işləyir."
          />
          <Quiz
            question="Hansı task-lar işləyir, hansılar ilişib qalır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="a işləyir və e-ni azad edir. b-yə d də lazımdır, d-yə c, c-yə isə b: cycle, ona görə onların heç biri 0-a çatmır. f də ilişib, halbuki cycle-ın üstündə deyil: o, c-ni gözləyir."
          />
          <Quiz
            question="DFS versiyası nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="visit('app') ui-a, sonra lib-ə girir. lib-ə heç nə lazım deyil və birinci push olunur, sonra ui. api lib-i artıq seen görür və push olunur, sonra app. Task-ı dependency-lərindən sonra push etmək sıranı birbaşa verir."
          />
        </div>
      </Section>
    </Article>
  )
}
