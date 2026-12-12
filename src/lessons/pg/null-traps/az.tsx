import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "NULL traps". Technical terms (NULL, true, false, unknown, row, query, WHERE, aggregate,
 * subquery, count, coalesce…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Üç order, biri coupon-suz',
    caption:
      'Order 2-nin coupon-u yoxdur: onun coupon-u NULL-dur, yəni naməlum. coupons cədvəlində də bir NULL var. Hər query növünün onlarla nə etdiyinə bax.',
  },
  {
    title: 'NULL = NULL true deyil',
    caption:
      'Nəyisə NULL ilə müqayisə etmək NULL verir, üçüncü həqiqət dəyəri: unknown. İki naməlum dəyərin bərabər olduğu bilinmir, ona görə hətta NULL = NULL da NULL-dur.',
  },
  {
    title: '= null heç nəyə uyğun gəlmir',
    caption:
      'WHERE row-u yalnız şərt true olanda saxlayır. coupon = null hər row üçün, order 2 daxil, unknown-dur, ona görə heç bir row qalmır.',
  },
  {
    title: 'IS NULL düzgün sualı verir',
    caption: 'IS NULL heç vaxt unknown qaytarmır: true və ya false-dur. Order 2 onun tapdığı yeganə row-dur.',
  },
  {
    title: '<> da NULL row-u atır',
    caption:
      '"Coupon-u 10 olmayan hər order" order 2 və 3 kimi səslənir. Amma NULL <> 10 unknown-dur, ona görə order 2 nəticədən səssizcə yoxa çıxır.',
  },
  {
    title: 'IS DISTINCT FROM NULL-u dəyər kimi görür',
    caption:
      'IS DISTINCT FROM NULL adi dəyər imiş kimi müqayisə edir: NULL 10-dan fərqlidir, NULL isə NULL-dan fərqli deyil. Order 2 və 3 uyğun gəlir.',
  },
  {
    title: 'NULL olan NOT IN heç nə qaytarmır',
    caption:
      'x NOT IN (10, NULL) x <> 10 AND x <> NULL deməkdir. İkinci hissə həmişə unknown-dur, ona görə heç bir row true ola bilməz. Subquery-dəki bir NULL bütün nəticəni boşaldır.',
  },
  {
    title: 'NOT EXISTS nəzərdə tutduğunu deyir',
    caption:
      'NOT EXISTS uyğun coupon row-unun olub-olmadığını soruşur, bu da həmişə true və ya false-dur. Order 2 və 3-ün uyğunu yoxdur, ona görə ikisi də qaytarılır.',
  },
  {
    title: 'count(*) və count(coupon) fərqlidir',
    caption:
      'count(*) row-ları sayır: 3. count(coupon) NULL olmayan dəyərləri sayır: 2. count(*)-dan başqa hər aggregate NULL-ları keçir, ona görə avg(coupon) üç yox, iki dəyərin ortasını tapır.',
  },
  {
    title: 'Heç bir row-un cəmi NULL-dur',
    caption:
      'Heç bir order-in id-si 9-dan böyük deyil. Sıfır row üzərində sum 0 yox, NULL-dur, NULL + 1 isə yenə NULL-dur. coalesce(sum(coupon), 0) onu gözlədiyin 0-a çevirir.',
  },
  {
    title: 'Dörd vərdiş',
    caption:
      'IS NULL ilə yoxla, IS DISTINCT FROM ilə müqayisə et, NOT IN əvəzinə NOT EXISTS yaz və heç bir row görməyə bilən aggregate-ləri coalesce et. Və ya sütunu NOT NULL elan et.',
  },
]

