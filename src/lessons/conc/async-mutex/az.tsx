import type { StepCopy } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  LessonLink,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "An async mutex, and where it stops working". Technical terms (mutex, promise, request,
 * server, lock, advisory lock, select, update, transaction…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İki bump, lock yoxdur',
    caption:
      'bump() counter-i oxuyur, JavaScript-də bir əlavə edir və geri yazır: əvvəlki dərsdəki read-modify-write. İki request onu eyni anda çağırır.',
  },
  {
    title: 'İkisi də 0 oxuyur',
    caption:
      'Hər iki SELECT istənilən UPDATE-dən əvvəl göndərilir, ona görə a və b hər biri 0 oxuyur və 1 yazmağı planlayır.',
  },
  {
    title: 'İki bump, bir say',
    caption:
      'İkisi də 1 yazır. Bir artım itir, əvvəlki kimi. Bu dərsin sınadığı həll: eyni anda yalnız bir bump işləsin.',
  },
  {
    title: 'a mutex-i götürür',
    caption:
      'run() hər işi əvvəlkinin arxasına bağlayır: #tail.then(fn). Tail artıq settle olub, ona görə a başlayır. b a-nın arxasına bağlanıb və a-nın promise-i settle olana qədər başlaya bilməz.',
  },
  {
    title: 'a tək oxuyur və yazır',
    caption: 'a 0 oxuyur və 1 yazır. b-nin SELECT-i hələ göndərilməyib də, ona görə köhnə dəyəri oxuya bilməz.',
  },
  {
    title: 'Sonra b işləyir və 1 oxuyur',
    caption:
      'a-nın promise-i settle olur, tail resolve olur və b-nin işi başlayır. Onun SELECT-i indi a-nın yazdığı 1-i görür. 10-cu sətirdəki catch iş xəta atsa belə zənciri davam etdirir.',
  },
  {
    title: 'İki bump, iki say',
    caption:
      'b 2 yazır. Növbə ilə işləmək read-modify-write-u təhlükəsiz etdi, bump-ları bir-birinin ardınca işlətmək bahasına.',
  },
  {
    title: 'İndi iki server işlət',
    caption:
      'Tətbiqi iki dəfə deploy et və hər proses öz Mutex-ini yaradır. Nümunə bunu göstərmək üçün iki dənə yaradır. Hər mutex boşdur, ona görə hər server-in bump-ı dərhal başlayır.',
  },
  {
    title: 'İkisi yenə 0 oxuyur',
    caption:
      'Heç bir mutex digərinin varlığını bilmir. Hər iki SELECT istənilən UPDATE-dən əvvəl gedir və ikisi də 0 oxuyur.',
  },
  {
    title: 'İtirilmiş update qayıdıb',
    caption:
      'İkisi də 1 yazır. Mutex bir prosesin yaddaşında yaşayır, ona görə yalnız o prosesin request-lərini sıraya düzür. Load balancer arxasında bu yenə yarışdır.',
  },
  {
    title: 'Hər server-in görə biləcəyi yerdə lock et',
    caption:
      'Proseslər arasında lock-u ortaq store-da götür: atomic update, select … for update, PostgreSQL advisory lock. Proses daxili mutex-i yalnız bir prosesin toxunduğu şeylər üçün saxla.',
  },
]

