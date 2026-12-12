import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Pagination". Technical terms (OFFSET, keyset pagination, index, scan, cursor, row, page,
 * Limit, plan…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: '100 000 post və primary key',
    caption:
      'Cədvəldə 1-dən 100 000-ə qədər id-lər var, id üzərində B-tree index ilə. Arxa sıradakı hər dilim 10 000 index entry-ni göstərir, ən yenilər soldadır.',
  },
  {
    title: 'Əvvəlcə ən yenilər, yəni geriyə oxumaq',
    caption:
      'order by id desc eyni index-i yuxarı ucundan gəzə bilər. Sort lazım deyil: index id-ləri onsuz da sıra ilə saxlayır.',
  },
  {
    title: 'OFFSET keçilən hər row-u yenə oxuyur',
    caption:
      '10 row-luq 5000-ci page: offset 49990 limit 10. Index scan 50 000 row verir, Limit isə ilk 49 990-ı atır. Sənə yalnız son 10-u çatır.',
  },
  {
    title: 'Qiymət page nömrəsi ilə artır',
    caption:
      '1-ci page 10 row oxuyur, 5000-ci page 50 000. Dərin page-lər düz xətt üzrə yavaşlayır və o row-ların hər biri server-in görüb atdığı işdir.',
  },
  {
    title: 'Keyset: görülən son id-dən sonra başla',
    caption:
      'Eyni page, fərqli soruşulub: where id < 50011, əvvəlki page-in son id-si. Index birbaşa 50010-a seek edir, 10 entry oxuyur və dayanır.',
  },
  {
    title: 'Feed-in 1-ci page-i',
    caption: 'İndi 3-lük page-lər. Oxucu 1-ci page-i açır və üç ən yeni post-u görür: 100000, 99999 və 99998.',
  },
  {
    title: 'Yeni post gəlir',
    caption:
      'Oxucu 2-ci page-i istəməzdən əvvəl kimsə 100001 post-unu dərc edir. O, siyahının əvvəlinə düşür, qalan hər post isə bir yer geri sürüşür.',
  },
  {
    title: 'OFFSET 3 yenə 99998 göstərir',
    caption:
      '2-ci page siyahının indiki halının ilk üç row-unu keçir. 99998 dördüncü yerə sürüşüb, ona görə oxucu onu iki dəfə görür. Row silmək isə birini yox edərdi.',
  },
  {
    title: 'Keyset oxucunun qaldığı yerdən davam edir',
    caption:
      'where id < 99998 görülən sonuncudan köhnə post-ları istəyir. Öndəki yeni row-lar bunu sürüşdürə bilməz, ona görə 2-ci page 99997, 99996 və 99995-dir.',
  },
  {
    title: 'Page nömrəsini yox, cursor-u ötür',
    caption:
      'Keyset pagination hər page-də eyni qiymətə başa gəlir və row-ları heç vaxt təkrarlamır və ya buraxmır. Qiyməti: 5000-ci page-ə tullanmaq olmur, yalnız növbəti və əvvəlki. Unique key ilə sırala və ya tiebreaker kimi əlavə et.',
  },
]

