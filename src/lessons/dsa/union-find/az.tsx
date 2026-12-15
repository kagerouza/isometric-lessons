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
 * Azerbaijani copy for "Union-find". Technical terms (union-find, find, union, root, parent, union by size,
 * path compression, hop, inverse Ackermann, Kruskal…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Doqquz maşın, doqquz qrup',
    caption:
      'Hər maşın öz qrupu kimi başlayır: parent[i] i-dir, ona görə hər maşın root-dur. Parent pointer-ləri izləyəndə iki maşın eyni root-a çıxırsa, onlar eyni qrupdadır.',
  },
  {
    title: '0-1 və 2-3-ü birləşdir',
    caption:
      'union hər iki root-u tapır və birini digərinə yönəldir. 1 indi 0-ı, 3 isə 2-ni göstərir. Hər link üçün bir pointer yazısı və qrup sayı hər dəfə bir azalır.',
  },
  {
    title: '0-2-ni birləşdir: iki ağac bir olur',
    caption:
      'union(0, 2) 1-ə və 3-ə heç toxunmur. O, yalnız root 2-ni root 0-a yönəldir və 2-nin altındakı bütün ağac onunla gəlir. 3 indi root-undan iki hop uzaqdadır: 3 → 2 → 0.',
  },
  {
    title: 'Sağda da eynisi: 4-5, 6-7, 4-6',
    caption:
      'Daha üç link root-u 4 olan dörd maşınlıq ikinci qrupu qurur. Hər union iki find və bir pointer yazısıdır.',
  },
  {
    title: '0-4-ü birləşdir: ölçülər bərabərdir, 4 0-ın altına keçir',
    caption:
      'Hər iki qrupda 4 maşın var, ona görə istənilən root alta keçə bilər; kod birincini saxlayır. 7 indi ən dərindəki maşındır: 7 → 6 → 4 → 0, üç hop.',
  },
  {
    title: '8-3-ü birləşdir: kiçik ağac alta keçir',
    caption:
      'union(8, 3) root 8-i (size 1) və root 0-ı (size 8) tapır və onların yerini dəyişir, ona görə 8 0-ın altına asılır. Tərsinə olsaydı, səkkiz maşının hamısı bir hop dərinə düşərdi. Union by size hər ağacı ən çoxu log₂ n dərinlikdə saxlayır.',
  },
  {
    title: '1-5: artıq bağlıdır',
    caption:
      'find(1) və find(5) hər ikisi 0-a çatır, ona görə link heç nə əlavə etmir. Kruskal alqoritmi dövrə qapadacaq edge-i məhz bu yoxlama ilə ötürür, şəbəkə aləti də artıq kabeli belə tapır.',
  },
  {
    title: 'Compression olmadan: hər sual 5 hop',
    caption:
      '7 3 ilə bağlıdırmı? find(7) 3 pointer, find(3) 2 pointer gəzir. Suallar arasında heç nə dəyişmir, ona görə beş dəfə soruşmaq eyni 25 pointer-i gəzir.',
  },
  {
    title: 'Compression ilə: ilk find yolu düzləşdirir',
    caption:
      'İlk find(7) yenə 3 hop gəzir, sonra ikinci loop-u 7-ni və 6-nı birbaşa 0-a yönəldir. find(3) 3 üçün eynisini edir. Ağaclar indi demək olar ki, düzdür.',
  },
  {
    title: 'Sonra hərəsi bir hop: cəmi 13',
    caption:
      'Növbəti dörd sual 1 + 1 hop tutur: 25 yox, 5 + 8 = 13. Hər iki üsulla find hər çağırışda O(1)-ə çox yaxındır: sərhəd inverse Ackermann funksiyasıdır, istənilən real n üçün 5-dən kiçik.',
  },
]