export const legend = [
  'bu addımın expression-ı',
  'sakit row-lar',
  'true / sayıldı',
  'unknown (NULL), gözlənilməz nəticə',
  'false / keçildi / NULL dəyər',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          SQL-in üç həqiqət dəyəri var: true, false və NULL kimi yazdığı <Term>unknown</Term>. NULL ilə istənilən
          müqayisə (<Code>=</Code>, <Code>&lt;&gt;</Code>, <Code>&lt;</Code>, <Code>in</Code>) unknown-dur, çünki
          olmayan dəyər hər şey ola bilər. WHERE, JOIN … ON və CHECK unknown-u fərqli işləyir: WHERE və ON yalnız true
          row-ları saxlayır, CHECK isə yalnız false olanları rədd edir. NULL bug-larının çoxu WHERE-in səssizcə atdığı
          row-dur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="NULL haqqında birbaşa soruş">
            <Code>is null</Code>, <Code>is not null</Code> və <Code>is [not] distinct from</Code> həmişə true və ya
            false qaytarır, heç vaxt unknown yox.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="İnkarlara diqqət et">
            <Code>&lt;&gt;</Code>, <Code>not in</Code> və <Code>not (…)</Code> NULL row-ların yoxa çıxdığı yerlərdir:
            query "qalan hər şey" kimi oxunur, amma unknown row-lar "qalan hər şey"-in içində deyil.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Aggregate-lər NULL-ları keçir">
            <Code>count(col)</Code>, <Code>sum</Code>, <Code>avg</Code>, <Code>min</Code> və <Code>max</Code> NULL
            dəyərlərə məhəl qoymur; sıfır row üzərində NULL qaytarırlar, 0 qaytaran <Code>count</Code> istisna olmaqla.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Heç vaxt = null yazma: is null yaz.',
            'NULL fərqli dəyər sayılmalıdırsa, is distinct from işlət.',
            'Sütun NOT NULL deyilsə, subquery ilə not in əvəzinə not exists yaz.',
            'Heç bir row olmaması normal haldırsa, sum və avg-ni coalesce-ə bük.',
            '"Naməlum" real vəziyyət deyilsə, sütunları NOT NULL elan et; NULL tələlərinin çoxu onda yox olur.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="NOT IN NULL gəldiyi gün sınır">
            Query testlərdə işləyir və production-da NULL müştərili bir guest order görünən kimi heç nə qaytarmır.
            İkinci quiz məhz budur.
          </Trap>
          <Trap title="Arifmetikada və string-lərdə NULL">
            <Code>price + null</Code> və <Code>'a' || null</Code> NULL-dur. <Code>coalesce</Code> və ya NULL
            arqumentləri keçən <Code>concat()</Code> işlət.
          </Trap>
          <Trap title="ORDER BY NULL-ları sona qoyur">
            Artan sıra NULL-ları hər dəyərdən sonra, azalan sıra isə əvvələ qoyur. Vacibdirsə, <Code>nulls first</Code>{' '}
            və ya <Code>nulls last</Code> yaz.
          </Trap>
          <Trap title="Console nə göstərir">
            psql <Code>\t \a</Code> ilə (hər query üçün bir <Code>label|value</Code> sətri) və{' '}
            <Code>\pset null NULL</Code> ilə, ona görə NULL boş string yox, söz kimi çap olunur. PostgreSQL 18-də
            işlədilib.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sql"
            question="Unknown operand ilə AND, OR və NOT. Hər expression nə qaytarır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="false AND nə olursa olsun false-dur, true OR nə olursa olsun true-dur, ona görə bu ikisi naməlum dəyərdən asılı deyil. null AND true hər iki tərəfə gedə bilər, ona görə NULL qalır, NOT null da elə. null is null true-dur, null is not true da true-dur."
          />
          <Quiz
            filename="predict.sql"
            question="Heç vaxt sifariş verməyən müştərilər üçün bu query-ni təsdiqləyərdinmi? Neçəsini tapır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xeyr. Guest order subquery-yə NULL qoyur, ona görə id not in (1, NULL) heç vaxt true olmur və query heç kəsi tapmır, halbuki müştəri 2 və 3 heç vaxt sifariş verməyib. not exists və ya subquery-də where customer_id is not null 2 qaytarır."
          />
          <Quiz
            filename="predict.sql"
            question="İki NULL unique sütuna, sonra nulls not distinct elan olunmuş sütuna. Nə baş verir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Adi unique constraint NULL-ları bir-birindən fərqli sayır, ona görə hər iki row daxil olur. nulls not distinct ilə (PostgreSQL 15+) ikinci NULL dublikat sayılır və rədd edilir."
          />
        </div>
      </Section>
    </Article>
  )
}
