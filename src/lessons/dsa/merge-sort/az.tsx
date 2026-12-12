import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Merge sort". Technical terms (merge sort, merge, run, stable, base case, recursion,
 * TimSort, O(n log n)…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Səkkiz dəyər, bir array',
    caption:
      'mergeSort səkkiz ədədlik sıralanmamış array alır. Hər blokun hündürlüyü onun dəyəridir. İki 2 2a və 2b kimi işarələnib ki, hansının hansı olduğunu izləyə biləsən.',
  },
  {
    title: 'Bir elementlik run-lara qədər böl',
    caption:
      'mergeSort array-i yarıya bölür, sonra hər yarını da, ta ki hər hissədə bir element qalana qədər. Tək element artıq sıralıdır, ona görə base case onu dəyişmədən qaytarır. Hələ müqayisə yoxdur.',
  },
  {
    title: '5 və 2-ni merge et',
    caption: 'merge() iki sıralı run-ın başlarını müqayisə edir və kiçiyini götürür. Bir müqayisə: əvvəl 2, sonra 5.',
  },
  {
    title: '4 və 7-ni merge et',
    caption: 'Artıq sıradadırlar. merge() bunu bilmək üçün yenə bir müqayisə edir.',
  },
  {
    title: 'İki elementlik iki run-ı merge et',
    caption:
      '2 ilə 4, sonra 5 ilə 4, sonra 5 ilə 7: üç müqayisə. Run-lardan biri bitəndə digərinin qalanı müqayisəsiz köçürülür.',
  },
  {
    title: 'Sağ yarı: 1 və 3',
    caption: 'Recursion sağ yarıya başlamazdan əvvəl bütün sol yarını bitirir. İndi 1 və 3 bir müqayisə ilə merge olunur.',
  },
  {
    title: 'Sonra 2 və 6',
    caption: 'Yenə artıq sırada olan cüt, yenə tək müqayisə.',
  },
  {
    title: 'Sağ yarı sıralandı',
    caption: '1,3 və 2,6 üç müqayisə ilə 1,2,3,6-ya merge olunur. Dörd elementlik iki sıralı run qalıb.',
  },
  {
    title: 'Bərabərlik: sol birinci gedir',
    caption:
      'Son merge-də 2a 2b ilə qarşılaşır. Bərabər dəyərlər üçün left[i] <= right[j] true-dur, ona görə sol run-dakı 2a birinci götürülür. Merge sort-u stable edən məhz bu <= işarəsidir.',
  },
  {
    title: 'Son merge',
    caption:
      'Bu dəfə yeddi müqayisə: run-lar bir-birinə qarışır, ona görə demək olar hər element bir müqayisə tələb edir. 7 sonda köçürülür. 2a hələ də input-dakı kimi 2b-dən əvvəldir.',
  },
  {
    title: 'Sıralandı, 17 müqayisə ilə',
    caption: 'mergeSort yeni sıralı array qaytarır; input heç dəyişmədi. Sayğac 17 göstərir.',
  },
  {
    title: 'Niyə n log n',
    caption:
      '8-i yarıya bölmək log₂ 8 = 3 səviyyə merge verir, hər səviyyə isə n = 8-dən az element müqayisə edir: ən çoxu 3 × 8 = 24. Bu həd istənilən input üçün keçərlidir, sıralı olsun ya yox.',
  },
]

export const legend = ['bərabərlik', 'sıralı run', 'indicə merge olundu / hazırdır']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Merge sort</Term> heç vaxt böyük bir şeyi sıralamır. Array-i hər hissədə bir element qalana qədər
          bölür, tək element isə tərifinə görə sıralıdır. Sonra yalnız bir iş görür: artıq sıralı olan iki run-ı{' '}
          <Term>merge</Term> edir. Merge asandır, çünki qalan ən kiçik element həmişə iki run-dan birinin başındadır və
          bir müqayisə onu seçir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Run">
            artıq sırada olan elementlər ardıcıllığı. Tək elementlər bir elementlik run-lardır; hər merge iki run-ı iki
            dəfə uzun bir run-a çevirir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Merge">
            iki başı müqayisə et, kiçiyini götür, təkrarla. Run-lardan biri bitəndə digərinin qalanını müqayisəsiz
            köçür. k elementin merge-i ən çoxu k − 1 müqayisə aparır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Stable">
            bərabər elementlər input-dakı sıralarını saxlayır. Bu bir simvoldan gəlir: <Code>{'<='}</Code> bərabərlikdə
            sol elementi götürür.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Ən yaxşı, orta və ən pis halda O(n log n) müqayisə: log₂ n səviyyə, hər səviyyədə n-dən az müqayisə.',
            'O(n) əlavə yaddaş: hər merge yeni array-ə yazır.',
            'Bərabərliklər sol run-a getdikcə stable-dır.',
            'Artıq sıralı input onu çox sürətləndirmir, tərs sıralı input isə yavaşlatmır.',
            'Input-u əvvəldən sona oxuyur, ona görə linked list-lərdə və yaddaşa sığmayan fayllarda da işləyir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="<= yerinə < stabilliyi pozur">
            <Code>{'<'}</Code> ilə bərabərlikdə əvvəl sağ element götürülür və bərabər key-lər yer dəyişir. Nəticə yenə
            sıralıdır, ona görə adi ədədlərlə testlər bunu heç vaxt görmür.
          </Trap>
          <Trap title="Merge loop-unda shift()">
            <Code>left.shift()</Code> oxunaqlı görünür, amma hər dəfə qalan bütün elementləri sürüşdürür və merge-i
            O(n²) edə bilər. Nümunədəki kimi run-ları index-lərlə gəz.
          </Trap>
          <Trap title="Müqayisə sayı bütün qiymət deyil">
            Nümunə hər səviyyədə array-ləri slice edir və köçürür də. Bu, müqayisələrin üstünə O(n log n) köçürmədir,
            real implementasiyalar isə bunun qarşısını almaq üçün bir buffer-dən təkrar istifadə edir.
          </Trap>
          <Trap title="Array.prototype.sort qohumdur">
            V8-in <Code>sort</Code>-u TimSort-dur: artıq sırada olan run-ları tapır və onları merge edir, yəni sıralı
            input-dan faydalanan merge sort-dur. Array.prototype.sort dərsinə bax.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Bu merge age üzrə < istifadə edir. Adlar hansı sıra ilə çıxır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Age üzrə sıralanıb, amma hər bərabərlik sağ run-a getdi: Di input-da Bob-dan sonra idi, output-da isə ondan əvvəldir, Cy də Ann-ı qabaqladı. <= ilə nəticə Bob Di Ann Cy olardı."
          />
          <Quiz
            question="Sıralı input üçün neçə müqayisə, tərs sıralı input üçün neçə?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Bir run-ın bütün elementləri digər run-ın başından kiçik olanda merge həmin run bitənə qədər müqayisə edir, sonra qalanı köçürür. Sıralı input sol run-ı, tərs sıralı sağ run-ı boşaldır, yarılar isə eyni ölçüdədir: hər iki halda 4 × 1 + 2 × 2 + 1 × 4 = 12."
          />
          <Quiz
            question="Bu merge nəyi müqayisə ilə götürür, nəyi köçürür?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="2 ilə 3 müqayisəsi 2-ni götürür, sonra 9 3, 4 və 5 ilə müqayisə olunur və hər dəfə uduzur. Sağ run indi boşdur, ona görə 9 müqayisəsiz köçürülür. Cəmi dörd müqayisə."
          />
        </div>
      </Section>
    </Article>
  )
}