export const legend = [
  'yeni row',
  'sakit index entry-ləri',
  'qaytarılan row-lar / bu page-də',
  'oxunub atılan / iki dəfə görülən',
  'toxunulmayıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>OFFSET</Term> tullanma deyil. Executor row-ları sıra ilə verir, <Code>Limit</Code> node-u isə ilk{' '}
          <Code>n</Code>-i sayıb atır, ona görə <Code>k</Code>-cı page özündən əvvəlki bütün page-ləri oxumaq qədər baha
          başa gəlir. Offset həm də siyahının indiki halındakı mövqeləri sayır, ona görə oxucunun qarşısında əlavə olunan
          və ya silinən row-lar sonrakı hər page-i sürüşdürür. <Term>Keyset pagination</Term> oxucunun gördüyü sonuncudan
          sonrakı row-ları dəyərə görə istəyir və index-in birbaşa ora seek etməsinə imkan verir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="limit 10 offset 49990">
            10-u qaytarmaq üçün 50 000 row verir. Qiymət page nömrəsi ilə artır, öndə əlavə olunan row isə növbəti
            page-də birini təkrarlatdırır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="where id < $last limit 10">
            hər page-də 10 index entry oxuyur. Siyahının başqa yerindəki yeni və ya silinmiş row-lar cursor-u
            tərpətmir. Yalnız növbəti və ya əvvəlki page-ə keçə bilərsən, 5000-ci page-ə tullana bilməzsən.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'İnsanlar oxuyarkən row-lar əlavə olunursa, page nömrəsi əvəzinə cursor ilə (son row-un sort key-i) səhifələ.',
            'Sort key unique olmalıdır: tiebreaker kimi primary key əlavə et, (created, id) ilə sırala və row dəyəri ilə müqayisə et: (created, id) < ($1, $2).',
            'ORDER BY-ı eyni sıralı index ilə dəstəklə ki, cursor index seek olsun.',
            'OFFSET kiçik, nadir dəyişən siyahılar və axtarış nəticəsinin ilk bir neçə page-i üçün normaldır.',
            '"812-dən 3-cü page" üçün ümumi sayı hesablamaq özü ayrıca full scan-dır; cədvəl böyükdürsə, "daha çox" və ya təxmini dəyər göstər.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Unique olmayan sütunda cursor row-ları buraxır">
            <Code>where created &lt; $last</Code> göstərilən sonuncu ilə eyni timestamp-li bütün digər row-ları atır.
            Birinci quiz bunu göstərir.
          </Trap>
          <Trap title="ORDER BY məcburidir">
            Onsuz Postgres row-ları istənilən sırada qaytara bilər və bu sıra page-lər arasında dəyişə bilər. ORDER BY-sız
            OFFSET heç nə dəyişməsə belə row-ları təkrarlaya və ya buraxa bilər.
          </Trap>
          <Trap title="Index-siz sort">
            Sort sütununda index yoxdursa, Postgres hər page üçün bütün cədvəli oxuyub sıralayır. Top-N sort yalnız offset
            + limit qədər row saxlayır, amma scan yenə hər şeyi oxuyur.
          </Trap>
          <Trap title="Console nə göstərir">
            plan() PostgreSQL 18-də EXPLAIN ANALYZE-dən hər plan node-unu real <Code>actual rows</Code> sayı ilə,
            timing-siz çap edir, ona görə çıxış hər dəfə eynidir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sql"
            question="Yalnız day üzərində cursor-u təsdiqləyərdinmi? 2-lik page-lər, ən yenilər əvvəl: üç sorğu nə qaytarır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="1-ci page 2026-01-02 tarixli post 3-də bitir. Post 2-nin də günü eynidir, ona görə day < '2026-01-02' onu buraxır: 2-ci page yalnız 1-dir. (day, id) row-unu son post-un (day, id)-si ilə müqayisə etmək bərabərliyi sırada saxlayır və 2 1 verir. Unique olmayan sütunda cursor-u təsdiqləmə."
          />
          <Quiz
            filename="predict.sql"
            question="1-ci page 1 2 3 göstərir. Sonra row 2 silinir. OFFSET 3 ilə 2-ci page nə göstərir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Silinmədən sonra siyahı 1 3 4 5 6 7 8 9-dur. OFFSET 3 1, 3 və 4-ü keçir, ona görə 2-ci page 5-dən başlayır: oxucu row 4-ü heç vaxt görmür. Oxucunun qarşısındakı silinmələr OFFSET-ə row buraxdırır; əlavələr isə təkrarlatdırır."
          />
          <Quiz
            filename="predict.sql"
            question="v üzərində index yoxdur. offset 100 limit 10 üçün hər plan node-u neçə row verir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Sequential scan 10 000 row-un hamısını oxuyur. Top-N heapsort yalnız ən yaxşı 110-u (offset + limit) saxlayıb verir, Limit isə ilk 100-ü atır. Daha dərin page sort-a daha çox row saxlatdırır, full scan isə heç vaxt ucuzlaşmır."
          />
        </div>
      </Section>
    </Article>
  )
}
