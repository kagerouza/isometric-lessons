import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "MVCC and VACUUM". Technical terms (tuple, row, page, slot, snapshot, transaction, commit,
 * rollback, xmin, xmax, VACUUM, autovacuum, index…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir row, bir versiya',
    caption:
      'i transaction-ı n = 1 insert edir və commit edir. Row page 0-ın slot 1-inə xmin = i (onu yaradan transaction) və xmax = 0 ilə düşür: onu heç kim silməyib.',
  },
  {
    title: 'UPDATE yeni versiya yazır',
    caption:
      'a transaction açır və n = 2 edir. Postgres slot 1-i dəyişmir. O, slot 1-ə xmax = a möhürü vurur və slot 2-yə xmin = a ilə tam yeni versiya yazır.',
  },
  {
    title: 'a öz yazısını görür',
    caption:
      'Transaction həmişə öz dəyişikliklərini görür: a üçün slot 2-ni özü yaradıb, slot 1-i özü silib. a n = 2 oxuyur.',
  },
  {
    title: 'b hələ köhnəni görür',
    caption:
      'b-nin snapshot-ı a-nın hələ işlədiyini deyir. Ona görə slot 2-nin xmin = a-sı "hələ yox", slot 1-in xmax = a-sı isə "hələ silinməyib" deməkdir. b gözləmədən n = 1 oxuyur.',
  },
  {
    title: 'Hər iki versiya page-dədir',
    caption:
      'pageinspect page 0-ı birbaşa oxuyur: iki tuple, bir row. Oxuyanlar yazanları, yazanlar da oxuyanları heç vaxt bloklamır, çünki hər biri snapshot-ının icazə verdiyi versiyanı seçir.',
  },
  {
    title: 'a commit edir',
    caption:
      'COMMIT page-ə heç nə yazmır. O, sadəcə a-nı commit olunmuş kimi qeyd edir. Bundan sonra slot 2 görünən versiyadır, slot 1 isə ölüdür.',
  },
  {
    title: 'b n = 2 görür',
    caption:
      'b-nin növbəti statement-i a-nın artıq commit etdiyi yeni snapshot götürür və slot 2-ni oxuyur. Slot 1 hələ page-dədir: hər scan-ın üstündən keçməli olduğu dead tuple.',
  },
  {
    title: 'VACUUM dead tuple-ı azad edir',
    caption:
      'VACUUM heç bir snapshot-ın slot 1-i hələ görə bilmədiyini yoxlayır, onun index qeydini silir və slot-u boş kimi işarələyir. Cədvəl faylı kiçilmir; yer təkrar istifadəyə hazır olur.',
  },
  {
    title: 'Yer təkrar istifadə olunur',
    caption:
      'c transaction-ı n = 3 insert edir və Postgres onu boşalmış slot 1-ə qoyur. VACUUM olmasaydı, page heç kimin görə bilmədiyi versiyalarla böyüməyə davam edərdi.',
  },
  {
    title: 'MVCC-nin qiyməti',
    caption:
      'Hər UPDATE bir delete və bir insert-dir. Çox update dead tuple-lar qoyur; autovacuum onları təmizləyir, əgər uzun açıq transaction köhnə snapshot-ı yaşatmırsa.',
  },
]

