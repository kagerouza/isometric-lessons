import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Backtracking". Technical terms (backtracking, path, slot, push, pop, recursion, call stack,
 * dead end, base case, pruning, break, continue…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: '1-dən 4-ə düz, qonşular ardıcıl olmasın',
    caption:
      '1, 2, 3, 4-ün elə bütün sıralarını tap ki, heç bir iki qonşu 1 fərqlənməsin. Backtracking cavabı slot-slot qurur və bir slot doldurula bilməyən kimi geri çəkilir.',
  },
  {
    title: '1-i seç',
    caption: 'Birinci slot-un qonşusu yoxdur, ona görə 1 sığır. Onu path-ə push et və istifadə olunmuş kimi qeyd et: bu, choose hissəsidir.',
  },
  {
    title: 'Explore: 2 rədd olunur, 3 sığır',
    caption:
      'solve() növbəti slot üçün özünü çağırır. 2 1-in yanındadır və ondan 1 fərqlənir, ona görə fits() onu araşdırmadan rədd edir. 3 isə uyğundur.',
  },
  {
    title: '1, 3-dən sonra dead end',
    caption:
      'Yalnız 2 və 4 qalıb və hər ikisi 3-dən 1 fərqlənir. Heç bir ədəd sığmır, ona görə moved false qalır, bu çağırış dead end sayır və qayıdır.',
  },
  {
    title: 'Undo: 3 geri qayıdır',
    caption:
      'Çağıran funksiyada pop() və delete() 3-ü tam əvvəlki kimi geri qoyur. Bir path array-inin axtarışın hər budağına xidmət etməsini mümkün edən undo-dur.',
  },
  {
    title: 'Növbəti seçimi yoxla: 4',
    caption: 'Çağıranın loop-u növbəti namizədə keçir. 4 1-dən 3 fərqlənir, ona görə sığır.',
  },
  {
    title: '1, 4, 2 və daha bir dead end',
    caption: '2 4-ün yanına sığır. Qalan yeganə ədəd 3-dür, 3 isə 2-nin yanındadır. İkinci dead end.',
  },
  {
    title: '1 ilə heç nə başlamır',
    caption:
      '1-in altındakı bütün budaqlar öldü, ona görə çağırışlar açılır və boş path-ə qədər undo edir. Ən üst loop 2-yə keçir.',
  },
  {
    title: '2-ni, sonra 4-ü seç',
    caption: '2-dən sonra həm 1, həm 3 rədd olunur. 4 sığır. Tez rədd etmək bütün sürətin mənbəyidir: 2, 1 və 2, 3-ə heç bir çağırış xərclənmir.',
  },
  {
    title: '2, 4, 1',
    caption: '1 4-dən 3 fərqlənir. Sığır.',
  },
  {
    title: '2413 tapıldı',
    caption:
      '3 1-dən 2 fərqlənir və path doludur. Base case onu çap edib qayıdır. Axtarış dayanmır: undo et və axtarmağa davam et.',
  },
  {
    title: '3142 tapıldı',
    caption: '3-dən başlayaraq eyni addımlar güzgü əksini tapır: 3, 1, 4, 2. Daha dörd cəhd, yolda heç bir dead end yoxdur.',
  },
  {
    title: '4 ilə başlayanda: iki dead end',
    caption: '4, 1, 3 ilişir, çünki yalnız 2 qalıb. 4, 2 isə dərhal ilişir: 1 də, 3 də 2-nin yanındadır.',
  },
  {
    title: '24 sıra əvəzinə 16 cəhd',
    caption:
      'Bütün 4! = 24 sıranı yoxlamaq hər birini tam qurmaq olardı. Qaydanı pozan ədədi dərhal rədd etmək işi 16 yerləşdirməyə endirdi və n böyüdükcə fərq sürətlə artır.',
  },
  {
    title: 'Choose, explore, undo',
    caption:
      'Hər backtracking axtarışı bu loop-dur: yoxlamadan keçən hər namizəd üçün onu seç, recursion et, sonra geri al. Yoxlama ağacın nə qədərinə heç baş çəkmədiyini müəyyən edir.',
  },
]

