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
 * Azerbaijani copy for "Read-your-writes". Technical terms (primary, replica, write-ahead log, lsn, token, cache,
 * round-robin, fallback…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Primary və replica',
    caption:
      'İki cədvəl primary verilənlər bazasını və read replica-nı təmsil edir. Hər ikisi log mövqeyi 0-da Ana deyir. Real replica primary-dən millisaniyələrlə-saniyələrlə geri qalır; bu isə replicate() işləyənə qədər geri qalır.',
  },
  {
    title: 'İstifadəçi yeni adı saxlayır',
    caption:
      'Yazılar həmişə primary-yə gedir. save() Ana Lee-ni yazır və primary-nin log-unu 1-ə irəli aparır. Replica hələ bunu görməyib.',
  },
  {
    title: 'Yazı öz mövqeyini qaytarır',
    caption:
      'save() lsn 1-i qaytarır: primary-nin log-unda bu dəyişikliyi daxil edən nöqtə. App onu token kimi saxlayır: “mən 1-ə qədər yazmışam”.',
  },
  {
    title: 'Replica hələ də Ana deyir',
    caption:
      'Səhifə yenilənir və replica-dan oxuyur, çünki primary-ni qorumaq üçün oxumaların çoxu ora gedir. O, lsn 1-i tətbiq etməyib, ona görə istifadəçi köhnə adını görür: onun gözündə yazı itib.',
  },
  {
    title: 'Replica-nın mövqeyini yoxla',
    caption:
      'readAfter(token) əvvəlcə replica-dan soruşur, amma onun lsn-ini də oxuyur. 0 token 1-dən geridədir, ona görə replica bu istifadəçiyə hələ cavab verə bilməz.',
  },
  {
    title: 'Primary-yə qayıt',
    caption:
      'Ona görə əvəzində primary-dən oxuyur və Ana Lee alır. İstifadəçi öz dəyişikliyini görür. Qalan hamı replica-dan oxumağa davam edə bilər: buna yalnız yazan ehtiyac duyur.',
  },
  {
    title: 'Replica çatır',
    caption:
      'replicate() primary-nin sətrini və log mövqeyini köçürür. Real sistemdə bu, replica primary-nin write-ahead log-unu təkrar oynadıqca davamlı baş verir.',
  },
  {
    title: 'İndi replica cavab verə bilər',
    caption:
      'readAfter(token) yenidən soruşur. Replica lsn 1-dədir, bu token-i əhatə edir, ona görə oxumaya o cavab verir və primary yüklənmir.',
  },
  {
    title: 'Yazan üçün ardıcıl',
    caption:
      'Eventual consistency oxucuların çoxu üçün yaxşıdır; indicə yazan adamın etibarını isə qırır. Onların oxumalarını yazdıqları mövqeyə görə yönləndir və ya yazıdan sonra bir neçə saniyə sadəcə primary-yə göndər.',
  },
]

