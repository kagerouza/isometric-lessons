import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "What a transaction guarantees". Technical terms (transaction, session, commit, rollback,
 * statement, constraint, savepoint, pool, connection…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İki cədvəl, bir qayda',
    caption:
      'Sifariş üçün orders-də bir row və stock-da bir əşya az lazımdır. stock-da CHECK constraint var: qty heç vaxt 0-dan aşağı düşə bilməz. 1 əşya qalıb.',
  },
  {
    title: 'BEGIN olmadan hər statement commit olunur',
    caption:
      'Transaction blokundan kənarda hər statement öz transaction-ıdır və uğurlu olduğu anda commit olunur. Sifariş row-u indi daimidir və hamıya görünür.',
  },
  {
    title: 'İkinci statement uğursuz olur',
    caption:
      '1 əşyalıq stock-dan 2 götürmək qty-ni −1 edərdi, ona görə CHECK constraint UPDATE-i rədd edir. Yalnız həmin statement geri qaytarılır.',
  },
  {
    title: 'Yarım sifariş',
    caption:
      'Bazada indi stock-u heç vaxt götürülməmiş sifariş var. Bazanın qaydaları pozulmayıb; sənin qaydaların pozulub, növbəti oxuyan da bunu görür.',
  },
  {
    title: 'BEGIN içində dəyişikliklər gözləyir',
    caption:
      'Təmizlikdən sonra a eyni iki addımı BEGIN içində işlədir. Insert uğurludur, amma yalnız a-nın transaction-ı içində: pending-dir, digər session-ların heç birinə görünmür.',
  },
  {
    title: 'Xəta transaction-ı abort edir',
    caption:
      'UPDATE yenə CHECK-də uğursuz olur. Postgres-də transaction bloku içindəki xəta yalnız statement-i yox, bütün transaction-ı uğursuz kimi işarələyir.',
  },
  {
    title: 'Başqa heç nə işləmir',
    caption:
      'Hətta select 1 də rədd edilir: transaction blokunun sonuna qədər əmrlər nəzərə alınmır. a-nın indi edə biləcəyi yeganə şey onu bitirməkdir.',
  },
  {
    title: 'ROLLBACK: heç biri olmadı',
    caption:
      'ROLLBACK transaction-ın etdiyi hər dəyişikliyi atır, işləmiş insert də daxil olmaqla. Sifariş yoxdur, stock hələ 1-dir: ya hamısı, ya heç biri.',
  },
  {
    title: 'Uğurlu transaction',
    caption:
      'İndi 1 əşyalıq sifariş. Hər iki statement a-nın transaction-ı içində uğurludur. Cədvəl hələ 0 sifariş və stock-da 1 göstərir: dəyişikliklər pending-dir.',
  },
  {
    title: 'b son commit olunmuş vəziyyəti görür',
    caption:
      'Session b a-nın transaction-ı açıq ikən oxuyur. O, 0 sifariş və stock-da 1 görür. Postgres heç vaxt bir session-a başqasının commit olunmamış dəyişikliklərini göstərmir: dirty read yoxdur.',
  },
  {
    title: 'COMMIT ikisini birdən dərc edir',
    caption:
      'COMMIT hər iki dəyişikliyi birlikdə, bir anda görünən edir. Heç bir session sifarişi stock dəyişikliyi olmadan və ya əksinə görə bilməz.',
  },
  {
    title: 'b yenidən oxuyur',
    caption:
      'b-nin növbəti statement-i commit olunmuş nəticəni görür: 1 sifariş, stock-da 0. Birlikdə uğurlu və ya uğursuz olmalı hər statement-i bir transaction-da birləşdir.',
  },
]