export const legend = ['indicə seçilib', 'path-də / istifadə olunmayıb', 'həll', 'dead end', 'rədd olunub']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Backtracking</Term> qismən cavabların ağacını onu heç qurmadan axtarır. Bir <Code>path</Code> var: hər
          recursive çağırış ona bir seçim əlavə edir, ardınca gələ biləcək hər şeyi araşdırır, sonra seçimi geri
          götürür. Ağacda aşağı enmək <Code>push</Code>, yuxarı qayıtmaq <Code>pop</Code>-dur, hər push-dan əvvəlki
          yoxlama isə heç vaxt cavaba aparmayacaq bütöv budaqları kəsir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Choose">
            qismən cavaba bir namizəd əlavə et və onun götürüldüyünü qeyd et (<Code>path.push</Code>,{' '}
            <Code>used.add</Code>).
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Explore">
            növbəti slot-u doldurmaq üçün recursion et. Path tamamlananda onu bildir; hər loop-un harada qaldığını call
            stack yadda saxlayır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Undo">
            choose-un etdiyini dəqiq geri al (<Code>path.pop</Code>, <Code>used.delete</Code>) ki, növbəti namizəd
            eyni vəziyyətdən başlasın. Dead end heç bir namizədin yoxlamadan keçmədiyi çağırışdır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər undo öz choose-unu dəqiq əks etdirməlidir. Recursive çağırışdan əvvəl dəyişən hər şey ondan sonra bərpa olunur.',
            'Mümkün qədər tez yoxla: namizədi recursion-dan əvvəl rədd etmək onun bütöv alt ağacını silir.',
            'Ən pis hal yenə eksponensialdır (n! sıra, 2ⁿ alt çoxluq); pruning bunun nə qədərinə baş çəkdiyini dəyişir, həddi yox.',
            'Recursion dərinliyi path uzunluğuna bərabərdir, ona görə ağac nəhəng olsa da call stack kiçik qalır.',
            'Həlli saxlayanda kopyasını saxla ([...path]); path-in özü dəyişməyə davam edir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Kopyanı yox, path-i push etmək">
            <Code>results.push(path)</Code> yeganə paylaşılan array-ə reference saxlayır. Hər undo onu boşaldır, ona
            görə sonda saxlanan hər “həll” eyni boş array olur. <Code>[...path]</Code> push et.
          </Trap>
          <Trap title="Yarımçıq undo həlləri gizlədir">
            <Code>used.delete(n)</Code>-i unutsan, geri çəkiləndən sonra ədədlər götürülmüş kimi qalır. Axtarış xətasız
            işləyir; sadəcə hamısını yox, bir cavab tapır.
          </Trap>
          <Trap title="Əvvəl sırala, sonra break et">
            Namizədlər sıralıdırsa, çox böyük olan ilk namizəd sonrakıların hamısının da çox böyük olduğunu göstərir,
            ona görə <Code>continue</Code> yox, <Code>break</Code> edə bilərsən. Bu, yalnız sıra zəmanətli olanda işləyir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Undo used.delete(n)-i unudur. Nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="İlk eniş 1, 2, 3-ü yerləşdirir və 123 çap edir. Geri qayıdanda ədədlər path-dən pop olunur, amma used-də qalır, ona görə sonrakı hər namizəd ötürülür və başqa heç bir sıra qurulmur."
          />
          <Quiz
            question="Kod 1..3-dən hər cütü toplayır. results-da nə qalır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Üç cütün hamısı tapıldı, amma results eyni path array-ini üç dəfə saxlayır. Sonda hər push geri alınıb, ona görə üç entry-nin hamısı indi boş olan bir array-i göstərir. Əvəzində [...path] saxla."
          />
          <Quiz
            question="Cəmi 5 olan alt çoxluqları break-siz və break ilə tap. Hər biri neçə çağırış edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Hər ikisi 1+4 və 2+3-ü tapır. Yoxlama olmadan axtarış artıq həddi aşan cəmləri, məsələn 1+2+3-ü, uzatmağa davam edir. nums sıralı olduğu üçün break bir ədədi və ondan böyük hamısını birdən atır: 15 yox, 9 çağırış."
          />
        </div>
      </Section>
    </Article>
  )
}
