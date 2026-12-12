import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Isolation levels". Technical terms (snapshot, isolation level, Read Committed, Repeatable
 * Read, Serializable, transaction, commit, row, statement, phantom, retry…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir balans, iki session',
    caption:
      'Row 1-də 100 balans var. a onu transaction içində iki dəfə oxuyacaq, b isə arada onu dəyişəcək. b BEGIN işlətmir, ona görə hər statement-i dərhal commit olunur.',
  },
  {
    title: 'Read Committed: a 100 oxuyur',
    caption:
      'Təkcə BEGIN Read Committed deməkdir, default budur. Hər statement başlayanda commit olunanların öz snapshot-ını götürür. Bu snapshot 100 görür.',
  },
  {
    title: 'b 200 commit edir',
    caption:
      'b balansı 200 edir və commit edir. a-nın transaction-ı hələ açıqdır; heç nə a-ya row-un dəyişdiyini demir.',
  },
  {
    title: 'Eyni transaction, yeni cavab',
    caption:
      'a-nın ikinci SELECT-i b-nin commit-ini daxil edən yeni snapshot götürür, ona görə 200 oxuyur. Bir transaction-da iki oxuma razılaşmır: non-repeatable read, Read Committed buna icazə verir.',
  },
  {
    title: 'Repeatable Read: bir snapshot',
    caption:
      'İndi a Repeatable Read transaction-ı başladır. Onun ilk statement-i snapshot götürür və sonrakı hər statement onu təkrar işlədir. O, 200 oxuyur.',
  },
  {
    title: 'b 300 commit edir',
    caption: 'b balansı 300 edir və commit edir, əvvəlki kimi.',
  },
  {
    title: 'a hələ də 200 oxuyur',
    caption:
      'a-nın ikinci SELECT-i b-nin commit-indən əvvəl götürülmüş eyni snapshot-ı işlədir, ona görə yenə 200 oxuyur. MVCC köhnə versiyanı məhz bunun üçün saxlayır.',
  },
  {
    title: 'Phantom row-lar da yoxdur',
    caption:
      'b row 2-ni insert edib commit edir. a row-ları sayır və yenə 1 alır: snapshot-dan sonra commit olunan row-lar onun üçün yoxdur. Postgres-də Repeatable Read phantom-ları da dayandırır.',
  },
  {
    title: 'COMMIT-dən sonra a yetişir',
    caption:
      'a commit edən kimi növbəti statement-i təzə snapshot götürür və b-nin etdiyi hər şeyi görür: 300 balans və iki row.',
  },
  {
    title: 'Hansını işlətmək',
    caption:
      'Hər statement təkbaşına dayananda Read Committed yaxşıdır. Bir neçə oxuma razılaşmalı olanda, məsələn report-da və ya yazmazdan əvvəl yoxlamada, Repeatable Read işlət və retry-a hazır ol.',
  },
]

export const legend = ['statement / bu addımda yazılan row', 'a-nın gördüyü, onun isolation level-i', 'commit olunub', 'boşda']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Hər statement <Term>snapshot</Term> vasitəsilə oxuyur: snapshot götürüləndə commit olunmuş transaction-ların
          toplusu. <Term>Isolation level</Term> transaction-ın nə qədər tez-tez snapshot götürdüyünü həll edir. Read
          Committed hər statement üçün yeni snapshot götürür, ona görə hər statement son commit-ləri görür. Repeatable
          Read transaction-ın ilk statement-ində birini götürür və saxlayır, ona görə hər oxuma digərləri ilə razılaşır.
          Heç bir level oxuyanları gözlətmir: MVCC snapshot-ın ehtiyac duyduğu köhnə versiyaları saxlayır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Read Committed (default)">
            hər statement öz-özlüyündə ardıcıldır. Bir transaction-dakı iki statement fərqli data görə bilər:
            non-repeatable read-lər və phantom row-lar.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Repeatable Read">
            bütün transaction zamanın bir anını görür. O andan sonra başqa transaction-ın dəyişdiyi row-u yazmaq
            serialization xətası ilə bitir, ona görə retry-a hazır olmalısan.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Serializable">
            Repeatable Read, üstəlik heç bir ardıcıl sıranın yarada bilməyəcəyi pattern-lər üçün yoxlamalar.
            Serializable dərsi onları göstərir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Level-siz BEGIN Read Committed-dir: hər statement təzə snapshot alır.',
            'Repeatable Read-də snapshot-ı BEGIN yox, ilk statement götürür.',
            'Postgres-in Repeatable Read-i phantom-ları da dayandırır; SQL standartı bunu yalnız Serializable-dan tələb edir.',
            'Postgres-də Read Uncommitted yoxdur: onu istəsən Read Committed alırsan. Heç kim heç vaxt commit olunmamış datanı oxumur.',
            'Level-i BEGIN-də və ya ilk sorğudan əvvəl SET TRANSACTION ilə təyin et; sonra etmək xətadır.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Səhv toplanan report-lar">
            Bir neçə oxumanı birləşdirən istənilən kod (cəm, yoxlama, sonra yazı) Read Committed altında zamanın iki anını
            qarışdıra bilər. Onu Repeatable Read-də və ya tək statement-də işlət.
          </Trap>
          <Trap title="Pool-lar və default level">
            <Code>default_transaction_isolation</Code> database, role və ya session üzrə təyin oluna bilər. Pool-dan gələn
            connection başqasının təyin etdiyi level-i daşıya bilər; vacib olanda onu BEGIN-də açıq yaz.
          </Trap>
          <Trap title="Uzun Repeatable Read transaction-ları">
            Snapshot bütün transaction boyu yaşayır və bu, VACUUM-un daha yeni dead tuple-ları silməsinə mane olur.
            Onları qısa saxla. MVCC dərsi qiymətini göstərir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə PostgreSQL 18-də node-postgres ilə təzə database-də işləyir. b BEGIN-siz işləyir, ona görə hər
            statement-i dərhal commit olunur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="a Repeatable Read başladır, sonra a heç bir sorğu işlətməmiş b 200 commit edir. a nə oxuyur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="BEGIN snapshot götürmür. a-nın ilk SELECT-i götürür və o vaxta b-nin update-i artıq commit olunub, ona görə a 200 oxuyur. Snapshot həmin ilk statement-dən sonra sabitdir."
          />
          <Quiz
            filename="predict.js"
            question="Bu report-u təsdiqləyərdinmi? Report hesabları oxuyarkən transfer iki hesab arasında 50 köçürür. Hansı cəmləri çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Real cəm həmişə 200-dür. Read Committed altında report hesab 1-i transferdən əvvəl, hesab 2-ni isə sonra oxuyur və 50-ni iki dəfə sayır. Repeatable Read altında hər iki oxuma bir snapshot işlədir, ona görə cəm düzdür. Yalnız Repeatable Read-də təsdiqlə."
          />
          <Quiz
            filename="predict.sql"
            question="Hər statement nə çap edir və sonuncu niyə xəta verir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Session-un default-u read committed-dir, BEGIN ISOLATION LEVEL isə onu bir transaction üçün dəyişir. Transaction sorğu işlədən kimi snapshot qaydaları müəyyənləşir, ona görə select 1-dən sonra level-i dəyişmək xətadır."
          />
        </div>
      </Section>
    </Article>
  )
}
