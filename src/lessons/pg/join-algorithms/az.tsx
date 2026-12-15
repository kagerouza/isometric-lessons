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
 * Azerbaijani copy for "How joins run". Technical terms (join, Nested Loop, Hash Join, Merge Join, planner, index,
 * outer/inner side, loops, hash table, row, estimate…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İki cədvəl, bir join',
    caption:
      'users-də 10 000 row var, orders-də 30 000: hər user-ə üç order və orders (user_id) üzərində index. ANALYZE planner-ə plan quracağı row saylarını verir.',
  },
  {
    title: 'Üç user: Nested Loop',
    caption:
      'u.id <= 3 üçün planner 3 user gözləyir. Nested Loop onları users_pkey-dən oxuyur: bu, outer side-dır. Hər biri üçün inner side bir dəfə işləyir.',
  },
  {
    title: 'Inner side hər outer row üçün işləyir',
    caption:
      'Inner side index-də user_id = u.id axtarır: loops=3, hər dəfə 3 row, cəmi 9 row. Üç index lookup 30 000 order oxumaqdan ucuzdur.',
  },
  {
    title: '100 user: Hash Join',
    caption:
      'Eyni join, u.id <= 100. Yüz index lookup artıq orders üzərindən bir keçiddən baha başa gəlir, ona görə plan dəyişir. Sorğunun forması yox, yalnız təxmini row sayı dəyişdi.',
  },
  {
    title: 'Bir dəfə qur, hər row ilə yoxla',
    caption:
      'Hash node 100 user-i yaddaşda hash table-a yığır. Sonra Seq Scan 30 000 order-in hamısını bir dəfə oxuyur, hər biri öz user_id-sini hash-də axtarır: 300 uyğunluq.',
  },
  {
    title: 'İki tərəf sıralıdır: Merge Join',
    caption:
      'Bütün row-lar üzərində order by u.id. İki index də row-ları artıq join key-ə görə sıralı qaytarır, ona görə Merge Join iki siyahını yan-yana bir dəfə gəzir və nəticə Sort node olmadan sıralı çıxır.',
  },
  {
    title: 'Index-i sil',
    caption:
      'Yenə 3 user, amma orders-də index yoxdur. Nested loop indi hər user üçün orders-i tam oxumalı olardı, ona görə planner 3 user-i hash edir və orders-i bir dəfə oxuyur.',
  },
  {
    title: 'enable_hashjoin = off: təcrübə',
    caption:
      'Hash join-ləri söndür, planner növbəti seçiminə keçir: 30 000 order-in hamısı üzərində Nested Loop, 3 user isə Materialize-də saxlanır və 30 000 dəfə yenidən oxunur.',
  },
  {
    title: 'Join-i saylar və index-lər seçir',
    caption:
      'Az outer row və inner side-da index: Nested Loop. Çox row, faydalı index yoxdur: Hash Join. Giriş artıq sıralıdır: Merge Join. enable_* ayarları plan-ları müqayisə etmək üçündür, həll deyil.',
  },
]

