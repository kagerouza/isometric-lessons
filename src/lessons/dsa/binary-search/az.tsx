import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Binary search". Technical terms (binary search, lo, hi, mid, index, target, range,
 * O(log n)…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'On elementli sıralı array',
    caption: 'Binary search yalnız sıralı data üzərində işləyir. Burada dəyərlər 2-dən 91-ə qədər artır, ona görə istənilən dəyər target-in hansı tərəfdə olmalı olduğunu deyir.',
  },
  {
    title: 'lo və hi hər şeyi əhatə edir',
    caption: 'lo 23-ü saxlaya biləcək ilk index-dir, hi isə sonuncu. Hər iki uc sayılır: hi length deyil, length − 1-dir. Target varsa, lo..hi arasında bir yerdədir.',
  },
  {
    title: 'Ortaya bax',
    caption: 'mid aralığın ortasıdır, aşağı yuvarlaqlaşdırılır: (0 + 9) / 2 → 4. nums[4] 16-dır. Bir müqayisə və o, hansı yarının qalacağını həll edir.',
  },
  {
    title: '16 < 23: sol yarını at',
    caption: '4-cü index və ondan aşağıdakı hər şey 16 və ya kiçikdir, ona görə 23 orada ola bilməz. lo mid + 1 = 5-ə tullanır. Bir addımda beş element getdi.',
  },
  {
    title: 'Yenə orta: 56',
    caption: '(5 + 9) / 2 → 7. nums[7] 56-dır.',
  },
  {
    title: '56 > 23: sağ yarını at',
    caption: '7-ci index-dən yuxarı hər şey 56 və ya böyükdür. hi mid − 1 = 6 olur. Aralıq iki elementə düşdü.',
  },
  {
    title: 'Orta: 23',
    caption: '(5 + 6) / 2 → 5. nums[5] 23-dür, yəni target.',
  },
  {
    title: '3 addımda tapıldı',
    caption: 'On element üçün üç müqayisə. Hər biri aralığı yarıya bölür: 10, sonra 5, sonra 2. Xətti axtarışa altı lazım olardı.',
  },
  {
    title: 'İndi 60-ı axtar',
    caption: 'search(60) yenidən başlayır. 16 < 60 və 56 < 60, ona görə ilk iki addımın ikisi də lo-nu tərpədir: əvvəlcə 5-ə, sonra 8-ə.',
  },
  {
    title: '72 > 60: hi 7-yə düşür',
    caption: 'mid 8-dir və nums[8] = 72 çox böyükdür. hi 7 olur, bu isə artıq lo-dan kiçikdir.',
  },
  {
    title: 'lo hi-ni keçdi: yoxdur',
    caption: 'lo <= hi false-dur, yəni aralıq boşdur və 60 yoxdur. lo 8-də dayandı: nums-un sıralı qalması üçün 60-ın daxil edilməli olduğu index.',
  },
  {
    title: 'Niyə O(log n)-dir',
    caption: 'Hər addım aralığı yarıya bölür, ona görə n element təxminən log₂ n addım aparır: milyon üçün 20, milyard üçün 30. Bütün çətinlik lo, hi və loop şərtini düz qurmaqdadır.',
  },
]

