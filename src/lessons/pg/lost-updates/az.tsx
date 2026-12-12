import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Lost updates and FOR UPDATE". Technical terms (session, transaction, row, lock, commit,
 * rollback, snapshot, isolation level, retry…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir row, iki session',
    caption:
      'Cədvəldə 100-lük bir balans var. a və b iki ayrı connection-dır: eyni anda iki server prosesinin işlədiyi iki request kimi.',
  },
  {
    title: 'İkisi də 100 oxuyur',
    caption:
      'İkisi də transaction açır və balansı oxuyur. Adi SELECT lock götürmür, ona görə ikisi də 100 alır və onu JavaScript dəyişənində saxlayır.',
  },
  {
    title: 'a 150 yazır',
    caption:
      'a JavaScript-də 100 + 50 hesablayır, nəticəni yazır və commit edir. Row indi 150 göstərir. Hələlik hər şey düzdür.',
  },
  {
    title: 'b onun üstünə 130 yazır',
    caption:
      'b hələ də a yazmazdan əvvəl oxuduğu 100-ü saxlayır. O, 100 + 30 = 130 yazır və commit edir. a-nın +50-si yoxa çıxdı, heç bir statement xəta vermədi.',
  },
  {
    title: 'İtirilmiş update',
    caption:
      'Balans 180 olmalı idi. Hər statement ayrılıqda düzgün idi; bug oxumaqla yazmaq arasındakı boşluqdadır, orada başqa session commit edə bilər.',
  },
  {
    title: 'FOR UPDATE row-u kilidləyir',
    caption:
      'Eyni yarış, 100-ə reset-dən sonra. Bu dəfə a SELECT … FOR UPDATE ilə oxuyur. O, 100 və transaction bitənə qədər saxladığı row lock alır.',
  },
  {
    title: 'b gözləməlidir',
    caption:
      'b eyni row-u FOR UPDATE ilə istəyir və bloklanır: pg_blocking_pids() yolunu kəsən session kimi a-nı göstərir. b hələ dəyər almır, ona görə köhnə dəyərdən hesablaya bilməz.',
  },
  {
    title: 'a commit edir, b oyanır',
    caption:
      'a 150 yazır və commit edir, bu da lock-u buraxır. b-nin gözləyən SELECT-i indi bitir və commit olunmuş 150-ni qaytarır, lock isə b-yə keçir.',
  },
  {
    title: 'Heç nə itmir',
    caption:
      'b 150 + 30 = 180 yazır və commit edir. Hər iki əlavə qalır. Qiyməti: b a-nı gözlədi, yəni kilidli row-lar onlara toxunan session-ları növbəyə düzür.',
  },
  {
    title: 'Toplamanı bazaya burax',
    caption:
      'Daha sadəsi: balance = balance + n göndər və JavaScript-də heç bir hesablama etmə. Hər UPDATE row-u kilidləyir, ikincisi isə birincinin commit-indən sonra row-u yenidən oxuyur.',
  },
  {
    title: 'İki həll, bir qayda',
    caption:
      'Əvvəlki oxumadan hesablanmış dəyəri row kilidli deyilsə heç vaxt geri yazma. Atomic UPDATE üstün tut; qərar kodda məntiq tələb edəndə FOR UPDATE işlət.',
  },
]

