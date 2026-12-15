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
 * Azerbaijani copy for "Window functions and CTEs". Technical terms (window function, window, partition, frame, CTE,
 * subquery, row, rank, tie-breaker, plan, inline, materialize…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Altı oyunçu, iki komanda',
    caption:
      'Kiçik bir cədvəl: ad, komanda və xal. ana və ben 90-da bərabərdir. Aşağıdakı hər sorğu bu altı row-u oxuyur.',
  },
  {
    title: 'row_number(): hərəyə bir nömrə',
    caption:
      'Window function hər row üçün ətrafdakı row-lardan bir dəyər hesablayır, onları GROUP BY kimi birləşdirmir. row_number() window-un sırası ilə 1, 2, 3… sayır, bərabərlikdə də.',
  },
  {
    title: 'rank() və dense_rank() bərabərliyi bölüşür',
    caption:
      'ana və ben ikisi də rank 1 alır, rank() sonra dan üçün 3-ə atlayır. dense_rank() dan-a 2 verir: boşluq yoxdur. Bərabər row-lardan hansını row_number() 1 adlandıracağı sort-dan asılıdır.',
  },
  {
    title: 'Running total',
    caption:
      'sum(pts) over (order by …) birinci row-dan cari row-a qədər olanları toplayır. name bərabərliyi pozur, ona görə ana və ben hərəsi öz addımını alır: 90, sonra 180.',
  },
  {
    title: 'WHERE window nəticələrini görmür',
    caption:
      'WHERE row-ları window function-lar işləməzdən əvvəl süzür, yəni yoxlanacaq rank hələ yoxdur. Postgres sorğunu rədd edir. rk kimi alias-ı yoxlamaq da alınmır: column "rk" does not exist.',
  },
  {
    title: 'Hər komandanı ayrıca nömrələ',
    caption:
      'partition by team nömrələməni hər komanda üçün yenidən başladır. CTE-nin içində hər oyunçu n alır: öz komandasındakı yeri, ən yaxşısı birinci, bərabərliyi name pozur.',
  },
  {
    title: 'Çöldə süz: hər komandadan ilk 2',
    caption:
      'Xarici sorğu CTE-nin row-larını oxuyur, orada n artıq adi sütundur, ona görə WHERE n <= 2 işləyir. Komandalarında üçüncü olan cem və fay çıxır.',
  },
  {
    title: 'CTE inline olunur',
    caption:
      'PostgreSQL 12-dən bəri bir dəfə istifadə olunan CTE subquery kimi planlanır. Plan-da red-dən iz yoxdur: iki şərti bir Filter-də birləşdirən tək Seq Scan.',
  },
  {
    title: 'MATERIALIZED onu ayrı saxlayır',
    caption:
      'AS MATERIALIZED CTE-ni bir dəfə, ayrıca hesablayır, sonra xarici sorğu onun nəticəsini oxuyur: pts > 80 sonradan tətbiq olunur. Bunu CTE-nin düz bir dəfə işləməsini istəyəndə, bilərəkdən işlət.',
  },
]