export const legend = [
  'yoldakı statement / yazılan data',
  'transaction-da pending, b-nin oxuduğu',
  'commit olunub',
  'xəta, abort, uyğunsuzluq',
  'boşda / atılıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Transaction</Term> statement-ləri qruplaşdırır ki, onlar ya birlikdə qüvvəyə minsin, ya heç biri.{' '}
          <Code>BEGIN</Code> və <Code>COMMIT</Code> arasında dəyişikliklər pending-dir: onları edən session görür,
          başqa heç kim görmür. <Code>COMMIT</Code> hamısını bir anda dərc edir; <Code>ROLLBACK</Code> və ya commit-dən
          əvvəlki istənilən uğursuzluq hamısını atır. <Code>BEGIN</Code> olmadan hər statement öz transaction-ıdır və
          uğurlu olan kimi commit olunur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Atomic">
            ya hamısı, ya heç biri. Crash, xəta və ya ROLLBACK yarımçıq iş qoymur.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Isolated">
            digər session-lar yalnız commit olunmuş datanı görür. Postgres-də heç bir isolation level-də dirty read yoxdur.
            Isolation level-ləri dərsi daha nəyi görüb-görmədiklərini izah edir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Aborted">
            Postgres-də transaction bloku içindəki xəta bütün transaction-ı zəhərləyir: onu bitirənə qədər sonrakı hər
            statement rədd edilir, COMMIT isə ROLLBACK-ə çevrilir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Birlikdə uğurlu və ya uğursuz olmalı hər statement-i bir BEGIN … COMMIT içinə qoy.',
            'Bütün transaction-ı bir connection-da işlət: pool ilə client götür və onu COMMIT və ya ROLLBACK-dən sonra burax.',
            'Transaction içində xətadan sonra rollback et. Gözlənilən bir uğursuzluqdan qurtulmaq üçün həmin statement-i SAVEPOINT ilə əhatə et.',
            'COMMIT-in nə cavab verdiyini yoxla. Abort olunmuş transaction-da o, throw etmədən ROLLBACK cavabı verir.',
            'Transaction-ları qısa saxla: BEGIN və COMMIT arasında istifadəçi input-u, HTTP çağırışları və uzun hesablamalar olmasın.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="pool.query('begin') transaction deyil">
            Hər <Code>pool.query</Code> fərqli connection-da işləyə bilər, ona görə BEGIN, iş və COMMIT üç session-a düşə
            bilər. <Code>const c = await pool.connect()</Code> işlət və hamısını <Code>c</Code> üzərində işlət.
          </Trap>
          <Trap title="Udulmuş xəta yenə abort edir">
            Xətanı JavaScript-də tutmaq server-dəki transaction-ın abort vəziyyətini ləğv etmir. Növbəti query “current
            transaction is aborted” ilə uğursuz olur, COMMIT isə səssizcə rollback edir.
          </Trap>
          <Trap title="Idle in transaction">
            Açıq qalmış transaction lock-larını saxlayır və VACUUM-un arxasınca təmizlik etməsinə mane olur. Onu həmişə{' '}
            <Code>finally</Code>-də bitir və təhlükəsizlik toru kimi <Code>idle_in_transaction_session_timeout</Code>{' '}
            təyin et.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə PostgreSQL 18-də node-postgres ilə işləyir. run() throw etmək əvəzinə xətanı log edir, ona görə hər
            uğursuzluğu və ondan sonra nə baş verdiyini görə bilirsən.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiqləyərdinmi? COMMIT nə cavab verir və sifariş saxlanılırmı?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Uğursuz UPDATE server-dəki transaction-ı abort etdi; onu JavaScript-də tutmaq orada heç nəyi dəyişmir. Abort olunmuş transaction-da COMMIT rollback edir və throw etmədən ROLLBACK cavabı verir, ona görə PR-ın saxlamaq istədiyi sifariş itir. Təsdiqləmə: UPDATE-i savepoint ilə əhatə et və ya r.command-ı yoxla."
          />
          <Quiz
            filename="predict.js"
            question="Eyni uğursuzluq, amma UPDATE savepoint-dən sonra işləyir. Nə commit olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="ROLLBACK TO SAVEPOINT yalnız savepoint-dən sonra baş verəni geri qaytarır və abort vəziyyətini təmizləyir. Ondan əvvəlki insert qalır, COMMIT isə həqiqətən commit edir: bir sifariş, stock toxunulmaz."
          />
          <Quiz
            filename="predict.sql"
            question="Transaction içində session öz pending insert-ini sayır. İki count nə yazır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Transaction öz dəyişikliklərini həmişə görür, commit olunsun ya yox, ona görə birinci count 1-dir. Digər session-lar 0 görərdi. ROLLBACK-dən sonra insert heç vaxt olmayıb, count isə hamı üçün 0-dır."
          />
        </div>
      </Section>
    </Article>
  )
}