export const legend = [
  'işləyən bump() / yoldakı statement',
  'tutulmuş mutex, növbədə, oxunmuş dəyər',
  'saxlanılıb / bitib',
  'itirilmiş yazı',
  'boşdadır / boş mutex',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Async mutex</Term> promise-lərdən növbədir: hər iş əvvəlki settle olanda başlayır. O, içində await-lər
          olan read-modify-write-u critical section-a çevirir, çünki eyni mutex-dən keçən başqa iş yarı yolda başlaya
          bilməz. Məsələ <em>eyni</em> sözündədir. Mutex bir prosesin yaddaşındakı obyektdir və hər server-in, worker-in
          və serverless instance-ın özünküsü var.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Zəncir">
            <Code>{'#tail = #tail.then(fn)'}</Code>: bundan artıq heç nə. Rejection-ı tail-dən kənarda saxla (
            <Code>{'.catch(() => {})'}</Code>), yoxsa bir uğursuz iş ondan sonrakı hər işi uğursuz edir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Nəyi qoruyur">
            yalnız bu prosesin toxunduğu state: yaddaşdakı cache-in yenilənməsi, bu prosesin yazdığı fayl, onun
            request-lərinin paylaşdığı token yenilənməsi.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Nəyi qoruya bilmir">
            database-də və ya başqa service-də olan hər şeyi. İki proses iki mutex deməkdir. Database-i işlət: atomic
            update, row lock və ya hər session-un gördüyü advisory lock.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Proses daxili mutex-i yalnız o prosesdə yaşayan state üçün işlət.',
            'Ortaq data üçün lock-u ortaq store-da götür: row lock, advisory lock və ya lock lazım olmayan atomic statement.',
            'Reject olunmuş işin zənciri zəhərləməsinə imkan vermə: tail həmişə resolve olmalıdır.',
            'Mutex-i mümkün qədər az saxla; hər gözləyən ən yavaş işin, onun network çağırışları da daxil, arxasında növbəyə durur.',
            'Timeout-suz mutex bir ilişmiş çağırışı donmuş növbəyə çevirir: hər işə deadline ver.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Laptop-unda işləyir">
            Lokal işlətmələr və əksər testlər bir proses işlədir, ona görə mutex tam həll kimi görünür. Bug ikinci
            replica və ya ilk autoscale ilə gəlir.
          </Trap>
          <Trap title="Redis lock-larının öz xəta halları var">
            Expiry-li lock key sahibi hələ işləyərkən bitə bilər (GC pause, yavaş çağırış) və onda iki sahib yazır. Data
            PostgreSQL-dədirsə, lock-u orada götür; əks halda hər yazıda fencing token yoxla.
          </Trap>
          <Trap title="Advisory lock-lara eyni connection lazımdır">
            <Code>pg_advisory_xact_lock</Code> onu götürən transaction-a aiddir. Pool ilə onu işi görən transaction-un
            içində götür, sonra geri qaytardığın connection-da heç vaxt.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə PostgreSQL 18-də bir connection ilə işləyir, ona görə lock-suz raundlarda hər iki SELECT istənilən
            UPDATE-dən əvvəl bitir. “İki server” bir script-dəki iki Mutex obyektidir, iki prosesin də sahib olduğu
            budur. Row lock-lar üçün PostgreSQL kursundakı{' '}
            <LessonLink course="pg" slug="lost-updates">
              itirilmiş update-lər
            </LessonLink>{' '}
            dərsinə bax.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu mutex-i təsdiqləyərdinmi? a işi xəta atır; b və c yenə də işləməlidir."
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Tail result-un özünə bərabər edilir, ona görə a reject olandan sonra hər növbəti #tail.then(fn) fn-i buraxır və a-nın rejection-ını ötürür. b və c heç vaxt işləmir və a-nın xətası ilə uğursuz olur. Dərsin nümunəsindəki kimi tail kimi result.catch(() => {}) saxla."
          />
          <Quiz
            filename="predict.js"
            question="Hər birinin ortasında bir await olan iki task. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Mutex olmadan a öz await-ində dayanır və b birinci yarısını işlədir, ona görə yarılar qarışır. Mutex ilə b-nin task-ı a-nın promise-inin arxasına bağlanıb, ona görə b1 a2 işləyənə qədər gözləyir."
          />
          <Quiz
            filename="predict.js"
            question="İki server kimi iki connection, hər ikisi advisory lock götürən transaction daxilində bump edir. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Advisory lock PostgreSQL-də yaşayır, ona görə iki session da onu görür. s2 s1 commit edənə qədər pg_advisory_xact_lock(42)-də gözləyir, sonra 1 oxuyur və 2 yazır. Bu mutex-in server-lər arası versiyasıdır."
          />
        </div>
      </Section>
    </Article>
  )
}