export const legend = [
  'yoldakı statement / cavab verən node',
  'log mövqeyi, app-in token-i',
  'aktual / istifadəçi öz yazısını görür',
  'geridə / istifadəçi köhnə məlumat görür',
  'köhnə kopya, boş',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Read replica primary verilənlər bazasının kopyasıdır və primary-nin write-ahead log-unu təkrar oynadır.
          Oxumaları ora göndərmək primary-dən yükü götürür, amma kopya həmişə bir az geridədir: adətən millisaniyələr,
          yük altında bəzən saniyələr. Oxucuların çoxu üçün bu normaldır. İndicə nəsə saxlayan istifadəçi üçün isə yox:
          səhifəni yeniləyir və dəyişikliyi yoxdur. <Term>Read-your-writes</Term> consistency istifadəçinin öz
          yazılarını həmişə görəcəyi vədidir, başqaları onları bir az sonra görsə belə.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Log mövqeyi">
            hər yazı primary-nin log-unu irəli aparır. PostgreSQL-də bu <Code>pg_current_wal_lsn()</Code>-dir; replica
            nə qədər təkrar oynadığını <Code>pg_last_wal_replay_lsn()</Code> ilə bildirir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Token">
            yazıdan sonra onun mövqeyini saxla (session-da və ya cookie-də). Ona çatmış və ya keçmiş replica-da yazı
            var.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Fallback">
            replica token-dən geridədirsə, primary-dən oxu və ya replica-nı qısa müddət gözlə.
          </KeyItem>
        </KeyList>
        <p>
          Nümunə replication-u bir bazadakı iki cədvəllə simulyasiya edir: <Code>main</Code> primary rolunu oynayır,{' '}
          <Code>replica</Code> yalnız <Code>replicate()</Code> sətri köçürəndə çatır, sayğac isə log mövqeyini əvəz
          edir. Bir primary-nin içində transaction öz yazılarını onsuz da görür; digər transaction-ların nə gördüyü üçün{' '}
          <LessonLink course="pg" slug="isolation-levels">
            isolation səviyyələrinə
          </LessonLink>{' '}
          bax.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər replica-nın geridə olduğunu fərz et. Lag adətən kiçik, bəzən böyük olur, istifadəçilər də məhz böyük halı görür.',
            'İstifadəçi yazandan sonra onun oxumalarını yazdığı mövqeyə görə və ya qısa pəncərə ərzində primary-yə yönləndir.',
            'Mövqeləri >= ilə müqayisə et: token-in mövqeyini dəqiq təkrar oynamış replica-da yazı artıq var.',
            'İstifadəçini bir replica-ya bağla və ya gördüyü ən yüksək mövqeyi daşı ki, onun üçün zaman geri getməsin.',
            'Qalan hamı replica-lardan oxumağa davam edə bilər: güclü zəmanət yalnız yazana lazımdır.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Yazı qayıdır, redirect köhnəni oxuyur">
            Post, redirect, GET klassik haldır: POST primary-yə düşür, bir neçə millisaniyə sonra gələn GET isə
            replica-ya. Səhifə köhnə dəyəri göstərir və istifadəçi yenidən saxlayır.
          </Trap>
          <Trap title="Cache-lər də replica-dır">
            Köhnə dəyərdən doldurulmuş cache geri qalan replica kimi davranır. Yazıda cache entry-ni yenilə və ya sil,
            yaxud onu versiyaya görə açarla.
          </Trap>
          <Trap title="Başqa istifadəçilərin yazıları">
            Read-your-writes bir istifadəçini əhatə edir. B istifadəçisi A-nın indicə yazdığını görməlidirsə (chat
            cavabı, ödəniş), o oxumaya B-nin öz token-i yox, primary və ya ortaq mövqe lazımdır.
          </Trap>
          <Trap title="Console nə göstərir">
            Təzə bazada node-postgres ilə real PostgreSQL 18, amma replication simulyasiyadır: iki cədvəl və sayğac.
            Node 26.15 ilə işləyir və hər dəfə eyni çıxışı verir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bunu təsdiqləyərdinmi? İstifadəçi iki şərhi olan posta şərh əlavə edir. Nə görür?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Insert primary-yə gedir, ardınca gələn count isə hələ onu köçürməmiş replica-dan oxunur. İstifadəçi 2 görür və şərhinin itdiyini düşünür; yalnız sonra replica 3 göstərir. Yazıdan sonra count-u primary-dən oxu və ya yeni şərhi insert-in özündən qaytar."
          />
          <Quiz
            filename="predict.js"
            question="İstifadəçi 5-ci mövqedə yazıb, replica isə 4-dən 7-yə çatır. Hər oxuma hara gedir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Yoxlama >= yerinə > işlədir. 4-də replica geridədir, primary düzgündür. 5-də yazı artıq onda var, amma 5 > 5 false-dur, ona görə oxuma yenə primary-yə gedir. Təhlükəsizdir, sadəcə israfdır: >= ilə replica 5-dən etibarən cavab verərdi."
          />
          <Quiz
            filename="predict.js"
            question="Biri digərindən geridə olan iki replica və round-robin balancer. İstifadəçi dörd oxumada nə görür?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Hər replica öz-özlüyündə ardıcıldır, amma onlar arasında növbələşmək adı irəli-geri dəyişdirir: istifadəçi zamanın geri getdiyini görür. İstifadəçini bir replica-ya bağla və ya gördüyü ən yüksək mövqeyi daşı və ondan geridə olan replica-ları keç (monotonic reads)."
          />
        </div>
      </Section>
    </Article>
  )
}
