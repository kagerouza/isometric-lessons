import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Arrays in memory". Technical terms (array, slot, index, push, pop, unshift, shift,
 * splice, length, capacity, elements kinds, O(1), O(n)…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Slot-lardan ibarət sıra',
    caption:
      'Array-in arxasında bərabər slot-lara bölünmüş bir yaddaş bloku var, 0-dan nömrələnir. i-ci slot başlanğıcdan sabit məsafədədir, ona görə engine birbaşa ona tullana bilir.',
  },
  {
    title: 'push sona yazır',
    caption: 'push mem.length nömrəli slota, yəni ilk boş slota yazır və length bir artır. Başqa heç nə yerindən tərpənmir.',
  },
  {
    title: 'Daha iki push',
    caption: 'c 1-ci slota, d 2-ci slota düşür. Array nə qədər uzun olsa da, hər push bir yazıdır: O(1).',
  },
  {
    title: 'Üç push, sıfır move',
    caption: 'Log bunu təsdiqləyir: üç dəyər daxil oldu, heç bir dəyər sürüşmədi.',
  },
  {
    title: '0-a insert: əvvəlcə yer aç',
    caption:
      '0-cı slot doludur, slot-lar isə sıxıla bilmir. Onu boşaltmaq üçün hər dəyər bir slot sağa keçməlidir, heç nəyin üstünə yazılmasın deyə sondan başlayaraq. d 2-dən 3-ə keçir.',
  },
  {
    title: 'c keçir, sonra b',
    caption: 'c 1-dən 2-yə keçir. Hər sağa addım bir kopyadır, moves da onları sayır.',
  },
  {
    title: 'b keçir: 0-cı slot boşdur',
    caption: 'b 0-dan 1-ə keçir. Bir boşluq açmaq üçün üç dəyər sürüşdü: element sayı qədər move.',
  },
  {
    title: 'a 0-cı slota yazılır',
    caption: 'a yalnız indi yazıla bilər. n dəyərin önünə insert etmək n move-a başa gəlir: O(n). unshift məhz bunu edir.',
  },
  {
    title: 'Bir insert, üç move',
    caption: 'Log moves 3 çap edir və counter-i sıfırlayır.',
  },
  {
    title: '1-dən remove: boşluğu bağla',
    caption:
      'b-ni silmək boşluq qoyur, array-in ortasında isə boşluq olmur. c b-nin slotuna sola kopyalanır, beləcə b yox olur.',
  },
  {
    title: 'd də sola keçir',
    caption: 'Silinəndən sonrakı hər dəyər bir slot sola keçir. b-dən sonra iki dəyər var, iki move.',
  },
  {
    title: 'length-- son slotu atır',
    caption: 'Son slot artıq köhnə kopyadır, ona görə length 3-ə enir. shift və splice-ın gördüyü iş budur: önə yaxın hər şey üçün O(n).',
  },
  {
    title: '1-dən remove: iki move',
    caption: 'Sona yaxın silmək daha ucuzdur: arxasında az dəyər var. pop kimi sonuncunu silmək heç nəyi tərpətmir.',
  },
  {
    title: 'mem[2]: heç bir axtarış yox',
    caption: 'Index ilə oxumaq hesabdır: start + 2 × slot ölçüsü. Length nə olursa olsun, bir tullanış. arr[i]-nin O(1) olmasının səbəbi budur.',
  },
  {
    title: 'Sonda ucuz, önda baha',
    caption:
      'push, pop və arr[i] bir slota toxunur: O(1). unshift, shift və öndəki splice boşluqdan sonrakı hər şeyi sürüşdürür: O(n). Mümkün olanda array-i sondan qur.',
  },
]

