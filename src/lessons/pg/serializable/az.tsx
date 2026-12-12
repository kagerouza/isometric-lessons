import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Serializable and retries". Technical terms (Serializable, Repeatable Read, transaction,
 * snapshot, commit, rollback, retry, row, write skew, lock, SQLSTATE…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Kimsə növbədə qalmalıdır',
    caption:
      'İki həkim növbədədir və qayda budur ki, ən azı biri qalsın. leave() növbədən çıxmazdan əvvəl qaydanı yoxlayır: növbədəkiləri say, yalnız birdən çoxdursa update et.',
  },
  {
    title: 'b iki sayır',
    caption:
      'Bo (session b) Repeatable Read transaction-ı başladır və növbədəki həkimləri sayır: 2. Hələlik Bo-nun çıxması təhlükəsizdir.',
  },
  {
    title: 'Bu arada a da iki sayır',
    caption:
      'Bo yazmazdan əvvəl Ann (session a) öz transaction-ında eyni yoxlamanı işlədir. Onun snapshot-ında da hər ikisi növbədədir: 2.',
  },
  {
    title: 'Ann növbədən çıxır',
    caption: 'Ann öz row-unu update edir və commit edir. Bir həkim qalıb, ona görə qayda hələ də qüvvədədir.',
  },
  {
    title: 'Bo da növbədən çıxır',
    caption:
      'Bo hələ də sayın 2 olduğuna inanır və öz row-unu update edir. Bu, Ann-ın row-undan fərqli row-dur, ona görə heç nə toqquşmur: Repeatable Read commit-ə icazə verir.',
  },
  {
    title: 'Write skew',
    caption:
      'Növbədə heç kim yoxdur. Hər transaction qaydanı yoxladı və öz snapshot-ına görə haqlı idi, amma hər biri digərinin oxuduğu row-u dəyişdi. Lock yox, lost update yox: write skew.',
  },
  {
    title: 'Yenə, serializable',
    caption:
      'Reset et və eyni yarışı Serializable transaction-larda işlət. İkisi də yenə 2 sayır. Postgres hər birinin nə oxuduğunu da qeyd edir ki, sonra oxumaların hələ doğru olub-olmadığını yoxlaya bilsin.',
  },
  {
    title: 'Əvvəlcə Ann commit edir',
    caption:
      'Ann növbədən çıxır və commit edir. Hələ heç nə səhv deyil: tək bir transaction həmişə commit edə bilər.',
  },
  {
    title: 'Bo-nun yazısı rədd edilir',
    caption:
      'Bo Ann-ın row-unu o dəyişməzdən əvvəl oxudu, indi isə Ann-ın oxuduğu row-u yazır. İkisinin heç bir ardıcıl sırası bu nəticəni vermir, ona görə Postgres Bo-nun UPDATE-ini SQLSTATE 40001 ilə ləğv edir.',
  },
  {
    title: 'Rollback et, yenidən cəhd et',
    caption:
      '40001 "məni retry et" deməkdir. Loop rollback edir, cəhdi log edir və bütün transaction-ı, yoxlama ilə birlikdə, yenidən işlədir. Yalnız UPDATE-i təkrarlayan retry yoxlamanı keçərdi.',
  },
  {
    title: 'Retry həqiqəti görür',
    caption:
      'Cəhd 2 Ann-ın commit-ini daxil edən yeni snapshot götürür. Say 1-dir, ona görə Bo növbədə qalır və transaction heç nə yazmadan commit edir.',
  },
  {
    title: 'Qayda qorunur',
    caption:
      'Növbədə bir həkim var. Serializable hər transaction belə bir retry loop-a bükülübsə, birbəbir işləmə sırasının nəticəsini verir.',
  },
]

