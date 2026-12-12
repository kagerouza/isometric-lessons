import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Connection pooling". Technical terms (pool, connection, backend, query, transaction, client,
 * release, rollback, session…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İki yerlik pool',
    caption:
      'Hər connection öz yaddaşı olan ayrıca server prosesidir, onu açmaq isə TCP handshake, authentication və fork tələb edir. Pool bir neçəsini açıq saxlayır və borc verir. Burada: ən çox 2.',
  },
  {
    title: 'Eyni anda beş query',
    caption:
      'Beş pool.query çağırışı bir-birini gözləmədən başlayır. Pool ilk iki query üçün iki connection açır, qalan üçünü isə növbəyə qoyur.',
  },
  {
    title: 'Pool bunu bildirir',
    caption:
      'totalCount 2, waitingCount isə 3-dür. Gözləyən query server resursu tutmur, yalnız vaxt aparır: connection qayıdanda başlayır.',
  },
  {
    title: 'Bitən connection-lar növbəti query-ni götürür',
    caption:
      'Query bitəndə onun connection-ı bağlanmaq əvəzinə dərhal növbəti gözləyən query-yə keçir. Connection qurmaq beş dəfə yox, iki dəfə ödənilir.',
  },
  {
    title: 'Beş query, iki backend',
    caption:
      'Hər nəticə pg_backend_pid()-i, yəni onu işlədən server prosesinin id-sini daşıyır. Beş nəticə, iki fərqli pid: bütün işi eyni iki proses gördü.',
  },
  {
    title: 'pool.query ilə BEGIN',
    caption:
      'Request a pool.query("begin") işlədir. Pool connection 1-i borc verir, BEGIN işləyir və connection 1 hələ də açıq transaction içində pool-a qayıdır. Pool bunu bilmir.',
  },
  {
    title: 'b eyni connection-ı götürür',
    caption:
      'Request b row əlavə edir. Pool ən son qaytarılan connection-ı, connection 1-i verir, ona görə b-nin insert-i heç kim istəmədən a-nın transaction-ı içində işləyir.',
  },
  {
    title: 'a-nın rollback-i b-nin yazısını ləğv edir',
    caption:
      'a rollback göndərir və o, yenə connection 1-ə düşür. Açıq transaction-ı, onunla birlikdə b-nin insert-ini geri qaytarır. b-yə insert-in uğurlu olduğu deyilmişdi; cədvəldə 0 row var.',
  },
  {
    title: 'pool.connect() birini götürür',
    caption:
      'pool.connect() connection 1-i a release() çağırana qədər request a-ya verir. a onu saxladıqca pool onu heç kimə vermir, ona görə BEGIN və sonrakı hər şey yalnız onda işləyir.',
  },
  {
    title: 'b o biri connection-ı alır',
    caption:
      'b-nin insert-i connection 2-yə gedir. O, a-nın transaction-ından kənardadır, ona görə dərhal öz-özünə commit olur.',
  },
  {
    title: 'a yalnız öz işini geri qaytarır',
    caption:
      'a-nın rollback-i connection 1-də işləyir və b-nin heç nəyini ləğv etmir. release()-dən sonra connection 1 pool-a təmiz qayıdır. Cədvəl b-nin row-unu saxlayır.',
  },
  {
    title: 'Bir transaction, bir client',
    caption:
      'Hər iki connection pool-da idle bitir. Tək statement-lər üçün pool.query işlət; transaction üçün pool.connect() ilə client götür və onu həmişə finally-də release et.',
  },
]