export const legend = ['indi yazılan dəyər', 'istifadədəki slot / saxlanan dəyər', 'sürüşdü (move)', 'index ilə oxundu']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Array bir yaddaş parçasında bərabər <Term>slot</Term>-lardan ibarət sıradır. Slot-lar eyni ölçüdə və ardıcıl
          olduğuna görə i-ci slot <Code>start + i × size</Code> ünvanındadır: istənilən index-i oxumaq və ya yazmaq bir
          tullanışdır. Bunun qiyməti odur ki, sıra ortada uzana bilmir. Sondan başqa hər yerə insert və ya remove etmək
          üçün həmin nöqtədən sonrakı hər dəyər bir slot kənara kopyalanmalıdır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="O(1)">
            <Code>arr[i]</Code>, <Code>arr[i] = x</Code>, <Code>push</Code>, <Code>pop</Code>, <Code>length</Code>.
            Onlar sondakı və ya məlum index-dəki bir slota toxunur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="O(n)">
            <Code>unshift</Code>, <Code>shift</Code>, öndəki <Code>splice</Code>, <Code>indexOf</Code>,{' '}
            <Code>includes</Code>. Onlar elementlərin hamısına qədərini sürüşdürür və ya gəzir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Capacity">
            engine <Code>length</Code>-dən sonra bir neçə ehtiyat slot saxlayır, ona görə push-ların çoxu kopya tələb
            etmir. Ehtiyat yer bitəndə daha böyük blok ayırır və hər şeyi ora köçürür, V8-də təxminən 1.5 dəfə böyük.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Index ilə müraciət O(1)-dir: index-dən hesablanan ünvan, axtarış yox.',
            'i mövqeyində insert və ya remove i-dən sonrakı hər elementi tərpədir: O(n − i).',
            'push və pop orta hesabla O(1)-dir; arabir olan böyütmə-kopyalama çoxlu push-a paylanır (amortised).',
            'Önə tez-tez əlavə etməlisən? Push et və sonda bir dəfə reverse et, və ya bunun üçün qurulmuş queue istifadə et (növbəti dərslər).',
            'Sıralanmamış array-də dəyərə görə axtarış (indexOf, includes, find) engine nə etsə də O(n)-dir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="JS array-ləri xam yaddaş deyil">
            V8 kiçik tam ədədləri, double-ları və digər dəyərləri müxtəlif <Term>elements kinds</Term> ilə saxlayır,
            boşluqlu və ya nəhəng aralıqlı array isə dictionary-yə keçə bilər. Slot modeli normal, sıx array-lər üçün
            doğrudur, yazmalı olduğun da məhz belə array-lərdir.
          </Trap>
          <Trap title="Sondan kənara yazmaq boşluq qoyur">
            Üç elementli array-də <Code>a[5] = 6</Code> 3 və 4 index-lərini <Code>undefined</Code> dəyər yox, boşluq
            (hole) edir. <Code>indexOf(undefined)</Code> boşluqları ötürür, <Code>includes(undefined)</Code> isə yox.
          </Trap>
          <Trap title="Loop-da shift kvadratikdir">
            <Code>while (queue.length) queue.shift()</Code> hər çağırışda qalan bütün array-i sürüşdürür: n dəfə n-ə
            qədər move. Stack və queue dərsi bunu head index ilə düzəldir.
          </Trap>
          <Trap title="Nümunə nəyi sadələşdirir">
            <Code>mem</Code> özü də JavaScript array-idir, burada move-lar görünsün deyə yalnız index yazıları və{' '}
            <Code>length</Code> ilə istifadə olunur. Engine eyni kopyalamanı native kodda edir: hər move daha sürətlidir,
            amma yenə hər element üçün bir move.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Dörd sətir nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="5-ci index-ə yazmaq length-i 6 edir, 3 və 4-cü slot-ları isə boşluq qoyur. indexOf boşluqları ötürür, ona görə heç nə tapmır: -1. includes boşluğu undefined sayır, ona görə true deyir."
          />
          <Quiz
            question="Beş dəyər önə insert olunur. Cəmi neçə move olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Hər insert artıq orada olan hər şeyi sürüşdürür: 0 + 1 + 2 + 3 + 4 = 10. n dəyər üçün bu n(n−1)/2-dir, array-i qurmaq O(n²). Beşini push edib bir dəfə reverse etmək 5 yazı və bir O(n) keçiddir."
          />
          <Quiz
            question="a necə görünür və a[3] nədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="length-i 2 etmək z və w-nu kəsir. push length nömrəli slota yazır, o isə indi 2-dir, ona görə v z-in yerinə düşür, 3-cü slot isə artıq yoxdur."
          />
        </div>
      </Section>
    </Article>
  )
}