export const legend = [
  'statement / bu addımda yazılan row',
  'session-un saydığı, onun transaction-ı',
  'növbədədir / commit olunub',
  'serialization failure',
  'növbədə deyil / boşda',
  'qayda pozulub / transaction rədd edilib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Serializable</Term> zəmanət verir ki, paralel transaction-larının nəticəsi onları hansısa sırada birbəbir
          işlətməyin nəticəsinə bərabərdir. Postgres bu vədi optimistik yolla tutur: transaction-lar Repeatable Read
          snapshot-ları ilə işləyir, Postgres hər birinin nə oxuduğunu qeyd edir və oxuma-yazma pattern-i heç bir ardıcıl
          sıradan gələ bilmirsə, bir transaction-ı SQLSTATE <Code>40001</Code> ilə ləğv edir. Bu yoxlamalar üçün heç nə
          gözləmir; kodun bunun əvəzini retry ilə ödəyir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Write skew">
            iki transaction hərəsi bir dəst row oxuyur, ona görə qərar verir və fərqli row-lar yazır. Heç biri digərinin
            üstünə yazmır, ona görə row lock-lar və Repeatable Read ikisinin də commit-inə icazə verir, ikisinin də
            yoxladığı qayda isə pozulur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Retry loop">
            40001-də rollback et və bütün transaction-ı BEGIN-dən, oxumalar daxil, yenidən işlət. Yeni cəhd yeni snapshot
            alır və qərarı cari datadan verir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Nə vaxt işlətmək">
            qərar bir neçə row oxuyanda (limit, qayda, row-lar üzrə balans) və alternativlər kövrək olanda: oxuduğun hər
            row-u FOR UPDATE ilə kilidləmək və ya database-in ifadə edə bilmədiyi constraint.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'İştirak edən hər transaction Serializable olmalıdır: bir Repeatable Read yazanı boşluğu yenidən açır.',
            '40001-də (və 40P01, deadlock) xəta verən statement-i yox, bütün transaction-ı retry et.',
            'İstənilən xətadan sonra transaction abort olur: ROLLBACK-ə qədər sonrakı hər statement 25P02 ilə uğursuz olur.',
            'Serializable transaction-ları qısa saxla və içində side effect etmə (email, HTTP çağırışları): onlar iki dəfə işləyə bilər.',
            'Xəta istənilən statement-dən və ya COMMIT-dən gələ bilər, ona görə retry loop hər şeyi bükməlidir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Heç nəyi dəyişməyən retry">
            Xətadan əvvəl oxunan eyni dəyərlərlə retry eyni qərarı təkrarlayır. Yeni cəhdin içində yenidən oxu; retry-ı
            düzgün nəticəyə çatdıran budur.
          </Trap>
          <Trap title="Sonsuz retry-lar">
            Güclü rəqabət altında transaction təkrar-təkrar uğursuz ola bilər. Cəhdləri məhdudlaşdır, qısa təsadüfi
            backoff əlavə et və sonuncudan sonra xəta qaytar.
          </Trap>
          <Trap title="Yalançı müsbətlər">
            Postgres oxumaları dəqiq row üzrə yox, page və index aralığı üzrə izləyir, ona görə bəzən yaxşı olacaq
            transaction-ı da ləğv edir. Bu təhlükəsizdir və retry onu həll edir; filtr etdiyin sütunlardakı index-lər
            bunu nadir edir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə PostgreSQL 18-də node-postgres ilə təzə database-də işləyir və yalnız xəta kodunu çap edir. Mesaj
            belədir: could not serialize access due to read/write dependencies among transactions.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu xəta emalını təsdiqləyərdinmi? Uğursuzluqda yalnız UPDATE-i retry edir. Retry nə alır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Birinci xəta b-nin transaction-ını abort edir. ROLLBACK-ə qədər onun içindəki hər statement 25P02 ilə uğursuz olur, ona görə bu retry heç vaxt uğurlu ola bilməz. Rollback-dən sonra belə, yalnız UPDATE-i təkrarlamaq qərarın asılı olduğu sayma-nı keçərdi."
          />
          <Quiz
            filename="predict.js"
            question="Bo Serializable, Ann Repeatable Read işlədir. Sonda növbədə neçə həkim var?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Postgres təhlükəli pattern-ləri yalnız serializable transaction-lar arasında aşkar edə bilir. Ann-ın Repeatable Read transaction-ı izlənmir, ona görə write skew keçir. default_transaction_isolation-ı hər sorğu üçün yox, bütün tətbiq üçün təyin et."
          />
          <Quiz
            filename="predict.js"
            question="İki serializable transaction hər ikisi n = n + 1 işlədir. b-yə nə olur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="b istənilən level-də olduğu kimi a-nın row lock-unu gözləyir. a commit edəndə b-nin snapshot-ı artıq row-a uyğun gəlmir, ona görə b 40001 ilə uğursuz olur (could not serialize access due to concurrent update). Read Committed altında b row-u yenidən oxuyardı və n 2 olardı."
          />
        </div>
      </Section>
    </Article>
  )
}