export const legend = [
  'yoldakı statement / yazılan row',
  'session vəziyyəti, oxunan dəyər, saxlanan lock',
  'commit olunub',
  'lock gözləyir / yazı itdi',
  'boşdadır',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Lost update</Term> üçün üç şey lazımdır: dəyəri oxu, tətbiq kodunda yenisini hesabla və geri yaz.
          Oxumaqla yazmaq arasında başqa session commit edə bilər. Sənin yazın onda onlarınkını artıq köhnəlmiş datadan
          hesablanmış dəyərlə əvəz edir. Postgres-in default isolation level-i, Read Committed, bunu dayandırmır: hər
          statement düzgündür, yalnız ardıcıllıq səhvdir. Bir istifadəçili testdə bu heç vaxt görünmür.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Atomic UPDATE">
            <Code>set balance = balance + $1</Code> bir statement-də oxuyur və yazır. Eyni row-a ikinci UPDATE birincinin
            commit-ini gözləyir, sonra yeni dəyərə tətbiq olunur. Dəyişiklik SQL-də yazıla bilirsə, həmişə bunu işlət.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="SELECT … FOR UPDATE">
            qaytardığı row-ları transaction bitənə qədər kilidləyir. Həmin row-ların digər FOR UPDATE oxumaları və
            yazıları gözləyir. Kod yazmazdan əvvəl cari dəyərə görə qərar verməlidirsə, bunu işlət.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Gözləmək əvəzinə aşkar et">
            şərtli UPDATE (<Code>where version = $1</Code>) və ya Repeatable Read yarışı görünən xətaya çevirir, sən də
            onu retry ilə həll edirsən. Bu optimistic locking-dir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Oxuduğun dəyər oxuduğun anda köhnəlir, əgər row kilidli deyilsə və ya transaction Repeatable Read və ya Serializable deyilsə.',
            'Oxu, hesabla, yaz əvəzinə bir atomic statement üstün tut (set x = x + n, insert … on conflict).',
            'FOR UPDATE yalnız transaction içində kömək edir: BEGIN olmadan lock SELECT ilə bitir.',
            'Lock-lar COMMIT və ya ROLLBACK-ə qədər saxlanılır, ona görə aradakı işi qısa saxla və orada heç vaxt istifadəçini və ya şəbəkə çağırışını gözləmə.',
            'Şərtli UPDATE rowCount-u yoxlamalıdır: 0 row yenilənibsə, başqası qalib gəlib, retry et və ya xəbər ver.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="ORM-in save()-i oxu, hesabla, yaz-dır">
            Entity-ni yükləmək, sahəni dəyişmək və saxlamaq nümunənin birinci hissəsindəki pattern-in eynisidir. ORM-ində
            version sütunu və ya increment metodu axtar.
          </Trap>
          <Trap title="Tək transaction kifayət deyil">
            Nümunənin birinci hissəsi BEGIN və COMMIT içində işləyir və yenə də update itirir. Read Committed
            transaction-ları yalnız oxuduğun row-ları kilidləmir.
          </Trap>
          <Trap title="Çox row-da FOR UPDATE deadlock verə bilər">
            Eyni row-ları fərqli sırada kilidləyən iki session bir-birini gözləyir. Sabit sırada kilidlə, məsələn{' '}
            <Code>order by id</Code>. Deadlock-lar dərsi bunu göstərir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə PostgreSQL 18-də node-postgres ilə təzə database-də işləyir. 30-cu sətir pg_blocking_pids() ilə server-dən
            b-nin gözləyib gözləmədiyini soruşur, ona görə çıxış heç vaxt timing-dən asılı deyil.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Eyni yarış, amma hər iki transaction Repeatable Read işlədir. Hər session nə görür?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Repeatable Read altında b öz snapshot-ı götürüləndən sonra başqa transaction-ın dəyişib commit etdiyi row-u update edə bilməz. Postgres a-nın yazısını itirmək əvəzinə serialization failure verir, b isə rollback edib retry etməlidir."
          />
          <Quiz
            filename="predict.js"
            question="save()-i təsdiqləyərdinmi? İki çağırış nə qaytarır və balans neçədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="where şərti yalnız balans hələ də oxunan dəyərdirsə uyğun gəlir. a-nın update-i uyğun gəlir; b belə row tapmır və 0 row yeniləyir. Yalnız çağıranlar rowCount-u yoxlayıb retry edirsə təsdiqlə: burada b-nin +30-u səssizcə atılır. Dəyərin özünü müqayisə etməkdən version sütunu daha etibarlıdır."
          />
          <Quiz
            filename="predict.js"
            question="a birinci job-u kilidləyir. SKIP LOCKED və NOWAIT b üçün nə edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="SKIP LOCKED başqa transaction-ın kilidlədiyi row-ları buraxır, ona görə b job 2-ni götürür. Job queue-lar worker-lərin bir-birini bloklamadan job götürməsini belə təmin edir. NOWAIT isə lock-u gözləmək əvəzinə dərhal xəta verir."
          />
        </div>
      </Section>
    </Article>
  )
}