export const legend = ['mid: indi müqayisə olunur', 'hələ aralıqdadır (lo..hi)', 'atılıb', 'tapıldı']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Binary search bir vədi saxlayır: <em>target array-dədirsə, lo ilə hi arasındadır</em>. Hər addım ortadakı
          elementi müqayisə edir və target-i saxlaya bilməyən yarını ona baxmadan atır. Aralıq n-dən n/2-yə, n/4-ə
          kiçilir, ona görə təxminən log₂ n addımdan sonra ya tapılır, ya da aralıq boşalır. Bütün klassik bug-lar bu
          vədi pozmaqdan gəlir: real namizədi kənarda qoyan aralıq və ya bir addım tez dayanan loop.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Aralıq">
            burada <Code>lo</Code> və <Code>hi</Code> hər ikisi daxildir: <Code>hi = nums.length - 1</Code>, loop{' '}
            <Code>{'lo <= hi'}</Code> olduqca işləyir və aralıq yalnız lo hi-ni keçəndə boş olur.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Orta">
            <Code>Math.floor((lo + hi) / 2)</Code>. Müqayisədən sonra onu keç: <Code>lo = mid + 1</Code> və ya{' '}
            <Code>hi = mid - 1</Code>, beləliklə aralıq həmişə kiçilir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="lo harada dayanır">
            target yoxdursa, lo onun daxil ediləcəyi index-də bitir. Bu, eyni loop-u “x-dən böyük və ya bərabər ilk
            element” suallarına yararlı edir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Binary search O(log n)-dir: milyon element üçün 20 addım, milyard üçün 30.',
            'Sıralı data tələb edir. Əvvəlcə sıralamaq O(n log n)-dir, ona görə eyni array-də dəfələrlə axtaranda özünü doğruldur.',
            'Bir qayda seç və ona əməl et: daxil olan hi və lo <= hi, ya da daxil olmayan hi (hi = length), lo < hi və hi = mid.',
            'Hər budaq aralığı kiçiltməlidir. lo = mid (mid + 1 əvəzinə) iki elementli aralıqda sonsuz dövr edə bilər.',
            'Array.prototype.indexOf və includes xətti tarayır. JavaScript-də built-in binary search yoxdur; onu yaz və ya sıralı array və kiçik helper saxla.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Daxil olan hi ilə lo < hi">
            İki qaydanı qarışdırmaq son namizədi buraxır: lo ilə hi target-in üstündə görüşəndə loop artıq dayanıb.
            1-ci quiz bunun array-in hər iki ucunu necə buraxdığını göstərir.
          </Trap>
          <Trap title="Sıralanmamış data-da axtarış səssizcə uğursuz olur">
            Binary search input-unu yoxlamır. Sıralanmamış data-da elə oradaca olan dəyərlər üçün heç bir xəta olmadan
            -1 qaytarır.
          </Trap>
          <Trap title="Dublikatlar: hansını tapdın?">
            Təkrarlanan dəyərlərdə adi loop mid hansı nüsxəyə düşsə, onu qaytarır. Birincini almaq üçün uyğunluqdan
            sonra sola getməyə davam et (<Code>hi = mid - 1</Code>) və son uyğunluğu yadda saxla.
          </Trap>
          <Trap title="String kimi sıralanmış ədədlər">
            <Code>[10, 9, 1].sort()</Code> <Code>[1, 10, 9]</Code> verir: default sort string-ləri müqayisə edir. Həmin
            array üzərində binary search ədədləri müqayisə edir və azır. <Code>(a, b) =&gt; a - b</Code> ilə sırala.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Loop lo < hi deyir. Üç axtarış nə qaytarır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="search(3) ilk addımda mid 1-ə düşür. search(7) lo = hi = 3-ə, search(1) isə lo = hi = 0-a qədər daralır, amma orada lo < hi false-dur, ona görə son namizəd heç vaxt müqayisə olunmur. lo <= hi ilə hər ikisi tapılardı."
          />
          <Quiz
            question="Milyon elementin hamısından böyük dəyəri istisna etmək üçün neçə addım lazımdır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Hər addım aralığı yarıya bölür, 2²⁰ isə milyondan bir az çoxdur, ona görə 20 addımdan sonra aralıq boşdur. Xətti axtarış 1 000 000 elementin hamısını müqayisə edərdi."
          />
          <Quiz
            question="Array sıralanmayıb. Üç axtarış nə qaytarır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="7 təsadüfən ilk mid-dədir. 9 üçün 7 < 9 axtarışı sağa, 9-un olduğu 0-cı index-dən uzağa göndərir. 5 üçün 7 > 5 onu sola, 4-cü index-dən uzağa göndərir. Xəta yoxdur, sadəcə yanlış cavablar."
          />
        </div>
      </Section>
    </Article>
  )
}