export const legend = [
  'yoldakı statement / işləyir',
  'bir request tərəfindən götürülüb',
  'commit olunub',
  'gözləyir / pool-da qalmış açıq transaction',
  'idle',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Hər PostgreSQL connection-ı öz yaddaşı olan server prosesidir, onu açmaq isə şəbəkə handshake-i,
          authentication və proses fork-u tələb edir. <Term>Pool</Term> bir neçə connection-ı açıq saxlayır və hər
          query-yə birini borc verir. Pool transaction-ları yox, query-ləri görür: <Code>pool.query</Code> bir statement
          üçün connection götürür və statement onu hansı vəziyyətdə qoysa, elə də geri qaytarır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="pool.query(sql)">
            istənilən idle connection-ı götürür, bir statement işlədir, geri qaytarır. Bir statement-ə sığan hər şey üçün
            işlət, tək <Code>UPDATE</Code> və ya bir neçə cədvələ yazan CTE daxil.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="pool.connect() … release()">
            saxladığın müddətcə bir client-i sənə verir. Transaction-lar, session ayarları və bir neçə statement-ə
            yayılan hər şey bunu işlətməlidir, <Code>finally</Code>-də <Code>release()</Code> ilə.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Gözləmə">
            bütün connection-lar məşğul olanda query-lər tətbiqin içində növbəyə düzülür. Yavaş query və ya itmiş client
            növbəni böyüdür, request-lər timeout olur, baza özü isə boş dayanır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'BEGIN, COMMIT və ya ROLLBACK-i heç vaxt pool.query ilə göndərmə: hər biri fərqli connection-da və ya başqa request-in işlətdiyi connection-da işləyə bilər.',
            'Transaction üçün pool.connect() ilə client götür və kod throw etsə belə onu finally-də release et.',
            'Session vəziyyəti (SET, temp cədvəllər, prepared statement-lər, advisory lock-lar) connection-a aiddir və request-dən uzun yaşayır: onu sıfırla və ya transaction içində SET LOCAL işlət.',
            'Pool ölçüsünü bazanın limitindən hesabla: max_connections bütün tətbiq instance-ları, migration job-ları və console session-ları arasında bölünür.',
            'connectionTimeoutMillis təyin et ki, tükənmiş pool asılıb qalmaq əvəzinə aydın xəta ilə tez uğursuz olsun.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Testlərdə işləyir">
            Eyni anda bir request olanda üç ardıcıl pool.query çağırışı adətən eyni connection-ı alır, ona görə belə
            göndərilən transaction işləyirmiş kimi görünür. Real trafikdə statement-lər connection-lara yayılır.
          </Trap>
          <Trap title="Xarici pooler-lər">
            Transaction mode-da PgBouncer server connection-ını hər transaction-dan sonra yenidən təyin edir. Session
            ayarları, LISTEN, advisory lock-lar və adlı prepared statement-lər transaction-lar arasında qalmır.
          </Trap>
          <Trap title="Serverless və çoxlu instance-lar">
            Hər biri 20-lik pool-lu on tətbiq instance-ı 200 connection istəyir. Postgres-in default-u 100-dür. Qarşıya
            pooler qoy və ya instance başına pool-ları kiçilt.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə PostgreSQL 18-də node-postgres 8 ilə işləyir. Server pid-ləri hər dəfə dəyişir, ona görə o, yalnız
            query-lərə neçə fərqli backend-in xidmət etdiyini çap edir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="pay()-i təsdiqləyərdinmi? Birinci çağırış uğursuz olur. İkinciyə nə olur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="throw c.release()-i keçir, ona görə yeganə connection açıq transaction içində həmişəlik götürülmüş qalır. İkinci pay() boş connection gözləyir və 200 ms-dən sonra timeout olur. Təsdiqləmə: gövdəni try/finally-yə sal, finally-də release et, catch-də rollback et."
          />
          <Quiz
            filename="predict.js"
            question="Request a pool.query ilə SET işlədir. Növbəti iki request-dən hansı onun time zone-unu görür?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="SET query-ni yox, connection-ı dəyişir. Connection Pacific/Fiji hələ də təyinli halda pool-a qayıdır və onu götürən növbəti request həmin zone-da işləyir. c o biri connection-ı aldı. Əvəzinə götürülmüş transaction içində SET LOCAL işlət."
          />
          <Quiz
            filename="predict.js"
            question="max 3-dür və on query eyni anda başlayır. Pool nə bildirir və onlara neçə backend xidmət edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Pool max qədər connection açır, qalanını növbəyə qoyur: 3 açıq, 7 gözləyir. Sonra on query-nin hamısı bu üç server prosesində, hər birində bir-birinin ardınca işləyir."
          />
        </div>
      </Section>
    </Article>
  )
}