export const legend = [
  'statement / hələ commit olunmamış versiya',
  'açıq transaction silib, başqaları hələ görür',
  'commit olunub, görünür',
  'ölü və ya boşda',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Postgres row-u heç vaxt yerində dəyişmir. Row hər versiya üçün bir <Term>tuple</Term> zənciridir və hər biri{' '}
          <Code>xmin</Code> (onu yaradan transaction) və <Code>xmax</Code> (onu silən transaction, və ya 0) ilə
          möhürlənir. UPDATE köhnə tuple-ın xmax-ını möhürləyir və yeni tuple yazır; DELETE yalnız xmax-ı möhürləyir. Hər
          statement <Term>snapshot</Term> ilə oxuyur: başlayanda hansı transaction-ların commit olunduğunun siyahısı.
          Tuple o zaman görünür ki, xmin-i snapshot-dan əvvəl commit olub, xmax-ı isə yox. Bu <Term>MVCC</Term>-dir,
          multi-version concurrency control.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Oxuyanlar gözləmir">
            SELECT heç vaxt yazanı, yazan da heç vaxt SELECT-i bloklamır: hər oxuyan snapshot-ının icazə verdiyi versiyanı
            seçir. Yalnız eyni row-un iki yazanı bir-birini gözləyir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="COMMIT və ROLLBACK ucuzdur">
            onlar tuple-lara yox, transaction üçün bir status bit-i yazır. Rollback olunmuş delete tuple-da xmax qoyur;
            oxuyanlar onu görməzdən gəlir, çünki həmin transaction abort olub.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Dead tuple-lar yığılır">
            köhnə versiyalar <Code>VACUUM</Code> heç bir snapshot-ın onları görə bilmədiyini sübut edib slot-larını
            təkrar istifadə üçün azad edənə qədər page-də qalır. Autovacuum bunu arxa planda edir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'UPDATE bir delete və bir insert-dir: bir sütun dəyişsə belə, yeni tuple və yeni index qeydləri tələb edir.',
            'xmax-dakı transaction commit edəndə və heç bir işləyən snapshot həmin commit-dən köhnə olmayanda tuple ölür.',
            'VACUUM cədvəlin içində yeri təkrar istifadə üçün azad edir; faylı kiçiltmir. VACUUM FULL cədvəli yenidən yazır və bu müddətdə onu kilidləyir.',
            'VACUUM-un nəyi silə biləcəyini ən köhnə işləyən snapshot həll edir. Bir uzun açıq transaction bütün yeni dead tuple-ları yaşadır.',
            'pg_stat_user_tables-də n_dead_tup-a və pg_stat_activity-də idle in transaction session-lara bax.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Idle in transaction">
            BEGIN işlədib sonra şəbəkəni, istifadəçini və ya çökmüş worker-i gözləyən connection snapshot-ını açıq saxlayır.{' '}
            <Code>idle_in_transaction_session_timeout</Code> təyin et ki, Postgres belə session-ları bağlasın.
          </Trap>
          <Trap title="Bütün gün sayğac row-unu update etmək">
            Dəqiqədə minlərlə dəfə update olunan row vacuum-lar arasında minlərlə dead tuple qoyur. Həmin row-un oxunması
            yavaşlayır, cədvəl və index-ləri isə şişir.
          </Trap>
          <Trap title="HOT update-lər">
            Heç bir index-li sütun dəyişmirsə və page-də yer varsa, Postgres heap-only tuple yaradır və yeni index
            qeydlərini keçir. Nümunə <Code>n</Code>-i index-ləyir ki, update adi olsun və VACUUM slot-u birbaşa azad
            etsin.
          </Trap>
          <Trap title="Console nə göstərir">
            Transaction id-ləri hər işə salmada dəyişir, ona görə nümunə onları adla çap edir. Page-i{' '}
            <Code>pageinspect</Code> extension-u ilə oxuyur, o PostgreSQL ilə gəlir, amma quraşdırmaq üçün superuser
            lazımdır. PostgreSQL 18-də işlət.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sql"
            question="Bir row üç dəfə update olunur. Page-də neçə tuple var və count(*) neçə row görür?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Hər UPDATE köhnə versiyanı xmax ilə qoyub yenisini yazır, ona görə page-də dörd tuple var. Yalnız ən yenisi görünür, ona görə count(*) 1-dir. Hələ heç nə vacuum olunmayıb."
          />
          <Quiz
            filename="predict.js"
            question="Bütün işi boyu bir Repeatable Read transaction-ı açıq saxlayan gecə report-unu təsdiqləyərdinmi? O işləyərkən VACUUM nəyə nail olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Report-un snapshot-ı b-nin update-lərindən köhnədir, ona görə üç köhnə versiya ona hələ görünə bilər və VACUUM hamısını saxlamalıdır. O commit edən kimi VACUUM onları azad edir. Uzun report replica-da və ya qısa transaction-larda işləməlidir."
          />
          <Quiz
            filename="predict.sql"
            question="Rollback olunan transaction içində DELETE. Üç sorğu nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Transaction içində row bu session üçün silinib. Rollback tuple-a heç nə yazmır: onun xmax-ı hələ də abort olunmuş transaction-ı göstərir, oxuyanlar isə commit etməmiş transaction-ın xmax-ını görməzdən gəlir."
          />
        </div>
      </Section>
    </Article>
  )
}