export const legend = [
  'gəzilən find yolu',
  'maşın; root-un hündürlüyü = qrupun ölçüsü',
  'root-a yönəldilib / eyni qrup',
  'indicə alta keçən root',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Union-find</Term> (disjoint-set forest) bir suala tez cavab verir: bu ikisi eyni qrupdadırmı? Hər qrup
          adi <Code>parent</Code> array-ində saxlanan ağacdır və ağacın root-u qrupu adlandırır. <Code>find</Code>{' '}
          parent pointer-ləri root-a qədər izləyir; <Code>union</Code> bir root-u digərinə yönəldir. Heç nə qrupun
          üzvlərini sadalamır, ona görə milyonluq iki qrupu birləşdirmək bir yazı tutur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Union by size">
            kiçik ağacın root-u böyüyün altına keçir. Maşın yalnız qrupu ən azı iki dəfə böyüyəndə bir hop dərinə düşür,
            ona görə heç bir ağac log₂ n-dən dərin olmur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Path compression">
            <Code>find</Code> root-a çatandan sonra yoldakı hər maşını birbaşa ona yönəlt. Onlardan istənilən birindən
            növbəti <Code>find</Code> bir hop-dur.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Hop-lar">
            <Code>find</Code>-ın qiyməti onun izlədiyi parent pointer-lərin sayıdır. Nümunə onları sayır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Union by size və path compression ilə m əməliyyatlıq ardıcıllıq O(m α(n)) tutur; α, inverse Ackermann funksiyası, rastlaşacağın istənilən n üçün 5-dən kiçikdir.',
            'Təkcə union by size hər find üçün O(log n) verir. Heç biri olmasa: zəncir, hər find üçün O(n) (1-ci quiz).',
            'Qrup sayı n çıxılsın uğurlu union-ların sayıdır; iki root-u eyni olan union heç nə əlavə etmir.',
            'Link-lər yalnız əlavə olunanda işlət: dost dairələri, şəbəkə seqmentləri, eyni rəngli piksellər, Kruskal-ın minimum spanning tree-si. O, qrupu yenidən bölə bilmir.',
            'Sabit qrafda tək "A B ilə bağlıdırmı?" sualı üçün BFS və ya DFS eyni dərəcədə yaxşıdır. Union-find link-lər və suallar növbələşəndə qalib gəlir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Root-ları yox, parent-ləri müqayisə etmək">
            <Code>parent[a] === parent[b]</Code> "eyni qrup" demək deyil: 7-nin və 3-ün parent-ləri 6 və 2 idi, amma
            onlar elə əvvəldən bağlı idi. Həmişə <Code>find(a) === find(b)</Code> müqayisə et.
          </Trap>
          <Trap title="Root-ları yox, maşınları birləşdirmək">
            <Code>parent[b] = a</Code> b-ni köhnə ağacından qoparır və o qrupun qalanını geridə qoyur. Əvvəlcə hər iki
            root-u tap, sonra bir root-u digərinə yönəlt.
          </Trap>
          <Trap title="Uzun zəncirdə recursive find">
            Geniş yayılmış bir sətirlik <Code>find</Code> recursive-dir. Compression işə düşməmiş 100 000-lik zəncir
            call stack-i daşıra bilər (bax:{' '}
            <LessonLink course="dsa" slug="recursion-memo">
              Recursion və memoization
            </LessonLink>
            ). Nümunədəki iki loop heç vaxt daşırmır.
          </Trap>
          <Trap title="Compression array-i dəyişir">
            <Code>find</Code> <Code>parent</Code>-ə yazır. Ağacları göstərmək üçün array-i çap edirsənsə və ya
            kopyalayırsansa, bunu <Code>find</Code>-dan əvvəl et, yoxsa link-lərin qurduğundan daha düz ağaclar gözlə.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Size-sız union 0-1, 1-2, … 4-5-i birləşdirir. Parent array nədir və find(0) neçə hop tutur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Hər union indiyə qədərki zəncirin root-unu (həmişə ən yeni element) növbətiyə yönəldir: 0 → 1 → 2 → 3 → 4 → 5. find(0) bütün zənciri gəzir, 5 hop. Union by size ilə tək maşın hər dəfə böyük ağacın altına keçərdi."
          />
          <Quiz
            question="Neçə dost dairəsi var və 0 ilə bir dairədə kim var?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="0-1 və 1-2 üç nəfəri birləşdirir; 3-4 ikisini; 2-0 eyni root-u tapır və heç nəyi dəyişmir; 5 heç kimi tanımır. Altı nəfər, üç uğurlu union: üç qrup. 4 başqa qrupdadır."
          />
          <Quiz
            question="Compression ilə zəncirdə find(4). Neçə hop və növbəti üç find nə qədər tutur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="4 → 3 → 2 → 1 → 0 4 hop-dur və ikinci loop 4-ü, 3-ü və 2-ni 0-a yönəldir (1 artıq oranı göstərirdi). Bundan sonra find(4), find(3) və find(2) hərəsi 1 hop-dur: 3."
          />
        </div>
      </Section>
    </Article>
  )
}