export const legend = [
  'işləyən join node / dəyişdirilmiş ayar',
  'yerində duran cədvəl və index-lər',
  'ucuz oxunan row-lar / qaytarılan row-lar',
  'nəticədən qat-qat artıq iş',
  'oxunmayıb / index silinib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Postgres eyni anda iki girişi join edir və bunun düz üç yolu var. Hansını seçməsi hər tərəfdən neçə row{' '}
          <Term>gözlədiyindən</Term>, inner side-da uyğunluğu index ilə tapmaq olub-olmamasından və girişlərin artıq join
          key-ə görə sıralı gəlib-gəlməməsindən asılıdır. Sorğu nəyi join etməyi deyir; necə etməyi isə planner{' '}
          <Code>ANALYZE</Code>-in topladığı statistikaya baxıb həll edir. Plan sətirlərini necə oxumağı{' '}
          <LessonLink course="pg" slug="reading-plans">
            EXPLAIN ANALYZE-i oxumaq
          </LessonLink>{' '}
          dərsi göstərir; bu dərs isə hər join node-un niyə orada olduğu haqqındadır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Nested Loop">
            hər outer row üçün inner side bir dəfə işləyir (<Code>loops</Code> = outer row sayı). Outer side kiçik, inner
            side isə index lookup olanda ucuzdur. İstənilən şərtlə, o cümlədən <Code>&lt;</Code> və <Code>LIKE</Code> ilə
            işləyən yeganə join-dir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Hash Join">
            kiçik tərəfi yaddaşda hash table-a oxu (<Code>Hash</Code> node), sonra digər tərəfi bir dəfə oxu və hər row-u
            orada axtar. Bərabərlik şərti lazımdır. Çox row olanda və faydalı index olmayanda adi seçimdir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Merge Join">
            iki giriş join key-ə görə sıralanıb və yan-yana bir dəfə gəzilir. Index-lər row-ları artıq sıralı qaytaranda
            və ya nəticə onsuz da sıralanmalı olanda qalib gəlir. Bərabərlik şərti lazımdır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Əvvəl join node-u tap, sonra soruş: hər giriş neçə row verdi və inner side neçə loop işlədi?',
            'Nested Loop inner side-ı qədər ucuzdur: hər outer row üçün bir index lookup normaldır, hər outer row üçün scan isə yox.',
            'Foreign key sütununu (orders.user_id) index-lə: Nested Loop-un scan əvəzinə uyğunluğu axtarmasına imkan verən odur.',
            'Join seçimi row təxminlərinin ardınca gedir; plan səhv görünəndə hər şeydən əvvəl təxmini row-ları real row-larla müqayisə et.',
            'enable_hashjoin, enable_nestloop və enable_mergejoin bir session-da təcrübə üçündür: alternativin nəyə başa gələcəyini göstərir, plan-ı düzəltmir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Nested Loop pis olan deyil">
            3 outer row və index ilə Nested Loop bu dərsdəki ən sürətli plan-dır. O, outer side 3 row təxmin edilib real
            300 000 olanda pisləşir: inner side onda 300 000 dəfə işləyir. Düzəldilməli olan join növü yox, təxmindir.
          </Trap>
          <Trap title="Yaddaş bitəndə Hash diskə tökülür">
            Hash table <Code>work_mem</Code>-ə sığmalıdır. Sığmayanda Hash node <Code>Batches</Code>-i 1-dən böyük göstərir
            və batch-ləri müvəqqəti fayllara yazır. Kiçik tərəfi hash et və hash join yavaş olanda o sətri oxu.
          </Trap>
          <Trap title="Join növünü hər yerdə söndürmək">
            Connection pool-un setup kodunda <Code>set enable_nestloop = off</Code> həmin connection-lardakı hər sorğunu
            dəyişir, nested loop-un yaxşı işlətdiklərini də. Bu ayarlar plan-ı sadəcə çox baha göstərir, qadağan etmir:
            başqa yol olmayanda planner onu yenə işlədir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə PostgreSQL 18-də təzə database-də işləyir. plan() yalnız plan node-larını və join şərtlərini çap edir,
            Index Searches, Heap Fetches və Heap Blocks sətirlərini atır. İki cədvəl də ANALYZE-in hər row-u oxuyacağı
            qədər kiçikdir, ona görə plan-lar hər dəfə eynidir. Timing-lər qəsdən çıxarılıb: onlar hər işə salmada dəyişir,
            row sayları və loops isə yox.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sql"
            question="Üç VIP user id, 10 000 user. Hansı join işləyir və users-dən neçə row oxuyur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="3 VIP sıralanır (kiçik bir Sort), users isə primary key-dən sıralı gəlir və Merge Join ikisini gəzir. VIP siyahısı 99-da bitən kimi merge dayanır: users-dən 10 000 yox, 100 row oxudu. Merge tərəflərdən biri bitən kimi dayanır."
          />
          <Quiz
            filename="predict.js"
            question="“Hesabatları sürətləndirmək” üçün PR hər connection-da enable_nestloop = off qoyur. Bunu təsdiqləyərdinmi? 3 user-lik sorğu indi nə edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Təsdiqləmə. 3 user üçün ən yaxşı plan 3 index lookup edən Nested Loop idi. Nested loop-lar sönəndə planner 3 user-i hash edir və 9 row tapmaq üçün 30 000 order-in hamısını oxuyur. Ayar həmin connection-dakı hər sorğuya aiddir, yəni yavaş hesabat sürətli sorğuları yavaşladaraq düzəlir. Bunun əvəzinə hesabatın təxminini və ya index-ini düzəlt."
          />
          <Quiz
            filename="predict.sql"
            question="Join şərti b.n < a.n-dir. Hansı join işləyir və neçə cütü yoxlayır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Hash və Merge Join key-ləri uyğunlaşdırmaq üçün bərabərlik istəyir. < ilə yalnız Nested Loop işləyir: a-nın hər row-u b-nin hər row-una qarşı, 100 × 100 = 10 000 cüt, onlardan 4 950-si Join Filter-dən keçir, 5 050-si atılır. Materialize b-ni yaddaşda saxlayır ki, 100 dəfə oxunmasın."
          />
        </div>
      </Section>
    </Article>
  )
}