export const legend = [
  'işləyən clause / diqqətdəki row-lar',
  'yerində duran row-lar / plan node',
  'nəticədədir',
  'xəta',
  'süzülüb atılıb / sütun başlığı',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Window function</Term> hər row üçün əlaqəli row-lar dəstindən, yəni onun <Term>window</Term>-undan bir
          dəyər hesablayır və hər row-u saxlayır. <Code>GROUP BY</Code> qrupu bir row-a çevirir; window function isə
          row-lara toxunmur və bir sütun əlavə edir. <Code>OVER (…)</Code> window-u hansı row-ların təşkil etdiyini
          deyir: <Code>PARTITION BY</Code> onları qruplara bölür, <Code>ORDER BY</Code> hər qrupu sıralayır. Window
          function-lar gec işləyir: <Code>WHERE</Code>, <Code>GROUP BY</Code> və <Code>HAVING</Code>-dən sonra, son{' '}
          <Code>ORDER BY</Code> və <Code>LIMIT</Code>-dən bir az əvvəl.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="row_number(), rank(), dense_rank()">
            yalnız bərabərlikdə fərqlənir. row_number() həmişə 1, 2, 3 sayır; rank() bərabərlərə eyni nömrəni verir, sonra
            atlayır (1, 1, 3); dense_rank() atlamır (1, 1, 2).
          </KeyItem>
          <KeyItem swatch="bg-micro" name="sum() over (order by …)">
            window function kimi işlədilən aggregate. ORDER BY olanda window birinci row-dan cari row-a qədər gedir, bu da
            onu running total edir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="CTE (WITH)">
            adı olan subquery. PostgreSQL 12-dən bəri bir dəfə istinad olunan, yan təsiri olmayan CTE inline olunur və
            subquery kimi planlanır. <Code>AS MATERIALIZED</Code> onu ayrıca, bir dəfə işlədir;{' '}
            <Code>AS NOT MATERIALIZED</Code> inline olmağa məcbur edir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Window function-un nəticəsinə görə süzmək üçün onu CTE və ya subquery-də hesabla, xarici sorğuda süz.',
            'row_number()-ə unikal ORDER BY ver (primary key-i əlavə et): yoxsa bərabərlər sort-un çıxardığı istənilən sıra ilə nömrələnir.',
            'Running total-a da unikal ORDER BY lazımdır, yoxsa bərabər row-lar bir addımda toplanır.',
            'Bərabərlər eyni yeri bölüşməlidirsə rank(), hər qrupdan düz N row lazımdırsa row_number() işlət.',
            'CTE-ləri oxunaqlılıq üçün yaz; MATERIALIZED-ə yalnız “bunu bir dəfə işlət” demək istəyəndə əl at və plan-ı yoxla.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Default frame bərabərləri də daxil edir">
            ORDER BY olub frame clause olmayanda window <Code>RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW</Code>-dur:
            cari row-a qədər bütün row-lar <em>və onunla bərabər olan hər row</em>. Eyni key-li iki row eyni running total
            alır. Birinci quiz bunu göstərir.
          </Trap>
          <Trap title="Qrup üzrə top-N üçün LIMIT yox, CTE lazımdır">
            <Code>LIMIT 2</Code> hər komandanı yox, bütün nəticəni məhdudlaşdırır. Row-ları partition üzərində
            row_number() ilə nömrələ və nömrəyə görə çöldə süz. Qrupdan bir row üçün uyğun ORDER BY ilə{' '}
            <Code>DISTINCT ON (team)</Code> daha qısa, yalnız Postgres-ə aid formadır.
          </Trap>
          <Trap title="İki dəfə istifadə olunan CTE bir dəfə işləyir">
            Birdən çox istinad olunanda CTE default olaraq materialize olunur: bir dəfə hesablanır, hər istinad onu
            oxuyur və çöldəki şərtlər onun içinə ötürülmür. Bu daha sürətli də ola bilər, xeyli yavaş da; hansı olduğunu
            plan deyir. İçindəki index istifadəsi istənilən sorğudakı kimidir (bax:{' '}
            <LessonLink course="pg" slug="btree-indexes">
              B-tree index-lər və EXPLAIN
            </LessonLink>
            ).
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə psql ilə təzə PostgreSQL 18 database-ində işləyir; psql-in nəticələr arasında çap etdiyi boş sətirlər
            çıxarılıb. Birinci sorğuda row_number()-in tie-breaker-i yoxdur: burada hər dəfə ana 1 aldı, amma buna heç nə
            zəmanət vermir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sql"
            question="Running total yalnız pts-ə görə sıralanır. ana və ben hansı cəmi alır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="ORDER BY olub frame clause olmayanda frame cari row-un son bərabərində bitir: eyni pts-li hər row-da. ana və ben 90-da bərabərdir, ona görə hər iki cəm iki row-u da daxil edir: 180. ORDER BY-a unikal sütun əlavə et və ya ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW yaz."
          />
          <Quiz
            filename="predict.sql"
            question="Hər komandadan bir mükafat qalibi seçən bu view-u təsdiqləyərdinmi? Heç nə dəyişməyən update-dən əvvəl və sonra nə qaytarır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Təsdiqləmə. ana və ben 90-da bərabərdir və ORDER BY-da tie-breaker yoxdur, ona görə row_number() sort-un ilk rastlaşdığı row-u seçir. UPDATE digərlərindən sonra yeni row versiyası yazır, scan ben-ə əvvəl rast gəlir və data dəyişmədiyi halda qalib ana-dan ben-ə keçir. Unikal tie-breaker əlavə et (order by pts desc, id) və ya rank() işlət və paylaşılan birinci yerin nə demək olduğunu qərara al."
          />
          <Quiz
            filename="predict.sql"
            question="red CTE-sinə iki dəfə istinad olunur. O, inline olunurmu?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. Birdən çox istinad olunan CTE default olaraq materialize olunur: plan CTE red-in Seq Scan ilə bir dəfə hesablandığını və onun nəticəsini oxuyan iki CTE Scan node-u göstərir. Inline yalnız tək istinadda olur, əgər AS NOT MATERIALIZED yazmasan."
          />
        </div>
      </Section>
    </Article>
  )
}
