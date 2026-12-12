import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Deadlocks". Technical terms (deadlock, lock, row, session, transaction, commit, rollback,
 * retry, deadlock_timeout, lock_timeout, foreign key…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İki row, iki session',
    caption:
      'n = 5 olan iki hesab. Hər session öz transaction-ında hər ikisindən 1 götürəcək. UPDATE dəyişdiyi row-u transaction bitənə qədər kilidləyir.',
  },
  {
    title: 'Əks sıra',
    caption: 'a row 1-dən, b isə row 2-dən başlayır. Hər biri lock-unu dərhal alır: hələ heç kim gözləmir.',
  },
  {
    title: 'a b-ni gözləyir',
    caption:
      'a indi b-nin saxladığı row 2-ni istəyir və bloklanır. Bu adi gözləmədir: b commit və ya rollback edəndə bitir. watch a-nın wait_event_type-ının Lock olduğunu təsdiqləyir.',
  },
  {
    title: 'b a-nı gözləyir: dövrə',
    caption:
      'b a-nın saxladığı row 1-i istəyir və o da bloklanır. İndi a b-ni, b də a-nı gözləyir. Heç biri heç vaxt bitə bilməz, ona görə heç bir lock heç vaxt buraxılmır.',
  },
  {
    title: 'Postgres onu qırır',
    caption:
      'deadlock_timeout-dan uzun gözləmək session-u wait qrafını yoxlamağa məcbur edir. Əvvəlcə b yoxlayır, dövrəni tapır və özünü 40P01 ilə ləğv edir. Transaction-ı abort olur: row 2-nin update-i geri alınır və lock gedir.',
  },
  {
    title: 'a row 2-ni alır',
    caption:
      'b getdikdən sonra a-nın gözləməsi bitir və update-i uğurlu olur. Bir transaction itir: tətbiq b-nin işini, serialization failure-dən sonra olduğu kimi, retry etməlidir.',
  },
  {
    title: 'a commit edir, b rollback edir',
    caption: 'a hər iki dəyişikliyi commit edir, b rollback edir. İndi hər iki row 4-dür və bütün lock-lar buraxılıb.',
  },
  {
    title: 'Bu dəfə eyni sıra',
    caption:
      'İndi hər iki session əvvəlcə row 1-i götürür. a onu alır; b row 1-i istəyir və gözləyir. b hələ heç nə saxlamır, ona görə a-nı bloklaya bilməz.',
  },
  {
    title: 'a bitirir, b davam edir',
    caption:
      'a boş olan row 2-ni götürür və commit edir. Row 1-dəki lock-u buraxılır və b-nin gözləyən update-i keçir.',
  },
  {
    title: 'İkisi də uğurludur',
    caption: 'b row 2-ni götürür və commit edir. Eyni iş, deadlock əvəzinə gözləmə, retry ediləcək heç nə yoxdur.',
  },
  {
    title: 'Bir sırada kilidlə',
    caption:
      'Hər iki hesab 2 itirdi. Deadlock-lar eyni lock-ları fərqli sıralarda götürməkdən yaranır. Kilidlədiyini sırala, məsələn id-yə görə, və dövrə yarana bilməz.',
  },
]

