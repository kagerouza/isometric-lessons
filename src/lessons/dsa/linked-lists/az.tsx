import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Linked lists". Technical terms (linked list, node, head, pointer, next, heap, null,
 * hop, prepend, cache, O(1), O(n)…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Slot-lar yox, node-lar',
    caption:
      'Linked list bir yaddaş bloku deyil. Hər dəyər öz kiçik obyektində, node-da yaşayır, heap-də harada yer olubsa orada, və növbəti node-a pointer saxlayır.',
  },
  {
    title: 'prepend d',
    caption: 'd üçün yeni node, next = head ilə, o isə hələ null-dur. Sonra head ona işarə edir. List bir node uzunluğundadır.',
  },
  {
    title: 'prepend b',
    caption: 'b-nin node-u köhnə head-ə, d-yə işarə edərək yaranır. Sonra head b-yə keçir. d-də heç nə dəyişmədi.',
  },
  {
    title: 'prepend a: yenə bir addım',
    caption:
      'Önə əlavə etmək bir yeni node və bir pointer yazısıdır, list nə qədər uzun olsa da: O(1). Array-in unshift-i hər elementi sürüşdürərdi.',
  },
  {
    title: 'print pointer-ləri izləyir',
    caption: 'print head-dən başlayır və null-a çatana qədər next-i izləyir. Sıra node-ların harada durmasından yox, oxlardan gəlir.',
  },
  {
    title: 'at(1) head-dən başlayır',
    caption: '“İkinci node” üçün ünvan hesabı yoxdur. at() yalnız head-in göstərdiyi yerdən başlayıb hop-ları saya bilər.',
  },
  {
    title: 'b-yə bir hop',
    caption: 'node = node.next cursor-u bir ox boyunca aparır və hops 1 olur. Index 1 bir hop apardı.',
  },
  {
    title: 'at(1) = b',
    caption: 'i index-i i hop-a başa gəlir: linked list-də mövqeyə görə oxumaq O(n)-dir, array isə bunu bir tullanışla edir.',
  },
  {
    title: 'insertAfter: əvvəlcə yeni node',
    caption: 'c b-nin köhnə next-inə, d-yə işarə edərək yaranır. Bu anda d-yə iki ox gedir, list özü isə hələ dəyişməyib.',
  },
  {
    title: 'Sonra b.next = c',
    caption:
      'Bir pointer yazısı c-ni araya salır. Heç bir node yerindən tərpənmədi. Node əlindədirsə, ondan sonra insert etmək istənilən uzunluğun ortasında O(1)-dir.',
  },
  {
    title: 'a → b → c → d',
    caption: 'print yeni zənciri gəzir. c yaddaşda b-dən uzaqdadır, amma oxlar onu sondan ikinci yerə qoyur.',
  },
  {
    title: 'at(3): yenə head-dən gəz',
    caption: 'List əvvəlki gəzintidən heç nə yadda saxlamır. at(3) a-dan, hops 0 ilə başlayır.',
  },
  {
    title: 'b, sonra c',
    caption: 'İki hop c-yə çatır. Hər hop yalnız əvvəlki node-un bildiyi ünvandan yaddaş oxumaqdır.',
  },
  {
    title: 'at(3) = d, 3 hop',
    caption: 'Üçüncü hop d-yə düşür. Index 3 üçün üç hop: qiymət soruşduğun mövqe ilə böyüyür.',
  },
  {
    title: 'Mübadilə',
    caption:
      'Linked list-lər məlum node-da insert və remove-u O(1), mövqeyə görə axtarışı O(n) edir. Array-lər əksinədir. JavaScript-də adətən yenə array qalib gəlir: səpələnmiş node-lar CPU cache-i üçün yavaşdır.',
  },
]

