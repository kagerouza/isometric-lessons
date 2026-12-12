import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Binary search trees". Technical terms (binary search tree, node, root, key, subtree,
 * height, insert, find, null, in-order, red-black, AVL, rotation, Map…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İlk key root olur',
    caption: 'insert(50) boş ağac tapır, ona görə 50 root olur. Sonrakı hər key səfərinə buradan başlayır.',
  },
  {
    title: 'Kiçik sola gedir',
    caption: '30 < 50, ona görə 30-un yeri soldadır. 50-nin sol uşağı boşdur və 30 onu tutur.',
  },
  {
    title: 'Böyük sağa gedir',
    caption: '70 > 50, ona görə sağa gedir. Hər node-da tətbiq olunan bu bircə qayda bütün ağacı soldan sağa sıralı saxlayır.',
  },
  {
    title: '40: sola, sonra sağa',
    caption:
      '40 < 50 sola, 30-a gedir, 40 > 30 isə sağa. 13-cü sətirdəki loop boş slot tapana qədər hər müqayisədə bir səviyyə aşağı enir.',
  },
  {
    title: '60 və 80 sağ tərəfi doldurur',
    caption: '60 50-nin sağına, sonra 70-in soluna gedir. 80 iki dəfə sağa gedir. Yeddi key indi cəmi üç səviyyədədir.',
  },
  {
    title: 'find(60): 50-nin sağı',
    caption: 'find() eyni qaydaya əməl edir. 60 > 50, ona görə 20, 30 və 40 olan bütün sol tərəfi ötürmək olar.',
  },
  {
    title: '70-in solu',
    caption: '60 < 70, ona görə sola. Hər müqayisə bir səviyyə endirir və aşağıda qalanların yarısını atır.',
  },
  {
    title: '3 addımda tapıldı',
    caption: '60 === 60. Yeddi key üçün üç müqayisə: addımların sayı node-ların sayı yox, ağacın hündürlüyüdür.',
  },
  {
    title: 'Olmayan key də eyni qiymətədir',
    caption: '65 60-a qədər eyni yolla gedir, sonra 60-ın sağ uşağı lazımdır, o isə null-dır. Üç addım 65-in ağacda olmadığını sübut edir.',
  },
  {
    title: 'Eyni key-lər, sıralı',
    caption:
      'İndi 10, 20 … 70-i sıra ilə insert et. Hər yeni key əvvəlkilərin hamısından böyükdür, ona görə həmişə sağa gedir. Heç bir node sol uşaq almır.',
  },
  {
    title: 'find(70) hər node-u gəzir',
    caption:
      'Ağac sağa əyilmiş linked list-dir. 70-i tapmaq hər yeddi key ilə müqayisə tələb edir: O(n), array-i taramaqdan heç də yaxşı deyil.',
  },
  {
    title: 'Bütün qiymət hündürlükdədir',
    caption:
      'Balanced halda n key-li ağac təxminən log₂ n səviyyə hündürlüyündədir: milyon üçün 20. Self-balancing ağaclar (red-black, AVL) bunu qorumaq üçün insert zamanı node-ları fırladır.',
  },
]

export const legend = ['indi müqayisə olunur', 'saxlanan node', 'insert olundu / tapıldı', 'enərkən keçildi', 'zəncirdə bir addım']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Binary search tree</Term> key-ləri ən çoxu iki uşağı olan node-larda saxlayır və hər yerdə bir qaydaya
          əməl edir: node-un sol subtree-sindəki hər şey kiçikdir, sağ subtree-sindəki hər şey böyükdür. Insert və find
          hər ikisi root-dan başlayır və hər səviyyədə bir müqayisə edərək sola və ya sağa gedir. Deməli, hər
          əməliyyatın qiyməti ağacın <Term>height</Term>-idir, height isə tamamilə key-lərin gəlmə sırasından asılıdır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Hər səviyyədə bir müqayisə">
            hər addım bütöv bir subtree-ni atır. Balanced ağacda bu, qalan key-lərin yarısıdır, yəni binary search-ün
            sıralı array-də etdiyi eyni yarıya bölmə.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Balanced">
            hər səviyyə növbəti başlamazdan əvvəl doludur. n key təxminən log₂ n səviyyəyə sığır: 7 key 3-ə, milyon
            20-yə.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Degenerate">
            sıralı və ya tərs sıralı input hər key-i eyni tərəfə qoyur. Ağac n səviyyə hündürlüyündə linked list-ə
            çevrilir və hər əməliyyat O(n) olur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'insert, find və delete O(height) qiymətindədir: balanced olanda O(log n), olmayanda O(n).',
            'In-order gəzinti (sol, node, sağ) key-ləri sıralı ardıcıllıqla keçir. Bu, lookup-dan sonra ağacın ikinci super gücüdür.',
            'Bərabər key-lərlə nə olacağına qərar ver: bu nümunə onları sağa göndərir, ona görə find birincidə dayanır.',
            'Red-black və AVL ağacları hər insert-dən sonra rotation ilə balansı bərpa edir, bu da O(log n) height-i zəmanət edir.',
            'JavaScript-də daxili sıralı map yoxdur. Map key sırasını yox, insert sırasını saxlayır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Real data çox vaxt sıralı gəlir">
            Timestamp-lər, auto-increment id-lər və əlifba sırası ilə import-lar hamısı sıra ilə gəlir. Onlarla
            doldurulan adi BST list-dir. Əvvəlcə qarışdır və ya self-balancing ağac istifadə et.
          </Trap>
          <Trap title="Yalnız valideyn və uşağı yoxlamaq kifayət deyil">
            Key valideyninin düzgün tərəfində olmaqla yanaşı, bütün ancestor-larının qoyduğu aralığın içində olmalıdır.
            10-un sol subtree-sindəki 12 5-in sağında düzgün otursa belə ağacı sındırır.
          </Trap>
          <Trap title="[ ilə başlayan sətir">
            <Code>root = null</Code>-dan sonra <Code>[</Code> ilə başlayan sətir ifadəni davam etdirir və{' '}
            <Code>null[…]</Code> kimi oxunur. Nümunədə sıralı key-lərə ayrıca ad verilməsinin səbəbi budur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="In-order gəzinti nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Sol subtree, sonra node, sonra sağ subtree. Hər sol key kiçik, hər sağ key böyük olduğundan, ağacın forması nə olursa olsun, key-lər artan sıra ilə keçilir."
          />
          <Quiz
            question="Eyni yeddi key, üç insert sırası. Hər ağacın hündürlüyü nədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Əvvəl 4, sonra 2 və 6, qalanlar isə üç dolu səviyyəni tamamlayır. Sıralı input 7-lik zəncir qurur. Üçüncü sıra 1, 2, 3-ü 4-ün solunda, 7, 6, 5-i isə sağında zəncir kimi düzür: 4 səviyyə."
          />
          <Quiz
            question="İki yoxlama razılaşırmı?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="12 5-in düzgün sağ uşağıdır, ona görə lokal yoxlama keçir. Amma 12 10-un sol subtree-sindədir, orada isə hər key 10-dan kiçik olmalıdır. Aralıq yoxlaması hi = 10-u aşağı daşıyır və onu rədd edir."
          />
        </div>
      </Section>
    </Article>
  )
}