export const legend = [
  'statement / bu addımda götürülən lock',
  'kilidli row, saxlanan lock-lar, transaction-da',
  'boş row / commit olunub',
  'lock gözləyir / ləğv edilib',
  'boşda',
  'bloklanıb / wait dövrəsi',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          UPDATE, DELETE və ya SELECT … FOR UPDATE-in götürdüyü row lock transaction bitənə qədər saxlanılır. Başqasının
          saxladığı lock-a ehtiyacı olan session gözləyir və gözləmə həmişə saxlayan commit və ya rollback edəndə bitir.{' '}
          <Term>Deadlock</Term> gözləmələrin dövrəsidir: a b-ni gözləyir, b isə a-nı, ona görə heç bir saxlayan heç vaxt
          bitə bilməz. Postgres dövrələri özü tapır. <Code>deadlock_timeout</Code> (default 1 s) qədər gözlədikdən sonra
          session wait qrafına baxır və dövrənin bir hissəsidirsə, öz transaction-ını <Code>40P01</Code> ilə ləğv edir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Necə yaranır">
            iki transaction eyni lock-ları fərqli sırada götürür. Hər biri ilk lock-unu alır, sonra digərininkini
            gözləyir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Necə qarşısını almaq">
            lock-ları bir ümumi sırada götür: update etməzdən əvvəl id-ləri sırala,{' '}
            <Code>select … order by id for update</Code> ilə kilidlə və ya hər şeyi bir statement-də dəyiş.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Necə sağ çıxmaq">
            deadlock bir transaction-a başa gəlir. 40P01-ə serialization failure kimi yanaş: rollback et və bütün
            transaction-ı retry et.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Lock-lar yalnız COMMIT və ya ROLLBACK-də (və ya xəta transaction-ı abort edəndə) buraxılır, statement-dən sonra heç vaxt.',
            'Gözləmək normaldır; yalnız gözləmələrin dövrəsi deadlock-dur.',
            'Row-ları birlikdə toxunan hər kod yolunda sabit sırada kilidlə.',
            'Lock saxlayan transaction-ları qısa saxla; onları saxlayarkən heç vaxt uzaq servisi çağırma.',
            'lock_timeout təyin et ki, ilişib qalmış gözləmə request-i asmaq əvəzinə tez uğursuz olsun (55P03).',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Hansı session-un öləcəyi sənin əlində deyil">
            Deadlock yoxlaması əvvəl işləyən session özünü ləğv edir. Bərabər timeout-larla qurban işə salmalar arasında
            dəyişirdi, buna görə nümunə b-yə daha qısa <Code>deadlock_timeout</Code> verir. Hər iştirakçıya retry
            lazımdır.
          </Trap>
          <Trap title="Yüksələn shared lock-lar">
            Eyni row-da FOR SHARE saxlayan və sonra ikisi də onu update edən iki session cəmi bir row ilə deadlock-a
            düşür. Yazmaq niyyətindəsənsə, əvvəldən FOR UPDATE götür.
          </Trap>
          <Trap title="Foreign key-lər də lock götürür">
            Child row insert etmək onun parent row-una shared lock qoyur. Child-ları insert edib parent-ləri fərqli
            sıralarda update edən batch-lər nümunədəki kimi deadlock-a düşür.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə PostgreSQL 18-də node-postgres ilə təzə database-də işləyir. Üçüncü connection, <Code>watch</Code>,
            hər gözləməni pg_stat_activity-də təsdiqləyir, çünki bloklanmış connection sorğu işlədə bilmir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="transfer()-i təsdiqləyərdinmi? t1 hər iki row-u saxlayır; t2 əks istiqamətdə transfer edir. Nə baş verir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="transfer() istiqamətdən asılı olmayaraq hər iki row-u hər hansını dəyişməzdən əvvəl id sırası ilə kilidləyir. t2 heç nə saxlamadan row 1-i gözləyir, ona görə dövrə yarana bilməz; t1 commit edəndə t2 hər ikisini kilidləyir və hesab 2-dən hesab 1-ə 1 köçürür. Təsdiqlə."
          />
          <Quiz
            filename="predict.js"
            question="a row 1-i saxlayır və vaxtında commit etmir. b nə alır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="lock_timeout bir statement-in lock üçün nə qədər gözlədiyini məhdudlaşdırır. 200 ms-dən sonra b-nin update-i 55P03 ilə ləğv edilir. Burada deadlock yoxdur, sadəcə uzun gözləmə var, lock_timeout isə onu tez, retry edilə bilən xətaya çevirir."
          />
          <Quiz
            filename="predict.js"
            question="Bir row. Hər iki session onu FOR SHARE ilə oxuyur, sonra hər ikisi update edir. Nə baş verir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="FOR SHARE ikisinə də shared lock saxlamağa icazə verir. Hər update exclusive lock tələb edir və o, digərinin shared lock-unu gözləyir: tək row-da dövrə. b-nin yoxlaması əvvəl işləyir və b 40P01 ilə ləğv edilir, sonra a-nın update-i keçir."
          />
        </div>
      </Section>
    </Article>
  )
}