export const legend = ['indi yazılan node və ya pointer / cursor', 'heap-dəki node', 'at() qaytardı']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Linked list</Term> kiçik obyektlərdən ibarət zəncirdir. Hər <Term>node</Term> bir dəyər və növbəti
          node-a pointer saxlayır; list-in özü isə sadəcə birinciyə, <Term>head</Term>-ə pointer-dir. Sıra yaddaşda
          yox, pointer-lərdə yaşayır, ona görə sıranı dəyişmək bir-iki pointer-i yenidən yazmaq deməkdir. Qiyməti odur
          ki, i-ci node-un harada olduğunu heç nə bilmir: ora çatmağın yeganə yolu head-dən başlayıb i ox izləməkdir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Pointer yazıları">
            prepend, əlində olan node-dan sonra insert, ondan sonrakı node-u remove: bir və ya iki yazı, uzunluqdan
            asılı olmayaraq O(1).
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Gəzintilər">
            i mövqeyini oxumaq, dəyəri tapmaq, son node-a çatmaq: head-dən başla və hop et. O(n).
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Heap-dəki node-lar">
            hər node yer olan hər hansı yerdə ayrıca ayrılmış yaddaşdır. Pointer-i izləmək əlaqəsiz bir ünvana
            tullanmaqdır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Prepend və birincini remove etmək O(1)-dir: linked list təbii stack-dir, tail pointer ilə isə təbii queue.',
            'Artıq əlində olan node-dan sonra insert və ya remove O(1)-dir. Həmin node-u əvvəlcə tapmaq O(n)-dir.',
            'Index ilə müraciət O(n)-dir: at(i) i hop aparır.',
            'Geriyə pointer olmadan (doubly linked list) node-u silmək üçün ondan əvvəlki lazımdır, bu da head-dən gəzmək deməkdir.',
            'Köhnəni yenidən yönləndirməzdən əvvəl həmişə yeni node-un next-ini yaz, yoxsa list-in qalanı itir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Big-O list deyir, cache array deyir">
            Array slot-ları yan-yana durur, ona görə CPU bir neçəsini birdən gətirir. List node-ları səpələnib, ona görə
            hər hop cache miss ola bilər. JavaScript kodunun çoxunda Big-O list-in tərəfində olsa belə array qalib
            gəlir.
          </Trap>
          <Trap title="İtən tail-lər">
            <Code>c.next = b.next</Code>-dən əvvəl <Code>b.next = c</Code> yazsan, c özünə işarə edir və d itir.
            Nümunə bundan köhnə next-i constructor-a ötürməklə qaçır.
          </Trap>
          <Trap title="Node-lar paylaşıla bilər">
            İki list eyni tail node-a işarə edə bilər. Onu bir list vasitəsilə dəyiş, o biri də görür: node-lar
            obyektdir, reference ilə paylaşılır.
          </Trap>
          <Trap title="Əslində harada rast gəlinir">
            LRU cache-lər (Map üstəgəl doubly linked list, ona görə istənilən entry O(1)-də önə keçə bilir) və immutable list-lər, harada
            ki, prepend köhnə list-i kopyalamaq əvəzinə bütövlükdə paylaşır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Son sətir nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="reverse bir keçiddə hər next pointer-i çevirir. Yeni head köhnə sonuncu node-dur, 3, ardınca 2. list hələ də 1-ci node-a işarə edir, o isə indi list-in sonudur, ona görə next-i null-dur."
          />
          <Quiz
            question="İki list bir node-u paylaşır. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="a.next və b.next eyni obyekti saxlayır, ona görə tail vasitəsilə edilən dəyişiklik hər iki list-də görünür, === isə reference-ı müqayisə edir: true."
          />
          <Quiz
            question="1 → 2 → 3 → 4 → 5-dən son node-u iki dəfə sil. Neçə hop olur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Son node-u atmaq üçün ondan əvvəlki lazımdır və onu yalnız head-dən gəzinti tapır: beşlik list-də 3 hop, dördlükdə 2. Önədən silmək heç bir hop tələb etməzdi."
          />
        </div>
      </Section>
    </Article>
  )
}
